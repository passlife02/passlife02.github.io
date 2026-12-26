#!/usr/bin/env python3
"""Compose the original, loop-safe FEUERWERK requiem cue used by the site.

The cue is synthesised from scratch with NumPy (no samples, no third-party music).
Run with a Python that has NumPy:

    python scripts/make-bgm.py

Renders a temporary WAV, then (when ffmpeg is on PATH) encodes the shipped
assets/audio/feuerwerk-requiem.ogg and .mp3 and removes the large intermediate
WAV.  The 80 s arrangement uses circular buffers and circular convolution so
its reverb tail wraps into bar one for a seamless loop.
"""
from __future__ import annotations

import shutil
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 44100
BPM = 72.0
BEAT = 60.0 / BPM
BAR = BEAT * 4
BARS = 24
DUR = BARS * BAR  # 80 seconds
N = int(round(DUR * SR))
ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "audio"

rng = np.random.default_rng(203)


def midi(m: int) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def smooth_env(n: int, attack: float, release: float, curve: float = 1.0) -> np.ndarray:
    env = np.ones(n, dtype=np.float32)
    a = min(n, int(attack * SR))
    r = min(n, int(release * SR))
    if a:
        env[:a] = np.sin(np.linspace(0, np.pi / 2, a, dtype=np.float32)) ** 2
    if r:
        env[-r:] *= np.cos(np.linspace(0, np.pi / 2, r, dtype=np.float32)) ** 2
    return env ** curve


class Mix:
    """Stereo dry bus, reverb send bus and a circular write head."""

    def __init__(self) -> None:
        self.L = np.zeros(N, dtype=np.float32)
        self.R = np.zeros(N, dtype=np.float32)
        self.SL = np.zeros(N, dtype=np.float32)
        self.SR = np.zeros(N, dtype=np.float32)

    def add(self, sig: np.ndarray, t0: float, gain: float = 1.0, pan: float = 0.0, wet: float = 0.0) -> None:
        start = int(round(t0 * SR)) % N
        n = min(len(sig), N)
        a = (start + np.arange(n)) % N
        # equal-power pan, pan in [-1, 1]
        ang = (pan + 1) * np.pi / 4
        gl = float(np.cos(ang)) * gain
        gr = float(np.sin(ang)) * gain
        s = sig[:n].astype(np.float32, copy=False)
        if start + n <= N:
            self.L[start:start + n] += s * gl
            self.R[start:start + n] += s * gr
            if wet:
                self.SL[start:start + n] += s * gl * wet
                self.SR[start:start + n] += s * gr * wet
        else:
            k = N - start
            self.L[start:] += s[:k] * gl
            self.R[start:] += s[:k] * gr
            self.L[: n - k] += s[k:] * gl
            self.R[: n - k] += s[k:] * gr
            if wet:
                self.SL[start:] += s[:k] * gl * wet
                self.SR[start:] += s[:k] * gr * wet
                self.SL[: n - k] += s[k:] * gl * wet
                self.SR[: n - k] += s[k:] * gr * wet


mix = Mix()


# ────────────────────────────── voices ──────────────────────────────
def string_pad(freq: float, dur: float, voice: int = 0, bright: float = 1.0) -> np.ndarray:
    """Detuned additive saw-string with a slow bow attack and vibrato."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    vib_rate = 4.4 + 0.23 * (voice % 3)
    vib = 0.0048 * np.sin(2 * np.pi * vib_rate * t + voice * 1.7)
    out = np.zeros(n, dtype=np.float32)
    for det, w in ((0.9975, 0.5), (1.0, 0.75), (1.003, 0.5)):
        f = freq * det
        phase = 2 * np.pi * f * t + vib * f / 4.2 + 0.37 * voice
        for k in range(1, 10):
            if f * k > 6500:
                break
            out += (w / (k ** (1.38 - 0.1 * bright))) * np.sin(k * phase + 0.31 * k * voice).astype(np.float32)
    env = smooth_env(n, min(1.1, dur * 0.3), min(1.7, dur * 0.34))
    return out * env


def choir_air(freq: float, dur: float, seed: int = 0) -> np.ndarray:
    """Soft wordless 'aah' layer: high sine cluster with breath noise."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    local = np.random.default_rng(500 + seed)
    out = np.zeros(n, dtype=np.float32)
    for det in (0.995, 1.002, 1.007):
        f = freq * det
        vib = 0.008 * np.sin(2 * np.pi * (4.9 + det * 0.8) * t + det * 30)
        ph = 2 * np.pi * f * t + vib * f / 4.9
        out += 0.55 * np.sin(ph) + 0.24 * np.sin(2 * ph) + 0.13 * np.sin(3 * ph + 0.6) + 0.07 * np.sin(4 * ph)
    breath = local.standard_normal(n).astype(np.float32)
    kernel = np.ones(12, dtype=np.float32) / 12
    breath = np.convolve(breath, kernel, mode="same")
    breath = np.convolve(breath, kernel, mode="same")
    out += 0.85 * breath * (0.7 + 0.3 * np.sin(2 * np.pi * 0.17 * t))
    return out * smooth_env(n, min(1.4, dur * 0.35), min(2.0, dur * 0.35))


def bell_note(freq: float, dur: float, seed: int = 0) -> np.ndarray:
    """Felted celesta / piano hybrid."""
    n = int((dur + 1.6) * SR)
    t = np.arange(n, dtype=np.float32) / SR
    out = np.zeros(n, dtype=np.float32)
    local = np.random.default_rng(710 + seed)
    partials = ((1.0, 1.0, 1.16), (2.0, 0.38, 0.74), (3.0, 0.17, 0.5), (4.02, 0.1, 0.38),
                (5.03, 0.055, 0.28), (6.05, 0.03, 0.22))
    for ratio, amp, decay in partials:
        f = freq * ratio * (1 + 0.0007 * (local.random() - 0.5))
        env = np.exp(-t / (decay * max(0.7, dur / 1.6))).astype(np.float32)
        out += amp * env * np.sin(2 * np.pi * f * t + local.random() * 0.8).astype(np.float32)
    # soft hammer transient
    atk = np.exp(-t / 0.018).astype(np.float32) * np.sin(2 * np.pi * min(freq * 2.01, 7000) * t).astype(np.float32)
    out += 0.11 * atk
    return out * smooth_env(n, 0.004, 0.35)


def low_strings(freq: float, dur: float, seed: int = 0) -> np.ndarray:
    """Short bowed ostinato (cellos / basses)."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    ph = 2 * np.pi * freq * t + 0.004 * np.sin(2 * np.pi * 5.1 * t + seed)
    out = np.zeros(n, dtype=np.float32)
    for k in range(1, 8):
        out += (1.0 / k ** 1.12) * np.sin(k * ph + 0.2 * seed + k * 0.4).astype(np.float32)
    env = np.exp(-t * 3.4).astype(np.float32) * (1 - np.exp(-t * 85))
    return out * env


def timpani(freq: float = 73.42, amp: float = 1.0) -> np.ndarray:
    n = int(1.4 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f = freq * (0.63 + 0.37 * np.exp(-t * 8.5))
    ph = 2 * np.pi * np.cumsum(f) / SR
    out = np.sin(ph) + 0.34 * np.sin(2.02 * ph + 0.3) * np.exp(-t * 5) + 0.17 * np.sin(3.03 * ph) * np.exp(-t * 7)
    local = np.random.default_rng(808)
    noise = local.standard_normal(n).astype(np.float32)
    noise = np.convolve(noise, np.ones(64, dtype=np.float32) / 64, mode="same")
    out += 0.8 * noise * np.exp(-t * 28)
    return (out * np.exp(-t * 3.6) * amp * (1 - np.exp(-t * 180))).astype(np.float32)


def soft_snare(hit: float = 0.5) -> np.ndarray:
    n = int(0.28 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    noise = rng.standard_normal(n).astype(np.float32)
    noise = noise - np.convolve(noise, np.ones(16, dtype=np.float32) / 16, mode="same")
    return noise * np.exp(-t * (24 - 10 * hit)).astype(np.float32) * (1 - np.exp(-t * 250))


def riser(dur: float, strength: float = 1.0) -> np.ndarray:
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    noise = rng.standard_normal(n).astype(np.float32)
    # two gentle moving averages remove mud; high-passed air plus distant cluster
    sm = np.convolve(noise, np.ones(24, dtype=np.float32) / 24, mode="same")
    air = noise - 0.92 * sm
    env = (t / dur) ** 2.8
    tail = np.exp(-np.maximum(t - dur * 0.94, 0) * 20)
    sig = air * env * tail
    for f in (146.83, 220.0, 293.66, 440.0):
        sig += 0.05 * np.sin(2 * np.pi * f * t * (1 + 0.010 * (t / dur) ** 2) + f) * env * tail
    return sig.astype(np.float32) * strength


# ────────────────────────────── arrangement ──────────────────────────────
CHORDS = {
    "Dm": dict(root=38, pad=[38, 45, 50, 53, 57, 62], choir=[62, 65, 69]),
    "Bb": dict(root=34, pad=[34, 41, 46, 50, 53, 58], choir=[58, 62, 65]),
    "Gm": dict(root=31, pad=[31, 38, 43, 46, 50, 55], choir=[55, 58, 62]),
    "A": dict(root=33, pad=[33, 40, 45, 49, 52, 57], choir=[57, 61, 64]),
}
PROG = ["Dm", "Bb", "Gm", "A"]

# one-bar melodic phrases (beat offset inside chord, midi, duration in beats)
PHRASES = {
    "Dm": [
        [(0.0, 74, 1.45), (1.5, 77, 0.5), (2.0, 76, 0.92), (3.0, 74, 1.0)],
        [(0.0, 69, 1.45), (1.5, 72, 0.5), (2.0, 74, 1.0), (3.0, 76, 1.0)],
    ],
    "Bb": [
        [(0.0, 77, 1.42), (1.5, 74, 0.5), (2.0, 70, 0.92), (3.0, 74, 1.0)],
        [(0.0, 77, 0.96), (1.0, 79, 0.96), (2.0, 81, 1.42), (3.5, 77, 0.5)],
    ],
    "Gm": [
        [(0.0, 79, 1.42), (1.5, 77, 0.5), (2.0, 74, 1.0), (3.0, 70, 1.0)],
        [(0.0, 72, 0.96), (1.0, 74, 0.96), (2.0, 77, 0.96), (3.0, 79, 1.0)],
    ],
    "A": [
        [(0.0, 81, 1.42), (1.5, 79, 0.5), (2.0, 76, 0.96), (3.0, 73, 1.0)],
        [(0.0, 76, 0.96), (1.0, 74, 0.96), (2.0, 73, 0.96), (3.0, 69, 1.0)],
    ],
}

print("Composing FEUERWERK requiem:", f"{DUR:.1f}s @ {BPM:g} BPM, {BARS} bars")

# 1. Low drone — D pedal throughout, swelling with the three cycles.
tt = np.arange(N, dtype=np.float32) / SR
drone = (
    0.50 * np.sin(2 * np.pi * midi(26) * tt)
    + 0.40 * np.sin(2 * np.pi * midi(38) * tt + 0.08 * np.sin(2 * np.pi * 0.08 * tt))
    + 0.16 * np.sin(2 * np.pi * midi(45) * tt + 0.13 * np.sin(2 * np.pi * 0.11 * tt))
)
drone_mod = 0.58 + 0.34 * (0.5 - 0.5 * np.cos(2 * np.pi * tt / DUR))
drone = (drone * drone_mod).astype(np.float32)
mix.add(drone, 0, 0.088, -0.05)

# 2. Orchestral cycles.
for cycle in range(3):
    cycle_t = cycle * 8 * BAR
    for chord_i, name in enumerate(PROG):
        ch = CHORDS[name]
        chord_t = cycle_t + chord_i * 2 * BAR
        chord_dur = 2 * BAR + 1.5
        # Strings, spread across the stereo field.
        for vi, m in enumerate(ch["pad"]):
            gain = (0.019 + 0.004 * cycle) * (1.0 if vi < 4 else 0.72)
            pan = (-0.72 + vi * 0.26) * (0.85 + 0.08 * cycle)
            sig = string_pad(midi(m), chord_dur, voice=vi + cycle, bright=0.75 + 0.15 * cycle)
            mix.add(sig, chord_t, gain, pan, wet=0.46)
        # Wordless choir joins in cycles two and three, an octave above the pad.
        if cycle >= 1:
            for ci, m in enumerate(ch["choir"]):
                sig = choir_air(midi(m + 12), chord_dur + 0.25, seed=cycle * 10 + ci)
                pan = (-0.42 + ci * 0.42)
                mix.add(sig, chord_t + 0.05, 0.011 + 0.004 * cycle, pan, wet=0.68)
        # Bass pizzicato / cello ostinato starts in cycle two, grows in cycle three.
        if cycle >= 1:
            pattern = [ch["root"] + 12, ch["root"] + 19, ch["root"] + 24, ch["root"] + 19,
                       ch["root"] + 12, ch["root"] + 15, ch["root"] + 19, ch["root"] + 22]
            steps = 16  # 8th notes over 2 bars
            for s in range(steps):
                m = pattern[s % len(pattern)]
                if cycle == 2 and s in (3, 7, 11, 15):
                    m += 12
                g = (0.027 + 0.006 * cycle) * (1.0 if s % 4 == 0 else 0.72)
                sig = low_strings(midi(m), BEAT * 0.5 + 0.55, seed=s)
                mix.add(sig, chord_t + s * BEAT * 0.5, g, -0.22 + 0.44 * (s % 2), wet=0.24)

# 3. Felted celesta melody. Sparse in cycle one, full in cycles two and three.
for cycle in range(3):
    cycle_t = cycle * 8 * BAR
    for chord_i, name in enumerate(PROG):
        for bi, phrase in enumerate(PHRASES[name]):
            bar_idx = chord_i * 2 + bi
            bar_t = cycle_t + bar_idx * BAR
            for ni, (off, m, db) in enumerate(phrase):
                if cycle == 0 and (bar_idx < 4 or ni % 2 == 1):
                    continue
                base_gain = (0.050 if cycle == 0 else 0.079 if cycle == 1 else 0.090)
                accent = 1.12 if off == 0 else 0.86 if off == 3.0 else 0.96
                local = bell_note(midi(m), db * BEAT, seed=bar_idx * 10 + ni)
                pan = 0.15 * np.sin((bar_idx * 1.3 + ni * 0.7)) + 0.05
                mix.add(local, bar_t + off * BEAT, base_gain * accent, pan, wet=0.56)
                # lower octave shadow in the last cycle, plus bars 7-8 of cycle two
                if cycle == 2 or (cycle == 1 and bar_idx >= 6):
                    mix.add(local, bar_t + off * BEAT + 0.012, base_gain * 0.34, -pan, wet=0.4)
                # glassy upper echo (dotted eighth) — creates breathing space in stereo
                if cycle >= 1 and ni % 2 == 0:
                    echo = bell_note(midi(m + 12), db * BEAT * 0.6, seed=33 + ni)
                    mix.add(echo, bar_t + off * BEAT + BEAT * 0.75, base_gain * 0.19, -pan * 1.3, wet=0.82)

# 4. Timpani, soft military snare and clock ticks — heartbeat of the second and third cycles.
for cycle in range(1, 3):
    cycle_t = cycle * 8 * BAR
    for chord_i, name in enumerate(PROG):
        root = CHORDS[name]["root"]
        for half in range(4):  # two bars x 2
            t0 = cycle_t + chord_i * 2 * BAR + half * BAR
            if half in (0, 1):
                mix.add(timpani(midi(root), 1.0), t0, 0.115 + 0.014 * cycle, 0.0, wet=0.34)
            else:
                mix.add(timpani(midi(root + 7), 0.6), t0, 0.045, 0.0, wet=0.3)
        # 8th-note march ticks (soft, brushed)
        for s in range(16):
            t0 = cycle_t + chord_i * 2 * BAR + s * BEAT * 0.5
            if s % 2 == 1:
                mix.add(soft_snare(0.25), t0, 0.007 + 0.002 * cycle, 0.35 * (-1) ** (s // 2), wet=0.22)
            else:
                mix.add(soft_snare(0.7), t0, 0.012 + 0.004 * cycle, -0.28, wet=0.25)
        # distant rim click, like a pocket watch
        if cycle == 2:
            for s in range(8):
                t0 = cycle_t + chord_i * 2 * BAR + s * BEAT
                tick = soft_snare(0.95)[: int(0.05 * SR)] * 0.6
                mix.add(tick, t0, 0.010, 0.55, wet=0.3)

# 5. Risers and cymbal-like air swells into each new cycle and the final wrap.
for end_bar in (8, 16, 24):
    end_t = end_bar * BAR
    r_dur = 1.5 * BAR
    mix.add(riser(r_dur, 1.0), end_t - r_dur, 0.045, 0.0, wet=0.42)
for cycle in range(1, 3):
    s = riser(14.0, 1.0)
    s *= np.linspace(0.35, 1.0, len(s), dtype=np.float32) * 0.30 + 0.70
    mix.add(s * 0.38, cycle * 8 * BAR + 5.0, 0.021, 0.0, wet=0.6)

# ────────────────────────────── cathedral reverb ──────────────────────────────
print("Convolving cathedral reverb tail (circular, loop-safe)…")
IR_SEC = 4.2
ir_n = int(IR_SEC * SR)
irt = np.arange(ir_n, dtype=np.float32) / SR
ir_l_local = np.random.default_rng(91203)
ir_l = ir_l_local.standard_normal(ir_n).astype(np.float32) * np.exp(-irt * 1.55).astype(np.float32)
ir_r = ir_l_local.standard_normal(ir_n).astype(np.float32) * np.exp(-irt * 1.63).astype(np.float32)
# distant, wooden hall: progressively damp the noise
for k in range(1, 36):
    ir_l += 0.18 * (ir_l_local.standard_normal(ir_n).astype(np.float32) * np.exp(-irt * 1.55).astype(np.float32)) * np.exp(-irt * k * 0.12)
    ir_r += 0.18 * (ir_l_local.standard_normal(ir_n).astype(np.float32) * np.exp(-irt * 1.63).astype(np.float32)) * np.exp(-irt * k * 0.12)
ir_l[: int(0.018 * SR)] *= 0.25
ir_r[: int(0.018 * SR)] *= 0.25
ir_l /= np.sqrt(np.sum(ir_l.astype(np.float64) ** 2))
ir_r /= np.sqrt(np.sum(ir_r.astype(np.float64) ** 2))


def circconv(x: np.ndarray, ir: np.ndarray) -> np.ndarray:
    nfft = N
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)
    return y.astype(np.float32)


wet_l = circconv(mix.SL, ir_l)
wet_r = circconv(mix.SR, ir_r)

# ────────────────────────────── master ──────────────────────────────
dry_rms = float(np.sqrt(np.mean(mix.L.astype(np.float64) ** 2 + mix.R.astype(np.float64) ** 2)))
wet_rms = float(np.sqrt(np.mean(wet_l.astype(np.float64) ** 2 + wet_r.astype(np.float64) ** 2)))
WET_GAIN = 0.42 * dry_rms / max(wet_rms, 1e-9)
left = mix.L + wet_l * WET_GAIN
right = mix.R + wet_r * WET_GAIN
# broadcast-style gentle saturation and headroom
peak_before = max(float(np.max(np.abs(left))), float(np.max(np.abs(right))))
drive = 0.80 / max(peak_before, 1e-9)
left = np.tanh(left * drive * 1.25) / 1.25
right = np.tanh(right * drive * 1.25) / 1.25
# No cross-fade is needed here: every voice, the reverb and the modulators were
# written circularly, so the last sample flows into the first one.  (Blending
# the two ends after the fact would only introduce a slope break.)
peak = max(float(np.max(np.abs(left))), float(np.max(np.abs(right))))
left *= 0.94 / peak
right *= 0.94 / peak
rms_db = 20 * np.log10(max(float(np.sqrt(np.mean(left.astype(np.float64) ** 2 + right.astype(np.float64) ** 2) / 2)), 1e-9))
print(f"Master: peak {max(float(np.max(np.abs(left))), float(np.max(np.abs(right)))):.3f}, RMS {rms_db:.1f} dBFS, seamless loop length {DUR:.3f}s")

OUT_DIR.mkdir(parents=True, exist_ok=True)
wav_path = Path(tempfile.gettempdir()) / "feuerwerk-requiem.wav"
stereo = np.empty(N * 2, dtype=np.int16)
stereo[0::2] = np.clip(left * 32767, -32768, 32767).astype(np.int16)
stereo[1::2] = np.clip(right * 32767, -32768, 32767).astype(np.int16)
with wave.open(str(wav_path), "wb") as f:
    f.setnchannels(2)
    f.setsampwidth(2)
    f.setframerate(SR)
    f.writeframes(stereo.tobytes())
print("Wrote", wav_path, f"{wav_path.stat().st_size / 1e6:.1f} MB")

ffmpeg = shutil.which("ffmpeg")
if ffmpeg:
    ogg = OUT_DIR / "feuerwerk-requiem.ogg"
    mp3 = OUT_DIR / "feuerwerk-requiem.mp3"
    subprocess.run([ffmpeg, "-y", "-hide_banner", "-loglevel", "error", "-i", str(wav_path),
                    "-c:a", "libvorbis", "-q:a", "5", str(ogg)], check=True)
    subprocess.run([ffmpeg, "-y", "-hide_banner", "-loglevel", "error", "-i", str(wav_path),
                    "-c:a", "libmp3lame", "-b:a", "192k", str(mp3)], check=True)
    print("Encoded", ogg.name, f"{ogg.stat().st_size / 1e6:.2f} MB and", mp3.name, f"{mp3.stat().st_size / 1e6:.2f} MB")
    wav_path.unlink(missing_ok=True)
else:
    print("ffmpeg not found - keeping temporary WAV at", wav_path)

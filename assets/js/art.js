/*
 * PASSLIFE//02 — 原创作品图形
 * 每张作品封面都是内联 SVG，无位图、无外部依赖；颜色由 CSS 变量统一控制。
 */
(function () {
  'use strict';

  var uid = 0;

  function arrow(prefix) {
    return '<marker id="' + prefix + '-ar" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">' +
      '<path d="M0 0 L10 5 L0 10 z" fill="currentColor"></path></marker>';
  }

  function automoth(u) {
    return '' +
      '<svg class="art-svg art-automoth" viewBox="0 0 640 360" role="img" aria-label="automoth 状态机示意图">' +
      '<defs>' +
        '<linearGradient id="' + u + '-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5e94e" stop-opacity=".22"></stop><stop offset="1" stop-color="#f5e94e" stop-opacity="0"></stop></linearGradient>' +
        '<marker id="' + u + '-ar" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#f5e94e"></path></marker>' +
        '<marker id="' + u + '-ac" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#8bf6ea"></path></marker>' +
      '</defs>' +
      '<circle cx="520" cy="150" r="170" fill="url(#' + u + '-g)"></circle>' +
      '<text x="22" y="30" class="as-meta">AUTOMATA / LIVE STATE GRAPH</text>' +
      '<text x="22" y="76" class="as-big">/(a|b)*abb/</text>' +
      '<text x="618" y="30" text-anchor="end" class="as-meta">ε-NFA <tspan class="as-acid">→</tspan> DFA <tspan class="as-acid">→</tspan> MIN</text>' +
      '<text x="22" y="340" class="as-meta">READ A STRING. WATCH IT WALK.</text>' +
      '<text x="618" y="340" text-anchor="end" class="as-meta"><tspan class="as-acid">●</tspan> ACTIVE PATH&nbsp;&nbsp; 4 / 4 READY</text>' +
      // edges
      '<g fill="none" stroke-linecap="round">' +
        '<path d="M32 216 H74" stroke="#f5e94e" stroke-width="1.5" marker-end="url(#' + u + '-ar)"></path>' +
        '<path d="M118 200 C148 124 182 122 206 136" stroke="#8bf6ea" stroke-width="1.2" stroke-dasharray="4 6" marker-end="url(#' + u + '-ac)" opacity=".72"></path>' +
        '<path d="M118 232 C148 304 182 306 206 286" stroke="#8bf6ea" stroke-width="1.2" stroke-dasharray="4 6" marker-end="url(#' + u + '-ac)" opacity=".72"></path>' +
        '<path d="M234 162 C194 200 194 248 224 264" stroke="#8bf6ea" stroke-width="1.2" stroke-dasharray="4 6" marker-end="url(#' + u + '-ac)" opacity=".72"></path>' +
        '<path d="M254 144 C296 150 306 166 326 184" stroke="#f5e94e" stroke-width="2" marker-end="url(#' + u + '-ar)"></path>' +
        '<path d="M246 294 C236 344 264 344 252 304" stroke="#8bf6ea" stroke-width="1.2" stroke-dasharray="3 5" opacity=".7"></path>' +
        '<path d="M256 268 C292 260 316 232 334 208" stroke="#8bf6ea" stroke-width="1.4" stroke-dasharray="5 5" marker-end="url(#' + u + '-ac)" opacity=".9"></path>' +
        '<path d="M376 184 C406 150 426 138 448 132" stroke="#f5e94e" stroke-width="2" marker-end="url(#' + u + '-ar)"></path>' +
        '<path d="M492 138 C520 154 536 176 548 196" stroke="#f5e94e" stroke-width="2" marker-end="url(#' + u + '-ar)"></path>' +
        '<path d="M574 192 C568 154 598 150 588 190" stroke="#8bf6ea" stroke-width="1.2" stroke-dasharray="3 5" opacity=".75"></path>' +
      '</g>' +
      '<g class="as-edge-label">' +
        '<text x="152" y="137">ε</text><text x="154" y="300">ε</text><text x="193" y="218">ε</text>' +
        '<text x="287" y="148">a</text><text x="263" y="330">b*</text><text x="288" y="252">b</text>' +
        '<text x="405" y="144">ε</text><text x="519" y="170">ε</text>' +
      '</g>' +
      // nodes
      '<g class="as-node"><circle cx="96" cy="216" r="23" class="as-node-fill"></circle><text x="96" y="221">q0</text></g>' +
      '<g class="as-node"><circle cx="230" cy="140" r="23" class="as-node-fill"></circle><text x="230" y="145">q1</text></g>' +
      '<g class="as-node"><circle cx="230" cy="286" r="23" class="as-node-fill"></circle><text x="230" y="291">q2</text></g>' +
      '<g class="as-node as-active"><circle cx="230" cy="286" r="31" class="as-halo"></circle><circle cx="230" cy="286" r="23" class="as-node-fill"></circle><text x="230" y="291">q2</text></g>' +
      '<g class="as-node"><circle cx="352" cy="198" r="23" class="as-node-fill"></circle><text x="352" y="203">q3</text></g>' +
      '<g class="as-node"><circle cx="470" cy="134" r="23" class="as-node-fill"></circle><text x="470" y="139">q4</text></g>' +
      '<g class="as-node as-accept"><circle cx="566" cy="216" r="24" fill="#f5e94e"></circle><circle cx="566" cy="216" r="29" fill="none" stroke="#f5e94e" stroke-width="1.3"></circle><text x="566" y="222" fill="#0b0e10">q5</text></g>' +
      '<g class="as-edge-label"><text x="60" y="203">START</text><text x="566" y="272" text-anchor="middle">ACCEPT</text></g>' +
      '<text x="352" y="252" text-anchor="middle" class="as-meta">ACTIVE SET</text>' +
      '<text x="352" y="296" text-anchor="middle" class="as-code">{ q0, q1, q2, q4, q6, q8 }</text>' +
      '<g class="as-dots"><circle cx="278" cy="92" r="2"></circle><circle cx="390" cy="120" r="1.5"></circle><circle cx="520" cy="254" r="2"></circle></g>' +
      '</svg>';
  }

  function holomend(u) {
    var pts = '';
    var seeds = [[82,86,1.5],[118,132,2],[142,70,1.2],[165,168,1.6],[502,86,2],[538,146,1.4],[566,86,1.8],[492,166,1.2],[92,248,1.3],[532,272,1.7],[150,286,1.4],[478,302,1.6],[320,48,1.5],[388,58,1.2],[250,60,1.2],[70,180,1.1]];
    for (var i = 0; i < seeds.length; i++) {
      pts += '<circle cx="' + seeds[i][0] + '" cy="' + seeds[i][1] + '" r="' + seeds[i][2] + '"></circle>';
    }
    return '' +
      '<svg class="art-svg art-holomend" viewBox="0 0 640 360" role="img" aria-label="holomend 低多边形三维小精灵与转台点云">' +
      '<defs>' +
        '<linearGradient id="' + u + '-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8bf6ea" stop-opacity=".85"></stop><stop offset=".55" stop-color="#3a8e92" stop-opacity=".45"></stop><stop offset="1" stop-color="#11262a" stop-opacity=".9"></stop></linearGradient>' +
        '<linearGradient id="' + u + '-b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5e94e" stop-opacity=".8"></stop><stop offset=".6" stop-color="#749361" stop-opacity=".35"></stop><stop offset="1" stop-color="#101b1b"></stop></linearGradient>' +
        '<radialGradient id="' + u + '-h" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#8bf6ea" stop-opacity=".28"></stop><stop offset="1" stop-color="#8bf6ea" stop-opacity="0"></stop></radialGradient>' +
      '</defs>' +
      '<circle cx="320" cy="190" r="188" fill="url(#' + u + '-h)"></circle>' +
      '<g fill="#8bf6ea" opacity=".55">' + pts + '</g>' +
      '<g class="as-dots">' + pts + '</g>' +
      '<text x="22" y="30" class="as-meta">TURNTABLE → VERTEX COLOR → 3D</text>' +
      '<text x="618" y="30" text-anchor="end" class="as-meta">24 FRAMES / CPU ONLY</text>' +
      // orbit rings
      '<g fill="none">' +
        '<ellipse cx="320" cy="182" rx="204" ry="72" stroke="#8bf6ea" stroke-opacity=".26" stroke-dasharray="2 7"></ellipse>' +
        '<ellipse cx="320" cy="182" rx="128" ry="150" stroke="#edebe3" stroke-opacity=".14"></ellipse>' +
        '<path d="M120 192 A202 88 0 0 1 516 156" stroke="#f5e94e" stroke-opacity=".75" stroke-width="1.2"></path>' +
        '<path d="M509 149 l10 4 l-8 8" stroke="#f5e94e" stroke-width="1.5"></path>' +
      '</g>' +
      // wings / fins
      '<g stroke-linejoin="round">' +
        '<path d="M226 190 L148 126 L176 224 L224 234 Z" fill="#8bf6ea" fill-opacity=".09" stroke="#8bf6ea" stroke-opacity=".5"></path>' +
        '<path d="M414 190 L494 122 L464 224 L416 234 Z" fill="#f5e94e" fill-opacity=".08" stroke="#f5e94e" stroke-opacity=".55"></path>' +
        '<path d="M282 266 L268 318 L320 340 L293 290 Z" fill="#8bf6ea" fill-opacity=".12" stroke="#8bf6ea" stroke-opacity=".45"></path>' +
        '<path d="M358 266 L372 318 L320 340 L347 290 Z" fill="#f5e94e" fill-opacity=".1" stroke="#f5e94e" stroke-opacity=".45"></path>' +
        // body facets
        '<path d="M320 70 L374 124 L322 186 Z" fill="url(#' + u + '-a)" stroke="#8bf6ea" stroke-opacity=".75"></path>' +
        '<path d="M320 70 L266 124 L322 186 Z" fill="url(#' + u + '-b)" stroke="#8bf6ea" stroke-opacity=".55"></path>' +
        '<path d="M266 124 L216 198 L284 214 L322 186 Z" fill="#143036" stroke="#8bf6ea" stroke-opacity=".65"></path>' +
        '<path d="M374 124 L424 198 L356 214 L322 186 Z" fill="#203a2e" stroke="#f5e94e" stroke-opacity=".5"></path>' +
        '<path d="M216 198 L260 286 L320 264 L284 214 Z" fill="url(#' + u + '-a)" stroke="#8bf6ea" stroke-opacity=".65"></path>' +
        '<path d="M424 198 L380 286 L320 264 L356 214 Z" fill="url(#' + u + '-b)" stroke="#f5e94e" stroke-opacity=".5"></path>' +
        '<path d="M260 286 L320 332 L380 286 L320 264 Z" fill="#112a2f" stroke="#8bf6ea" stroke-opacity=".65"></path>' +
        '<path d="M322 186 L320 264" stroke="#edebe3" stroke-opacity=".32"></path>' +
        '<path d="M284 214 L356 214" stroke="#edebe3" stroke-opacity=".22"></path>' +
      '</g>' +
      '<g class="as-vertices" fill="#0b1213" stroke="#edebe3" stroke-width="1.4">' +
        '<circle cx="320" cy="70" r="4"></circle><circle cx="266" cy="124" r="3.5"></circle><circle cx="374" cy="124" r="3.5"></circle>' +
        '<circle cx="216" cy="198" r="4"></circle><circle cx="424" cy="198" r="4"></circle><circle cx="284" cy="214" r="3.2"></circle>' +
        '<circle cx="356" cy="214" r="3.2"></circle><circle cx="320" cy="264" r="3.6"></circle><circle cx="260" cy="286" r="3.2"></circle><circle cx="380" cy="286" r="3.2"></circle>' +
      '</g>' +
      '<g class="as-ring-dot"><circle cx="115" cy="182" r="4" fill="#f5e94e"></circle><circle cx="517" cy="157" r="3" fill="#8bf6ea"></circle></g>' +
      '<text x="22" y="340" class="as-meta"><tspan class="as-cyan">●</tspan> GLB / OBJ / PLY</text>' +
      '<text x="618" y="340" text-anchor="end" class="as-meta">LANTERN KEEPER / 78K VERTS</text>' +
      '<text x="608" y="112" text-anchor="end" class="as-meta">360°</text>' +
      '</svg>';
  }

  function ares(u) {
    var rocks = [
      'M102 118 l22 -8 l15 14 l-9 18 l-24 -3 z',
      'M508 236 l27 -4 l14 17 l-13 18 l-25 -8 z',
      'M478 86 l20 -7 l15 13 l-8 17 l-21 -4 z',
      'M160 254 l19 -5 l12 12 l-7 14 l-20 -3 z'
    ].join('');
    var enemies = [[260,128,4],[396,138,5],[430,214,4],[352,250,4.5],[236,210,4],[300,92,3.2],[452,174,3.2],[390,270,3.4],[200,160,3]];
    var dots = '';
    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      dots += '<circle cx="' + e[0] + '" cy="' + e[1] + '" r="' + e[2] + '" fill="#ff6c3c"></circle>' +
        '<circle cx="' + e[0] + '" cy="' + e[1] + '" r="' + (e[2] + 4) + '" fill="none" stroke="#ff6c3c" stroke-opacity=".3"></circle>';
    }
    return '' +
      '<svg class="art-svg art-ares" viewBox="0 0 640 360" role="img" aria-label="ares-virus-arena 俯视角竞技场示意图">' +
      '<defs>' +
        '<radialGradient id="' + u + '-map" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#203429"></stop><stop offset=".62" stop-color="#13211c"></stop><stop offset="1" stop-color="#0a1010"></stop></radialGradient>' +
        '<radialGradient id="' + u + '-pow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#f5e94e" stop-opacity=".35"></stop><stop offset="1" stop-color="#f5e94e" stop-opacity="0"></stop></radialGradient>' +
      '</defs>' +
      '<text x="22" y="30" class="as-meta"><tspan class="as-orange">●</tspan> RUN / WAVE 07</text>' +
      '<text x="618" y="30" text-anchor="end" class="as-meta">TOP-DOWN SURVIVAL</text>' +
      // arena disc
      '<circle cx="320" cy="188" r="150" fill="url(#' + u + '-map)" stroke="#8bf6ea" stroke-opacity=".24"></circle>' +
      '<circle cx="320" cy="188" r="132" fill="none" stroke="#edebe3" stroke-opacity=".1" stroke-dasharray="3 6"></circle>' +
      '<circle cx="320" cy="188" r="104" fill="none" stroke="#edebe3" stroke-opacity=".06"></circle>' +
      '<g stroke="#edebe3" stroke-opacity=".06"><path d="M170 188 H470 M320 38 V338"></path><path d="M214 82 L426 294 M426 82 L214 294"></path></g>' +
      // lake + terrain
      '<path d="M386 172 C418 144 458 154 472 180 C488 206 458 238 426 232 C400 228 362 196 386 172 Z" fill="#8bf6ea" fill-opacity=".1" stroke="#8bf6ea" stroke-opacity=".55"></path>' +
      '<path d="M408 186 C426 176 448 180 454 194" fill="none" stroke="#8bf6ea" stroke-opacity=".35"></path>' +
      '<path d="M408 206 C424 214 442 212 452 202" fill="none" stroke="#8bf6ea" stroke-opacity=".25"></path>' +
      '<g fill="#26302b" stroke="#edebe3" stroke-opacity=".25" stroke-width="1.1">' + rocks + '</g>' +
      // range line
      '<path d="M312 188 L410 148" stroke="#ff6c3c" stroke-width="1.2" stroke-dasharray="4 4" opacity=".6"></path>' +
      '<path d="M312 188 L252 140" stroke="#ff6c3c" stroke-width="1.2" stroke-dasharray="4 4" opacity=".4"></path>' +
      '<circle cx="314" cy="188" r="46" fill="url(#' + u + '-pow)"></circle>' +
      dots +
      // player
      '<g class="ares-player">' +
        '<circle cx="314" cy="188" r="16" fill="#0b1211" stroke="#f5e94e" stroke-width="1.8"></circle>' +
        '<path d="M314 175 L325 195 L314 191 L303 195 Z" fill="#f5e94e"></path>' +
        '<path d="M314 166 v-9 M314 210 v9 M292 188 h-9 M336 188 h9" stroke="#f5e94e" stroke-width="1.2" opacity=".65"></path>' +
      '</g>' +
      // HUD
      '<g class="as-hud">' +
        '<rect x="22" y="52" width="150" height="34" rx="2" fill="#0b1111" fill-opacity=".75" stroke="#edebe3" stroke-opacity=".18"></rect>' +
        '<text x="32" y="66" class="as-meta">VITALS</text><rect x="32" y="72" width="128" height="5" fill="#edebe3" fill-opacity=".12"></rect>' +
        '<rect x="32" y="72" width="104" height="5" fill="#f5e94e"></rect><text x="162" y="79" text-anchor="end" class="as-meta">82</text>' +
        '<rect x="470" y="52" width="148" height="34" rx="2" fill="#0b1111" fill-opacity=".75" stroke="#edebe3" stroke-opacity=".18"></rect>' +
        '<text x="480" y="66" class="as-meta">WAVE CLEAR</text><text x="608" y="67" text-anchor="end" class="as-code as-acid">07 / 12</text>' +
        '<rect x="500" y="73" width="108" height="4" fill="#edebe3" fill-opacity=".12"></rect><rect x="500" y="73" width="64" height="4" fill="#ff6c3c"></rect>' +
      '</g>' +
      '<text x="22" y="340" class="as-meta">UNITY 2022.3 LTS / C#</text>' +
      '<text x="618" y="340" text-anchor="end" class="as-meta"><tspan class="as-orange">▲</tspan> PLAYER&nbsp;&nbsp; <tspan class="as-orange">●</tspan> HOSTILE&nbsp;&nbsp; 2 BOSSES</text>' +
      '</svg>';
  }

  function adpilot(u) {
    return '' +
      '<svg class="art-svg art-adpilot" viewBox="0 0 640 360" role="img" aria-label="AdPilot 投放后台数据看板示意图">' +
      '<defs>' +
        '<linearGradient id="' + u + '-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8bf6ea" stop-opacity=".38"></stop><stop offset="1" stop-color="#8bf6ea" stop-opacity="0"></stop></linearGradient>' +
        '<linearGradient id="' + u + '-bar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f5e94e"></stop><stop offset="1" stop-color="#8bf6ea"></stop></linearGradient>' +
      '</defs>' +
      '<text x="22" y="30" class="as-meta">ADPILOT / CAMPAIGN CONTROL</text>' +
      '<text x="618" y="30" text-anchor="end" class="as-meta">DEMO DATA / LOCAL</text>' +
      // window frame
      '<rect x="22" y="46" width="596" height="286" rx="5" fill="#0c1313" stroke="#edebe3" stroke-opacity=".2"></rect>' +
      '<path d="M22 76 H618" stroke="#edebe3" stroke-opacity=".13"></path>' +
      '<circle cx="38" cy="61" r="3" fill="#ff6c3c"></circle><circle cx="50" cy="61" r="3" fill="#f5e94e"></circle><circle cx="62" cy="61" r="3" fill="#8bf6ea"></circle>' +
      '<text x="82" y="65" class="as-meta">AdPilot / 投放总览</text>' +
      '<rect x="528" y="54" width="76" height="16" rx="8" fill="#f5e94e" fill-opacity=".12" stroke="#f5e94e" stroke-opacity=".35"></rect>' +
      '<text x="566" y="65" text-anchor="middle" class="as-meta as-acid">7 DAYS / LIVE</text>' +
      // KPIs
      '<g><text x="40" y="100" class="as-meta">TOTAL SPEND</text><text x="40" y="126" class="as-num">¥128.4K</text><text x="40" y="141" class="as-meta as-acid">↑ 12.8%</text></g>' +
      '<g><text x="220" y="100" class="as-meta">ATTRIBUTED ROAS</text><text x="220" y="126" class="as-num">3.42×</text><text x="220" y="141" class="as-meta as-cyan">↑ 0.36</text></g>' +
      '<g><text x="408" y="100" class="as-meta">CONVERSIONS</text><text x="408" y="126" class="as-num">1,284</text><text x="408" y="141" class="as-meta as-cyan">CTR 2.74%</text></g>' +
      '<path d="M40 152 H598" stroke="#edebe3" stroke-opacity=".1"></path>' +
      // chart panel
      '<rect x="38" y="166" width="352" height="146" rx="3" fill="#101918" stroke="#edebe3" stroke-opacity=".1"></rect>' +
      '<text x="52" y="186" class="as-meta">消耗 / 收入趋势</text>' +
      '<g stroke="#edebe3" stroke-opacity=".07"><path d="M52 208 H376 M52 236 H376 M52 264 H376 M52 292 H376"></path></g>' +
      '<path d="M52 277 L92 262 L132 268 L172 238 L212 246 L252 218 L292 228 L332 204 L376 188 L376 302 L52 302 Z" fill="url(#' + u + '-area)"></path>' +
      '<path d="M52 277 L92 262 L132 268 L172 238 L212 246 L252 218 L292 228 L332 204 L376 188" fill="none" stroke="#8bf6ea" stroke-width="2"></path>' +
      '<path d="M52 286 L92 276 L132 270 L172 260 L212 252 L252 242 L292 226 L332 216 L376 202" fill="none" stroke="#f5e94e" stroke-width="1.4" stroke-dasharray="4 4"></path>' +
      '<circle cx="332" cy="204" r="4" fill="#f5e94e"></circle><circle cx="332" cy="204" r="9" fill="none" stroke="#f5e94e" stroke-opacity=".35"></circle>' +
      '<rect x="298" y="164" width="66" height="20" rx="2" fill="#f5e94e"></rect><text x="331" y="178" text-anchor="middle" class="as-meta" fill="#0b0e0e">ROAS 3.42</text>' +
      '<text x="52" y="305" class="as-meta">12.18&nbsp;&nbsp;&nbsp; 12.21&nbsp;&nbsp;&nbsp; 12.24&nbsp;&nbsp;&nbsp; 12.26</text>' +
      // channel panel
      '<rect x="404" y="166" width="194" height="146" rx="3" fill="#101918" stroke="#edebe3" stroke-opacity=".1"></rect>' +
      '<text x="418" y="186" class="as-meta">渠道效率</text>' +
      '<g font-size="9" class="as-meta"><text x="418" y="210">TIKTOK</text><text x="418" y="236">META</text><text x="418" y="262">GOOGLE</text><text x="418" y="288">REGIONS</text></g>' +
      '<rect x="488" y="202" width="92" height="7" fill="#edebe3" fill-opacity=".1"></rect><rect x="488" y="202" width="78" height="7" fill="url(#' + u + '-bar)"></rect>' +
      '<rect x="488" y="228" width="92" height="7" fill="#edebe3" fill-opacity=".1"></rect><rect x="488" y="228" width="58" height="7" fill="#8bf6ea"></rect>' +
      '<rect x="488" y="254" width="92" height="7" fill="#edebe3" fill-opacity=".1"></rect><rect x="488" y="254" width="42" height="7" fill="#f5e94e"></rect>' +
      '<rect x="488" y="280" width="92" height="7" fill="#edebe3" fill-opacity=".1"></rect><rect x="488" y="280" width="64" height="7" fill="#ff6c3c"></rect>' +
      '<g class="as-meta as-dim"><text x="580" y="210" text-anchor="end">42%</text><text x="580" y="236" text-anchor="end">31%</text><text x="580" y="262" text-anchor="end">18%</text><text x="580" y="288" text-anchor="end">09%</text></g>' +
      '<text x="22" y="352" class="as-meta">VUE 3 · TYPESCRIPT · PINIA · ELEMENT PLUS</text>' +
      '<text x="618" y="352" text-anchor="end" class="as-meta"><tspan class="as-cyan">●</tspan> 18 PLANS / 4 MODULES</text>' +
      '</svg>';
  }

  function kotoba(u) {
    return '' +
      '<svg class="art-svg art-kotoba" viewBox="0 0 640 360" role="img" aria-label="Kotoba 言葉 离线日语学习台界面示意">' +
      '<defs>' +
        '<linearGradient id="' + u + '-card" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0ede4"></stop><stop offset="1" stop-color="#c7c4b8"></stop></linearGradient>' +
        '<linearGradient id="' + u + '-ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5e94e"></stop><stop offset="1" stop-color="#8bf6ea"></stop></linearGradient>' +
      '</defs>' +
      '<text x="22" y="30" class="as-meta">KOTOBA / 言葉</text>' +
      '<text x="618" y="30" text-anchor="end" class="as-meta"><tspan class="as-acid">●</tspan> OFFLINE LIBRARY</text>' +
      // stacked cards
      '<g transform="rotate(-7 150 186)"><rect x="50" y="72" width="190" height="236" rx="10" fill="#111a19" stroke="#edebe3" stroke-opacity=".18"></rect></g>' +
      '<g transform="rotate(-2 160 186)"><rect x="58" y="66" width="190" height="242" rx="10" fill="#17201e" stroke="#edebe3" stroke-opacity=".22"></rect></g>' +
      '<g class="kotoba-card">' +
        '<rect x="68" y="60" width="196" height="250" rx="10" fill="url(#' + u + '-card)"></rect>' +
        '<text x="84" y="86" class="as-meta" fill="#30352f">JLPT / N3 → N1</text>' +
        '<text x="246" y="86" text-anchor="end" class="as-meta" fill="#30352f">CARD 024</text>' +
        '<path d="M84 98 H248" stroke="#30352f" stroke-opacity=".28"></path>' +
        '<text x="166" y="212" text-anchor="middle" class="as-kanji" fill="#0b0e0e">言</text>' +
        '<text x="166" y="246" text-anchor="middle" class="as-jp" fill="#30352f">ことば · kotoba</text>' +
        '<text x="166" y="270" text-anchor="middle" class="as-jp" fill="#30352f">语言；话语；词语</text>' +
        '<rect x="84" y="286" width="42" height="4" fill="#f5b82e"></rect><rect x="132" y="286" width="18" height="4" fill="#30352f" fill-opacity=".22"></rect><rect x="156" y="286" width="18" height="4" fill="#30352f" fill-opacity=".22"></rect><rect x="180" y="286" width="18" height="4" fill="#30352f" fill-opacity=".22"></rect>' +
      '</g>' +
      // word strip
      '<g class="as-jp">' +
        '<text x="296" y="98" class="as-jp-big" fill="#edebe3">今日の復習</text>' +
        '<text x="296" y="120" class="as-meta">FSRS SCHEDULE / 24 CARDS DUE</text>' +
        '<rect x="296" y="134" width="150" height="32" rx="3" fill="#111a19" stroke="#edebe3" stroke-opacity=".14"></rect><text x="308" y="155" class="as-jp" fill="#edebe3">あ​​ <tspan class="as-meta">あ • ア</tspan></text>' +
        '<rect x="454" y="134" width="146" height="32" rx="3" fill="#111a19" stroke="#edebe3" stroke-opacity=".14"></rect><text x="466" y="155" class="as-jp" fill="#edebe3">い​​ <tspan class="as-meta">い • イ</tspan></text>' +
        '<rect x="296" y="174" width="150" height="32" rx="3" fill="#111a19" stroke="#f5e94e" stroke-opacity=".5"></rect><text x="308" y="195" class="as-jp" fill="#f5e94e">う​​ <tspan class="as-meta">う • ウ</tspan></text>' +
        '<rect x="454" y="174" width="146" height="32" rx="3" fill="#111a19" stroke="#edebe3" stroke-opacity=".14"></rect><text x="466" y="195" class="as-jp" fill="#edebe3">え​​ <tspan class="as-meta">え • エ</tspan></text>' +
        '<rect x="296" y="214" width="150" height="32" rx="3" fill="#111a19" stroke="#edebe3" stroke-opacity=".14"></rect><text x="308" y="235" class="as-jp" fill="#edebe3">お​​ <tspan class="as-meta">お • オ</tspan></text>' +
        '<rect x="454" y="214" width="146" height="32" rx="3" fill="#111a19" stroke="#edebe3" stroke-opacity=".14"></rect><text x="466" y="235" class="as-jp" fill="#edebe3">か​​ <tspan class="as-meta">か • カ</tspan></text>' +
      '</g>' +
      // stats ring + quiz
      '<g><circle cx="556" cy="126" r="35" fill="none" stroke="#edebe3" stroke-opacity=".12" stroke-width="6"></circle><circle cx="556" cy="126" r="35" fill="none" stroke="url(#' + u + '-ring)" stroke-width="6" stroke-linecap="round" stroke-dasharray="168 220" transform="rotate(-90 556 126)"></circle><text x="556" y="124" text-anchor="middle" class="as-num" fill="#edebe3">76%</text><text x="556" y="140" text-anchor="middle" class="as-meta">RETENTION</text></g>' +
      '<rect x="292" y="276" width="322" height="62" rx="4" fill="#101817" stroke="#edebe3" stroke-opacity=".13"></rect>' +
      '<text x="304" y="293" class="as-meta">TODAY / QUIZ TYPES</text>' +
      '<g class="as-quiz"><rect x="304" y="304" width="54" height="20" rx="2" fill="#f5e94e"></rect><text x="331" y="318" text-anchor="middle" class="as-meta" fill="#0b0e0e">假名</text>' +
      '<rect x="364" y="304" width="54" height="20" rx="2" fill="#1c2927"></rect><text x="391" y="318" text-anchor="middle" class="as-meta">听写</text>' +
      '<rect x="424" y="304" width="54" height="20" rx="2" fill="#1c2927"></rect><text x="451" y="318" text-anchor="middle" class="as-meta">填空</text>' +
      '<rect x="484" y="304" width="54" height="20" rx="2" fill="#1c2927"></rect><text x="511" y="318" text-anchor="middle" class="as-meta">选择</text>' +
      '<rect x="544" y="304" width="54" height="20" rx="2" fill="#1c2927"></rect><text x="571" y="318" text-anchor="middle" class="as-meta">排序</text></g>' +
      '<text x="22" y="340" class="as-meta">10,654 WORDS&nbsp;&nbsp;·&nbsp;&nbsp;18,215 SENTENCES&nbsp;&nbsp;·&nbsp;&nbsp;FSRS</text>' +
      '<text x="618" y="340" text-anchor="end" class="as-meta">WIN / ANDROID / PWA</text>' +
      '</svg>';
  }

  function gateway(u) {
    return '' +
      '<svg class="art-svg art-gateway" viewBox="0 0 640 360" role="img" aria-label="智慧工地网关：Modbus 采集、安全联锁、MQTT 上云示意">' +
      '<defs>' +
        '<linearGradient id="' + u + '-cpu" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b2d28"></stop><stop offset="1" stop-color="#0d1514"></stop></linearGradient>' +
        '<linearGradient id="' + u + '-wave" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8bf6ea" stop-opacity=".2"></stop><stop offset=".5" stop-color="#8bf6ea"></stop><stop offset="1" stop-color="#f5e94e"></stop></linearGradient>' +
      '</defs>' +
      '<text x="22" y="30" class="as-meta">SMART-SITE / EDGE GATEWAY</text>' +
      '<text x="618" y="30" text-anchor="end" class="as-meta"><tspan class="as-cyan">●</tspan> 6 SLAVES&nbsp;&nbsp; 46 POINTS&nbsp;&nbsp; 7 CODES</text>' +
      // connect lines
      '<g fill="none" stroke-width="1.3">' +
        '<path d="M170 94 C238 94 252 138 288 158" stroke="#8bf6ea" stroke-opacity=".55" class="flow-line"></path>' +
        '<path d="M170 150 C232 150 248 164 288 174" stroke="#8bf6ea" stroke-opacity=".55" class="flow-line"></path>' +
        '<path d="M170 218 C232 218 252 202 288 192" stroke="#8bf6ea" stroke-opacity=".55" class="flow-line"></path>' +
        '<path d="M170 276 C240 276 256 236 288 208" stroke="#8bf6ea" stroke-opacity=".55" class="flow-line"></path>' +
        '<path d="M408 166 C450 158 472 128 504 112" stroke="#f5e94e" stroke-opacity=".8" stroke-width="1.8" class="flow-line"></path>' +
        '<path d="M408 202 C446 208 476 230 504 250" stroke="#f5e94e" stroke-opacity=".8" stroke-width="1.8" class="flow-line"></path>' +
      '</g>' +
      // devices
      '<g class="gw-device">' +
        '<rect x="38" y="72" width="132" height="44" rx="3" fill="#101918" stroke="#edebe3" stroke-opacity=".2"></rect>' +
        '<path d="M52 103 h12 M58 94 v16 M52 82 l12 16 l12 -16" stroke="#f5e94e" stroke-width="1.4" fill="none"></path>' +
        '<text x="88" y="89" class="as-code">TOWER CRANE</text><text x="88" y="104" class="as-meta">WIND / 5.2 m/s</text>' +
        '<rect x="38" y="128" width="132" height="44" rx="3" fill="#101918" stroke="#edebe3" stroke-opacity=".2"></rect>' +
        '<circle cx="58" cy="150" r="9" fill="none" stroke="#8bf6ea" stroke-width="1.4"></circle><circle cx="58" cy="150" r="3" fill="#8bf6ea"></circle>' +
        '<text x="88" y="145" class="as-code">DUST / PM2.5</text><text x="88" y="160" class="as-meta">AIR / 38 µg/m³</text>' +
        '<rect x="38" y="196" width="132" height="44" rx="3" fill="#101918" stroke="#edebe3" stroke-opacity=".2"></rect>' +
        '<path d="M50 225 v-12 l5 7 l5 -10 l5 12" stroke="#8bf6ea" stroke-width="1.4" fill="none"></path>' +
        '<text x="88" y="213" class="as-code">NOISE SENSOR</text><text x="88" y="228" class="as-meta">61 dB / NORMAL</text>' +
        '<rect x="38" y="256" width="132" height="44" rx="3" fill="#101918" stroke="#edebe3" stroke-opacity=".2"></rect>' +
        '<path d="M50 274 l-6 8 l6 8 l10 0 l6 -8 l-6 -8 z" fill="none" stroke="#f5e94e" stroke-width="1.3"></path><path d="M58 277 v6" stroke="#f5e94e"></path>' +
        '<text x="88" y="273" class="as-code">POWER BOX</text><text x="88" y="288" class="as-meta">AI / 12 POINTS</text>' +
      '</g>' +
      // gateway octagon
      '<g class="gw-core">' +
        '<path d="M290 132 L344 132 L420 162 L420 222 L344 252 L290 252 Z" fill="url(#' + u + '-cpu)" stroke="#f5e94e" stroke-opacity=".8" stroke-width="1.6"></path>' +
        '<path d="M303 144 L344 144 L408 170" fill="none" stroke="#edebe3" stroke-opacity=".13"></path>' +
        '<g stroke="#f5e94e" stroke-opacity=".65" fill="none"><path d="M286 156 h-8 M286 170 h-8 M286 184 h-8 M286 198 h-8 M286 212 h-8 M286 226 h-8"></path><path d="M424 176 h8 M424 190 h8 M424 204 h8 M424 218 h8"></path></g>' +
        '<circle cx="346" cy="190" r="30" fill="#0b1211" stroke="#f5e94e" stroke-opacity=".7"></circle>' +
        '<path d="M346 170 l17 6 v12 c0 12 -8 19 -17 23 c-9 -4 -17 -11 -17 -23 v-12 z" fill="#f5e94e" fill-opacity=".14" stroke="#f5e94e" stroke-width="1.3"></path>' +
        '<path d="M337 190 l6 6 l12 -13" fill="none" stroke="#f5e94e" stroke-width="2" stroke-linecap="round"></path>' +
        '<text x="356" y="269" text-anchor="middle" class="as-code">EDGE GATEWAY</text>' +
        '<text x="356" y="283" text-anchor="middle" class="as-meta">FB_INTERLOCK / SAFE</text>' +
      '</g>' +
      // cloud / mqtt
      '<g class="gw-cloud">' +
        '<path d="M506 118 a18 18 0 0 1 34 -8 a22 22 0 0 1 39 7 a17 17 0 0 1 6 33 h-66 a17 17 0 0 1 -13 -32 z" fill="#101918" stroke="#f5e94e" stroke-width="1.5"></path>' +
        '<path d="M545 132 v-13 m0 0 l-6 6 m6 -6 l6 6" stroke="#f5e94e" stroke-width="1.4" fill="none"></path>' +
        '<text x="590" y="104" text-anchor="end" class="as-code">MQTT / CLOUD</text>' +
        '<text x="590" y="88" text-anchor="end" class="as-meta">QoS 0 · 1 / RETRY</text>' +
      '</g>' +
      // database
      '<g class="gw-db">' +
        '<ellipse cx="536" cy="232" rx="35" ry="11" fill="#13221f" stroke="#edebe3" stroke-opacity=".5"></ellipse>' +
        '<path d="M501 232 v34 c0 6 16 11 35 11 s35 -5 35 -11 v-34" fill="#101918" stroke="#edebe3" stroke-opacity=".5"></path>' +
        '<path d="M501 244 c0 6 16 11 35 11 s35 -5 35 -11 M501 255 c0 6 16 11 35 11 s35 -5 35 -11" fill="none" stroke="#edebe3" stroke-opacity=".3"></path>' +
        '<text x="536" y="295" text-anchor="middle" class="as-code">SQLITE / SPOOL</text>' +
        '<text x="536" y="309" text-anchor="middle" class="as-meta">OFFLINE → REPLAY</text>' +
      '</g>' +
      // telemetry strip
      '<rect x="38" y="318" width="566" height="26" rx="2" fill="#0c1313" stroke="#edebe3" stroke-opacity=".13"></rect>' +
      '<path d="M50 332 h14 l6 -9 l8 16 l7 -7 h20 l5 -5 l7 10 l6 -5 h22 l6 -11 l8 18 l6 -7 h28 l5 -6 l9 11 l6 -5 h22 l7 -10 l8 15 l6 -5 h26 l5 -7 l8 12 l6 -5 h28 l7 -9 l8 16 l6 -7 h30 l5 -7 l8 11 l6 -4 h30 l4 -4 h18" fill="none" stroke="url(#' + u + '-wave)" stroke-width="1.4"></path>' +
      '<circle cx="592" cy="331" r="4" fill="#f5e94e" class="led-pulse"></circle>' +
      '</svg>';
  }

  function adv(u) {
    return '' +
      '<svg class="art-svg art-adv" viewBox="0 0 640 360" role="img" aria-label="ADV Studio 原生视觉小说 IDE 界面示意">' +
      '<defs>' +
        '<linearGradient id="' + u + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3e352c"></stop><stop offset=".58" stop-color="#9b6043"></stop><stop offset="1" stop-color="#1d2522"></stop></linearGradient>' +
        '<linearGradient id="' + u + '-sil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5e94e" stop-opacity=".85"></stop><stop offset="1" stop-color="#6b4a2e" stop-opacity=".6"></stop></linearGradient>' +
        '<linearGradient id="' + u + '-sil2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8bf6ea" stop-opacity=".75"></stop><stop offset="1" stop-color="#1c4548" stop-opacity=".55"></stop></linearGradient>' +
      '</defs>' +
      '<text x="22" y="30" class="as-meta">ADV STUDIO / NATIVE WPF IDE</text>' +
      '<text x="618" y="30" text-anchor="end" class="as-meta">.NET 8&nbsp;&nbsp;·&nbsp;&nbsp;NO WEBVIEW</text>' +
      '<rect x="22" y="46" width="596" height="286" rx="5" fill="#0c1212" stroke="#edebe3" stroke-opacity=".2"></rect>' +
      '<path d="M22 76 H618 M150 76 V332" stroke="#edebe3" stroke-opacity=".12"></path>' +
      // top bar
      '<circle cx="38" cy="61" r="3" fill="#ff6c3c"></circle><circle cx="50" cy="61" r="3" fill="#f5e94e"></circle><circle cx="62" cy="61" r="3" fill="#8bf6ea"></circle>' +
      '<text x="82" y="65" class="as-meta">ADV STUDIO&nbsp;&nbsp; / &nbsp;&nbsp;PROJECT: AKARI&nbsp;&nbsp; / &nbsp;&nbsp;CH.02</text>' +
      '<rect x="510" y="54" width="94" height="16" rx="2" fill="#f5e94e" fill-opacity=".12" stroke="#f5e94e" stroke-opacity=".35"></rect><text x="557" y="65" text-anchor="middle" class="as-meta as-acid">● LIVE PREVIEW</text>' +
      // left sidebar
      '<text x="36" y="96" class="as-meta as-acid">SCENES / 07</text>' +
      '<g class="as-meta"><text x="36" y="118">01 序章 · 雨</text><text x="36" y="138">02 旧港 · 黄昏</text><text x="36" y="158">03 天台 · 对话</text><text x="36" y="178">04 选择分支</text><text x="36" y="198">05 走廊</text><text x="36" y="218">06 重逢</text><text x="36" y="238">07 终章</text></g>' +
      '<rect x="32" y="146" width="22" height="17" rx="2" fill="#f5e94e"></rect><text x="43" y="159" text-anchor="middle" class="as-meta" fill="#0b0e0e">03</text>' +
      '<path d="M36 256 H132" stroke="#edebe3" stroke-opacity=".13"></path>' +
      '<text x="36" y="274" class="as-meta">STORY MAP</text>' +
      '<circle cx="48" cy="294" r="6" fill="#f5e94e"></circle><path d="M54 294 H74" stroke="#edebe3" stroke-opacity=".4"></path><circle cx="82" cy="294" r="6" fill="none" stroke="#8bf6ea"></circle><path d="M88 294 H108" stroke="#edebe3" stroke-opacity=".4"></path><circle cx="116" cy="294" r="6" fill="none" stroke="#ff6c3c"></circle>' +
      '<path d="M82 300 v14 h34" stroke="#8bf6ea" stroke-opacity=".5" fill="none"></path>' +
      // stage preview
      '<clipPath id="' + u + '-stage"><rect x="154" y="86" width="292" height="174" rx="1"></rect></clipPath>' +
      '<g clip-path="url(#' + u + '-stage)">' +
        '<rect x="154" y="86" width="292" height="174" fill="url(#' + u + '-sky)"></rect>' +
        '<circle cx="382" cy="138" r="42" fill="#f5e94e" fill-opacity=".55"></circle><circle cx="382" cy="138" r="62" fill="none" stroke="#f5e94e" stroke-opacity=".22"></circle>' +
        '<path d="M154 222 L218 178 L256 208 L308 170 L352 204 L396 182 L446 214 V260 H154 Z" fill="#1a2421" opacity=".85"></path>' +
        '<path d="M154 236 L210 208 L262 226 L310 202 L372 224 L410 210 L446 226 V260 H154 Z" fill="#111817"></path>' +
        '<text x="364" y="112" class="as-meta" fill="#1a1512">旧港 · 18:42</text>' +
        // left character silhouette
        '<g transform="translate(194 118)"><path d="M22 105 C20 72 32 62 38 54 C28 44 38 18 58 18 C78 18 88 44 78 54 C84 62 96 72 94 105 Z" fill="url(#' + u + '-sil)" stroke="#f5e94e" stroke-opacity=".75"></path><path d="M38 54 C48 60 68 60 78 54 M58 18 V105" stroke="#0b0e10" stroke-opacity=".35" fill="none"></path><path d="M42 38 l-14 -10 l10 22 M74 38 l14 -10 l-10 22" fill="#f5e94e" fill-opacity=".65"></path></g>' +
        // right character silhouette
        '<g transform="translate(344 126)"><path d="M20 97 C18 68 30 58 36 50 C26 40 36 14 56 14 C76 14 86 40 76 50 C82 58 94 68 92 97 Z" fill="url(#' + u + '-sil2)" stroke="#8bf6ea" stroke-opacity=".75"></path><path d="M36 50 C46 56 66 56 76 50 M56 14 V97" stroke="#081012" stroke-opacity=".35" fill="none"></path><path d="M40 34 l-12 -8 l8 18 M72 34 l12 -8 l-8 18" fill="#8bf6ea" fill-opacity=".6"></path></g>' +
        // dialogue box
        '<rect x="166" y="204" width="268" height="48" rx="2" fill="#080d0d" fill-opacity=".85" stroke="#edebe3" stroke-opacity=".24"></rect>' +
        '<rect x="178" y="216" width="32" height="15" rx="2" fill="#f5e94e"></rect><text x="194" y="227" text-anchor="middle" class="as-meta" fill="#0b0e0e">灯里</text>' +
        '<text x="218" y="227" class="as-jp" fill="#edebe3" style="font-size:11px">「风停了。你听，潮声还在。」</text>' +
        '<text x="224" y="242" class="as-meta">あかり / AKARI&nbsp;&nbsp;—&nbsp;&nbsp;scene_03_rooftop</text>' +
        '<path d="M412 244 l6 -3 v6 z" fill="#f5e94e"></path>' +
      '</g>' +
      // timeline
      '<text x="154" y="278" class="as-meta">PERFORMANCE TIMELINE / 00:42</text>' +
      '<g><rect x="154" y="286" width="292" height="13" rx="2" fill="#111918" stroke="#edebe3" stroke-opacity=".1"></rect><rect x="220" y="286" width="58" height="13" rx="2" fill="#f5e94e" fill-opacity=".85"></rect><rect x="282" y="286" width="32" height="13" rx="2" fill="#8bf6ea" fill-opacity=".55"></rect><rect x="318" y="286" width="76" height="13" rx="2" fill="#ff6c3c" fill-opacity=".55"></rect></g>' +
      '<g transform="translate(0 15)"><rect x="154" y="286" width="292" height="13" rx="2" fill="#111918" stroke="#edebe3" stroke-opacity=".1"></rect><rect x="170" y="286" width="78" height="13" rx="2" fill="#8bf6ea" fill-opacity=".42"></rect><rect x="262" y="286" width="88" height="13" rx="2" fill="#f5e94e" fill-opacity=".3"></rect><rect x="360" y="286" width="70" height="13" rx="2" fill="#8bf6ea" fill-opacity=".26"></rect></g>' +
      '<path d="M308 282 V322" stroke="#f5e94e" stroke-width="1.4"></path><path d="M303 281 h10 l-5 7 z" fill="#f5e94e"></path>' +
      // right inspector
      '<path d="M446 76 V332" stroke="#edebe3" stroke-opacity=".12"></path>' +
      '<text x="462" y="96" class="as-meta as-orange">ASSET RACK</text>' +
      '<g><rect x="462" y="108" width="64" height="46" rx="2" fill="#17211f" stroke="#edebe3" stroke-opacity=".2"></rect><path d="M472 142 l14 -19 l10 12 l8 -8 l14 15 z" fill="#8bf6ea" fill-opacity=".45"></path><circle cx="480" cy="122" r="5" fill="#f5e94e"></circle><text x="494" y="167" text-anchor="middle" class="as-meta">BG / HARBOR</text></g>' +
      '<g transform="translate(72 0)"><rect x="462" y="108" width="64" height="46" rx="2" fill="#17211f" stroke="#edebe3" stroke-opacity=".2"></rect><path d="M480 142 c0 -16 8 -20 14 -22 c-4 -8 4 -16 14 -16 c10 0 18 8 14 16 c6 2 14 6 14 22 z" fill="#f5e94e" fill-opacity=".5"></path><text x="494" y="167" text-anchor="middle" class="as-meta">CH / AKARI</text></g>' +
      '<g><rect x="462" y="182" width="140" height="44" rx="2" fill="#101918" stroke="#edebe3" stroke-opacity=".14"></rect><text x="472" y="198" class="as-meta">SCRIPT / dialogue.adv</text><path d="M472 207 H560 M472 215 H588 M472 221 H536" stroke="#edebe3" stroke-opacity=".24"></path></g>' +
      '<text x="462" y="250" class="as-meta">AI WRITING</text>' +
      '<rect x="462" y="258" width="140" height="52" rx="2" fill="#111918" stroke="#f5e94e" stroke-opacity=".25" stroke-dasharray="3 4"></rect>' +
      '<text x="472" y="276" class="as-meta as-acid">SUGGEST / 3 TAKES</text><text x="472" y="292" class="as-jp" style="font-size:10px" fill="#edebe3">「把没说出口的话，交给潮声。」</text>' +
      '<rect x="462" y="316" width="88" height="11" rx="2" fill="#f5e94e"></rect><text x="506" y="325" text-anchor="middle" class="as-meta" fill="#0b0e0e">COMPILE → PLAYER.exe</text>' +
      '<text x="22" y="352" class="as-meta">WPF · C# · .NET 8 · NATIVE ADV PLAYER</text>' +
      '<text x="618" y="352" text-anchor="end" class="as-meta"><tspan class="as-orange">●</tspan> TIMELINE EDIT / LIVE DEBUG</text>' +
      '</svg>';
  }

  function archive(u) {
    return '' +
      '<svg class="art-svg art-archive" viewBox="0 0 640 360" role="img" aria-label="field archive 档案示意图">' +
      '<defs>' +
        '<pattern id="' + u + '-dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="#d6ad5c" opacity=".26"></circle></pattern>' +
        '<marker id="' + u + '-ar" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#d6ad5c"></path></marker>' +
      '</defs>' +
      '<rect x="14" y="14" width="612" height="332" fill="url(#' + u + '-dots)" opacity=".7"></rect>' +
      '<g fill="none" stroke="#d6ad5c" opacity=".55">' +
        '<circle cx="500" cy="178" r="118" stroke-width="1"></circle><circle cx="500" cy="178" r="90" stroke-width="1" stroke-dasharray="3 7"></circle><circle cx="500" cy="178" r="62" stroke-width="1.2"></circle>' +
        '<path d="M500 38V70M500 286V318M360 178H392M608 178H640" stroke-width="1.2"></path>' +
        '<path d="M410 88L432 110M590 268L568 246M590 88L568 110M410 268L432 246" stroke-width="1"></path>' +
        '<path d="M22 310H300L326 284H618" stroke-width="1"></path>' +
      '</g>' +
      '<circle cx="500" cy="178" r="76" fill="#d6ad5c" opacity=".12"></circle>' +
      '<path d="M500 112L558 150L538 230H462L442 150Z" fill="none" stroke="#d6ad5c" stroke-width="1.4"></path>' +
      '<path d="M500 137L529 158L518 206H482L471 158Z" fill="#d6ad5c"></path>' +
      '<text x="500" y="184" text-anchor="middle" font-family="Barlow Condensed, sans-serif" font-size="22" font-weight="800" fill="#0b0c0d">ARCH</text>' +
      '<text x="22" y="36" class="as-meta">FIELD ARCHIVE / PUBLIC RECORD</text>' +
      '<text x="618" y="36" text-anchor="end" class="as-meta">ARCHIV <tspan class="as-acid">●</tspan> OPEN</text>' +
      '<text x="22" y="102" class="as-big">ARCHIVE</text>' +
      '<text x="22" y="134" class="as-code">REPOSITORY RECORD / SOURCE ATTACHED</text>' +
      '<g fill="none" stroke="#3c4447">' +
        '<path d="M22 162H326M22 206H326M22 250H232" stroke-width="1" stroke-dasharray="2 5"></path>' +
        '<rect x="22" y="176" width="132" height="8" fill="#d6ad5c" stroke="none" opacity=".8"></rect>' +
        '<rect x="166" y="176" width="76" height="8" fill="#59d8d2" stroke="none" opacity=".65"></rect>' +
        '<rect x="22" y="220" width="198" height="7" fill="#b5322d" stroke="none" opacity=".8"></rect>' +
        '<rect x="234" y="220" width="48" height="7" fill="#d6ad5c" stroke="none" opacity=".7"></rect>' +
      '</g>' +
      '<text x="22" y="286" class="as-meta">CLICK OPEN / CODE + README + TESTS</text>' +
      '<text x="22" y="334" class="as-meta">20 PUBLIC REPOSITORIES <tspan class="as-acid">→</tspan> ONE GROWING ARMORY</text>' +
      '<text x="618" y="334" text-anchor="end" class="as-meta">P.L-02 / 2026</text>' +
      '</svg>';
  }

  var registry = {
    automoth: automoth,
    holomend: holomend,
    ares: ares,
    adpilot: adpilot,
    kotoba: kotoba,
    gateway: gateway,
    adv: adv,
    archive: archive
  };

  window.makeArt = function (kind) {
    var fn = registry[kind] || automoth;
    return fn('art' + (++uid));
  };
})();

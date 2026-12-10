/* The Timber Design Studio — interactive 3D hero model (WebGL2, no dependencies).
   Usage: <div class="h3d" data-hero3d data-model="assets/model/studio-model.bin"> <img class="h3d-poster" …> </div>
   Falls back to the poster image when WebGL2 or the model is unavailable. */
(function () {
  'use strict';
  var MATS = [[0.8, 0.6, 0.0, 0], [0.0, 0.8, 0.0, 0], [0.0, 0.502, 0.502, 0], [0.4, 0.4, 0.4, 0], [0.0, 0.0, 0.0, 0], [0.4, 0.4, 0.0784, 0], [0.8118, 0.2392, 0.4, 0], [0.1608, 0.3216, 0.8118, 0], [0.4, 0.0784, 0.0784, 0], [0.8314, 0.4, 0.4, 0], [0.1608, 0.2392, 0.4, 0], [0.0, 0.749, 1.0, 0], [0.4, 0.2392, 0.0784, 0], [0.651, 0.651, 0.4, 0], [0.2392, 0.8118, 0.1608, 0], [0.4, 0.0784, 0.4, 0], [0.2392, 0.2392, 0.2392, 0], [0.651, 0.4, 0.651, 0], [0.8118, 0.1608, 0.651, 0], [0.6, 0.2, 0.0, 0], [0.0, 0.2, 0.4, 0], [0.2, 0.8, 0.8, 0], [1.0, 0.0, 1.0, 0], [0.8235, 0.7059, 0.549, 0], [0.4392, 0.502, 0.5647, 0], [0.0, 0.502, 0.0, 0], [0.4667, 0.5333, 0.6, 0], [0.0, 0.0, 1.0, 0], [0.8, 0.698, 0.4, 0], [0.4, 0.6, 0.8, 0], [0.6784, 0.6784, 0.6784, 0], [1.0, 1.0, 1.0, 0], [1.0, 0.0, 0.0, 0], [0.8, 0.8, 0.8, 1]];            // sRGB colours per material, [r,g,b,textured]
  var OSB_SRC = 'data:image/jpeg;base64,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';         // OSB sheathing texture
  // stage index -> label; shown top to bottom in the order the building stacks
  var LEVELS = [
    { i: 4, label: 'Roof', short: 'Roof' },
    { i: 3, label: 'First floor', short: 'FF' },
    { i: 2, label: 'Floor', short: 'Floor' },
    { i: 1, label: 'Ground floor', short: 'GF' },
    { i: 0, label: 'Steel', short: 'Steel' }
  ];
  var LIGHT = norm([-0.229, 0.629, 0.743]);   // sun from the front-left of the default view

  // ---------------------------------------------------------------- styles
  var CSS = '' +
    '.h3d{position:relative;width:100%;aspect-ratio:1.5/1;user-select:none;-webkit-user-select:none}' +
    '@media (max-width:1000px){.h3d{aspect-ratio:1.22/1}}' +
    '.h3d .h3d-poster{position:absolute;inset:0;width:100%;height:100%;max-width:none;object-fit:contain;transition:opacity .5s ease}' +
    '.h3d-canvas{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .5s ease;touch-action:none;cursor:grab;outline:none}' +
    '.h3d-canvas:active{cursor:grabbing}' +
    '.h3d-canvas:focus-visible{outline:2px solid var(--red,#B3122B);outline-offset:2px}' +
    '.h3d.is-live .h3d-canvas{opacity:1}.h3d.is-live .h3d-poster{opacity:0;pointer-events:none}' +
    // launcher: the model file is about a megabyte, so it is fetched on
    // request rather than on every page load. The button has to be plainly
    // visible or nobody knows the model is there at all.
    '.h3d-go{position:absolute;left:50%;bottom:7%;transform:translateX(-50%);z-index:3;' +
      'display:inline-flex;align-items:center;gap:.6rem;padding:.72rem 1.2rem;' +
      'background:var(--ink,#131E27);color:var(--paper,#F9F8F4);border:1px solid var(--ink,#131E27);' +
      'font:600 .84rem/1 var(--sans,system-ui,sans-serif);letter-spacing:-.01em;' +
      'cursor:pointer;white-space:nowrap;transition:background .18s ease,transform .18s ease}' +
    '.h3d-go:hover{background:var(--ink-2,#1C2B36);transform:translateX(-50%) translateY(-1px)}' +
    '.h3d-go:focus-visible{outline:2px solid var(--red,#B3122B);outline-offset:3px}' +
    '.h3d-go[disabled]{opacity:.7;cursor:default;transform:translateX(-50%)}' +
    '.h3d-go svg{width:16px;height:16px;flex:none}' +
    '.h3d-go em{font-style:normal;font-weight:400;opacity:.62;font-size:.78rem}' +
    '@media (max-width:620px){.h3d-go{bottom:4%;padding:.62rem 1rem;font-size:.8rem}.h3d-go em{display:none}}' +
    '.h3d-hint{position:absolute;left:50%;bottom:.6rem;transform:translateX(-50%);display:flex;align-items:center;gap:.5rem;' +
      'padding:.38rem .8rem;border-radius:999px;background:rgba(249,248,244,.88);border:1px solid var(--rule,#DFDBD1);' +
      'font:600 .68rem/1 var(--sans,system-ui,sans-serif);letter-spacing:.12em;text-transform:uppercase;color:var(--ink-soft,#44525D);' +
      'pointer-events:none;opacity:0;transition:opacity .6s ease;white-space:nowrap}' +
    '.h3d.show-hint .h3d-hint{opacity:1}' +
    '.h3d-hint svg{width:18px;height:12px}' +
    '.h3d-panel{position:absolute;right:0;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:stretch;gap:.3rem;opacity:0;transition:opacity .5s ease}' +
    '.h3d.is-live .h3d-panel{opacity:1}' +
    '.h3d-lab{font:600 .62rem/1 var(--sans,system-ui,sans-serif);letter-spacing:.17em;text-transform:uppercase;color:var(--ink-faint,#9BA5AC);padding:0 .1rem .35rem;text-align:left}' +
    '.h3d-lv{display:flex;align-items:center;gap:.55rem;min-height:34px;padding:.45rem .8rem .45rem .65rem;border-radius:4px;border:1px solid var(--rule,#DFDBD1);background:rgba(249,248,244,.9);' +
      'font:600 .74rem/1 var(--sans,system-ui,sans-serif);letter-spacing:.01em;color:var(--ink-mute,#78848D);text-align:left;transition:color .2s ease,background .2s ease,border-color .2s ease}' +
    '.h3d-lv i{flex:none;width:9px;height:9px;border-radius:2px;border:1.5px solid currentColor;transition:background .2s ease,border-color .2s ease}' +
    '.h3d-lv.on{color:var(--ink,#131E27);border-color:var(--rule-2,#CBC5B8)}.h3d-lv.on i{background:var(--red,#B3122B);border-color:var(--red,#B3122B)}' +
    '.h3d-lv:hover{background:var(--paper-2,#F1EFE9);color:var(--ink,#131E27)}' +
    '.h3d-lv .s{display:none}' +
    '.h3d-tools{display:flex;gap:.3rem;margin-top:.35rem}' +
    '.h3d-tb{flex:1;height:34px;display:inline-flex;align-items:center;justify-content:center;border-radius:4px;border:1px solid var(--rule,#DFDBD1);color:var(--ink-soft,#44525D);background:rgba(249,248,244,.9);transition:background .2s ease,color .2s ease,border-color .2s ease}' +
    '.h3d-tb:hover{background:var(--paper-2,#F1EFE9);color:var(--ink,#131E27);border-color:var(--rule-2,#CBC5B8)}' +
    '.h3d-tb svg{width:16px;height:16px}' +
    '.h3d-lvs{display:flex;flex-direction:column;gap:.3rem}' +
    '@media (max-width:560px){.h3d{margin-bottom:48px}' +
      '.h3d-panel{top:auto;bottom:-48px;left:0;right:0;transform:none;flex-direction:row;align-items:center;gap:.3rem}' +
      '.h3d-lvs{flex-direction:row;flex:1;gap:.3rem;min-width:0}.h3d-lv{flex:1;justify-content:center;padding:.35rem .25rem;gap:.32rem;font-size:.68rem;min-height:38px}' +
      '.h3d-lv .l{display:none}.h3d-lv .s{display:inline}.h3d-lab{display:none}' +
      '.h3d-tools{margin-top:0;flex:none}.h3d-tb[data-act=in],.h3d-tb[data-act=out]{display:none}.h3d-tb{width:38px;height:38px;flex:none}.h3d-hint{bottom:.35rem}}' +
    '.h3d-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}';

  function injectCSS() {
    if (document.getElementById('h3d-css')) return;
    var s = document.createElement('style'); s.id = 'h3d-css'; s.textContent = CSS; document.head.appendChild(s);
  }

  // ---------------------------------------------------------------- maths
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function mul(a, b) { // column-major 4x4: a*b
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s;
    }
    return o;
  }
  function perspective(fovy, asp, n, f) {
    var t = 1 / Math.tan(fovy / 2), o = new Float32Array(16);
    o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o;
  }
  function ortho(l, r, b, t, n, f) {
    var o = new Float32Array(16);
    o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n);
    o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o;
  }
  function lookAt(e, t, up) {
    var z = norm(sub(e, t)), x = norm(cross(up, z)), y = cross(z, x), o = new Float32Array(16);
    o[0] = x[0]; o[4] = x[1]; o[8] = x[2]; o[12] = -dot(x, e);
    o[1] = y[0]; o[5] = y[1]; o[9] = y[2]; o[13] = -dot(y, e);
    o[2] = z[0]; o[6] = z[1]; o[10] = z[2]; o[14] = -dot(z, e); o[15] = 1; return o;
  }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  // ---------------------------------------------------------------- shaders
  var VS_MAIN = '#version 300 es\nprecision highp float;\n' +
    'layout(location=0) in vec3 aPos; layout(location=1) in vec4 aMeta; layout(location=2) in float aId;\n' +
    'uniform mat4 uMVP; uniform mat4 uLight; uniform vec3 uMin; uniform vec3 uSize;\n' +
    'uniform float uTime; uniform float uDur; uniform float uDrop; uniform float uStageT[5]; uniform float uStageSpan[5]; uniform float uStageOff[5];\n' +
    'out vec3 vW; out vec4 vL; flat out float vMat; flat out float vId;\n' +
    'void main(){\n' +
    ' int s = int(aMeta.y + 0.5); float ap = uStageT[s] + aMeta.z / 255.0 * uStageSpan[s];\n' +
    ' vec3 p = uMin + aPos * uSize; vMat = aMeta.x; vId = aId;\n' +
    ' if (uTime < ap) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vW = p; vL = vec4(0.0); return; }\n' +
    ' float k = clamp((uTime - ap) / uDur, 0.0, 1.0); float e = 1.0 - pow(1.0 - k, 3.0);\n' +
    ' p.z += (1.0 - e) * uDrop;\n' +
    ' float off = uStageOff[s] + aMeta.z / 255.0 * 0.35;\n' +
    ' if (uTime > off) { float r = (uTime - off) / 0.45; if (r >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vW = p; vL = vec4(0.0); return; } p.z += r * r * uDrop; }\n' +
    ' vW = p; vL = uLight * vec4(p, 1.0); gl_Position = uMVP * vec4(p, 1.0);\n' +
    '}';
  var FS_MAIN = '#version 300 es\nprecision highp float; precision highp sampler2DShadow;\n' +
    'in vec3 vW; in vec4 vL; flat in float vMat; flat in float vId;\n' +
    'uniform vec4 uMat[48]; uniform sampler2D uOsb; uniform sampler2DShadow uShadow;\n' +
    'uniform vec3 uLightDir; uniform vec3 uEye; uniform vec2 uTile; uniform float uSmapPx;\n' +
    'layout(location=0) out vec4 oCol; layout(location=1) out vec4 oNrm; layout(location=2) out vec4 oId;\n' +
    'const vec2 PD[8] = vec2[](vec2(-0.326,-0.406),vec2(-0.840,-0.074),vec2(-0.696,0.457),vec2(-0.203,0.621),vec2(0.962,-0.195),vec2(0.473,-0.480),vec2(0.519,0.767),vec2(0.185,-0.893));\n' +
    'void main(){\n' +
    ' vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));\n' +
    ' vec3 V = normalize(uEye - vW); if (dot(n, V) < 0.0) n = -n;\n' +
    ' vec4 mc = uMat[int(vMat + 0.5)]; vec3 base = mc.rgb;\n' +
    ' if (mc.a > 0.5) { vec3 an = abs(n); vec2 uv = an.z > max(an.x, an.y) ? vW.xy : (an.x > an.y ? vW.yz : vW.xz); base = texture(uOsb, uv / uTile).rgb; }\n' +
    ' vec3 lp = vL.xyz / vL.w * 0.5 + 0.5; float ndl = max(dot(n, uLightDir), 0.0); float sh = 1.0;\n' +
    ' if (lp.x > 0.0 && lp.x < 1.0 && lp.y > 0.0 && lp.y < 1.0) { float b = 0.0007 + 0.0014 * (1.0 - ndl); sh = 0.0;\n' +
    '   for (int i = 0; i < 8; i++) sh += texture(uShadow, vec3(lp.xy + PD[i] * uSmapPx * 1.6, lp.z - b)); sh /= 8.0; }\n' +
    ' float light = 0.60 + 0.06 * (n.x * 0.6 - n.y * 0.4) + 0.46 * ndl * mix(0.35, 1.0, sh);\n' +
    ' oCol = vec4(base * light, 1.0); oNrm = vec4(n * 0.5 + 0.5, 1.0);\n' +
    ' oId = vec4(mod(vId, 256.0) / 255.0, floor(vId / 256.0) / 255.0, 0.0, 1.0);\n' +
    '}';
  var VS_SHADOW = '#version 300 es\nprecision highp float;\n' +
    'layout(location=0) in vec3 aPos; layout(location=1) in vec4 aMeta;\n' +
    'uniform mat4 uLight; uniform vec3 uMin; uniform vec3 uSize; uniform float uTime; uniform float uDur; uniform float uDrop;\n' +
    'uniform float uStageT[5]; uniform float uStageSpan[5]; uniform float uStageOff[5];\n' +
    'void main(){ int s = int(aMeta.y + 0.5); float ap = uStageT[s] + aMeta.z / 255.0 * uStageSpan[s];\n' +
    ' if (uTime < ap) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }\n' +
    ' float k = clamp((uTime - ap) / uDur, 0.0, 1.0); float e = 1.0 - pow(1.0 - k, 3.0);\n' +
    ' vec3 p = uMin + aPos * uSize; p.z += (1.0 - e) * uDrop;\n' +
    ' float off = uStageOff[s] + aMeta.z / 255.0 * 0.35;\n' +
    ' if (uTime > off) { float r = (uTime - off) / 0.45; if (r >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; } p.z += r * r * uDrop; }\n' +
    ' gl_Position = uLight * vec4(p, 1.0); }';
  var FS_EMPTY = '#version 300 es\nprecision mediump float;\nout vec4 o; void main(){ o = vec4(1.0); }';
  var VS_GROUND = '#version 300 es\nprecision highp float;\nlayout(location=0) in vec3 aPos;\n' +
    'uniform mat4 uMVP; uniform mat4 uLight; out vec4 vL; out vec3 vW;\n' +
    'void main(){ vW = aPos; vL = uLight * vec4(aPos, 1.0); gl_Position = uMVP * vec4(aPos, 1.0); }';
  var FS_GROUND = '#version 300 es\nprecision highp float; precision highp sampler2DShadow;\n' +
    'in vec4 vL; in vec3 vW; uniform sampler2DShadow uShadow; uniform float uSmapPx; uniform float uStrength; uniform vec3 uShadowCol;\n' +
    'uniform vec2 uCenter; uniform float uFade;\n' +
    'layout(location=0) out vec4 oCol; layout(location=1) out vec4 oNrm; layout(location=2) out vec4 oId;\n' +
    'const vec2 PD[8] = vec2[](vec2(-0.326,-0.406),vec2(-0.840,-0.074),vec2(-0.696,0.457),vec2(-0.203,0.621),vec2(0.962,-0.195),vec2(0.473,-0.480),vec2(0.519,0.767),vec2(0.185,-0.893));\n' +
    'void main(){ vec3 lp = vL.xyz / vL.w * 0.5 + 0.5; float s = 1.0;\n' +
    ' if (lp.x > 0.0 && lp.x < 1.0 && lp.y > 0.0 && lp.y < 1.0) { s = 0.0; for (int i = 0; i < 8; i++) s += texture(uShadow, vec3(lp.xy + PD[i] * uSmapPx * 2.2, lp.z - 0.0009)); s /= 8.0; }\n' +
    ' float r = length(vW.xy - uCenter) / uFade; float a = uStrength * (1.0 - s) * (1.0 - smoothstep(0.6, 1.0, r));\n' +
    ' oCol = vec4(uShadowCol * a, a); oNrm = vec4(0.5, 0.5, 1.0, 0.0); oId = vec4(0.0); }';
  var VS_QUAD = '#version 300 es\nlayout(location=0) in vec2 aXY; out vec2 vUV; void main(){ vUV = aXY * 0.5 + 0.5; gl_Position = vec4(aXY, 0.0, 1.0); }';
  var FS_EDGE = '#version 300 es\nprecision highp float;\n' +
    'uniform sampler2D uCol; uniform sampler2D uNrm; uniform sampler2D uId; uniform highp sampler2D uDep;\n' +
    'uniform float uNear; uniform float uFar; uniform vec3 uEdgeCol; uniform ivec2 uMax; out vec4 o;\n' +
    'float border(vec2 q){ vec2 u = q / vec2(uMax); vec2 b = smoothstep(0.0, 0.07, u) * smoothstep(0.0, 0.07, 1.0 - u); return b.x * b.y; }\n' +
    'float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }\n' +
    'float idAt(ivec2 q){ vec2 t = texelFetch(uId, q, 0).rg; return floor(t.r * 255.0 + 0.5) + floor(t.g * 255.0 + 0.5) * 256.0; }\n' +
    'void main(){ ivec2 p = ivec2(gl_FragCoord.xy); vec4 c = texelFetch(uCol, p, 0); float id = idAt(p);\n' +
    ' if (id < 0.5) { o = c * border(vec2(p)); return; }\n' +
    ' vec3 n = texelFetch(uNrm, p, 0).xyz * 2.0 - 1.0; float d = lin(texelFetch(uDep, p, 0).r); float e = 0.0;\n' +
    ' ivec2 offs[8] = ivec2[](ivec2(1,0),ivec2(-1,0),ivec2(0,1),ivec2(0,-1),ivec2(1,1),ivec2(-1,-1),ivec2(1,-1),ivec2(-1,1));\n' +
    ' for (int i = 0; i < 8; i++) { ivec2 q = clamp(p + offs[i], ivec2(0), uMax); float w = i < 4 ? 1.0 : 0.6; float ib = idAt(q);\n' +
    '   if (abs(id - ib) > 0.5) { float db = lin(texelFetch(uDep, q, 0).r); if (ib < 0.5 || d <= db + 0.002 * d) e = max(e, w); }\n' +
    '   else if (dot(n, texelFetch(uNrm, q, 0).xyz * 2.0 - 1.0) < 0.82) e = max(e, 0.85 * w); }\n' +
    ' for (int i = 0; i < 4; i++) { ivec2 q = clamp(p + offs[i] * 2, ivec2(0), uMax); if (idAt(q) < 0.5) e = max(e, 0.9); }\n' +
    ' o = vec4(mix(c.rgb, uEdgeCol, e * 0.8), 1.0); }';
  var FS_BLIT = '#version 300 es\nprecision mediump float; in vec2 vUV; uniform sampler2D uSrc; out vec4 o; void main(){ o = texture(uSrc, vUV); }';

  // ---------------------------------------------------------------- model loading
  function inflate(buf) {
    if (typeof DecompressionStream === 'function') {
      var ds = new DecompressionStream('deflate');
      return new Response(new Blob([buf]).stream().pipeThrough(ds)).arrayBuffer();
    }
    return import('https://cdn.jsdelivr.net/npm/fflate@0.8.2/esm/browser.js').then(function (m) {
      return m.unzlibSync(new Uint8Array(buf)).buffer;
    });
  }
  function b64(str) {
    var bin = atob(str), n = bin.length, out = new Uint8Array(n);
    for (var i = 0; i < n; i++) out[i] = bin.charCodeAt(i);
    return out.buffer;
  }
  function parseModel(ab) {
    var dv = new DataView(ab), o = 0;
    var magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
    if (magic !== 'TDS3') throw new Error('bad model');
    o = 4; var ver = dv.getUint32(o, true), nsub = dv.getUint32(o + 4, true), nv = dv.getUint32(o + 8, true), ni = dv.getUint32(o + 12, true); o += 16;
    var f = []; for (var i = 0; i < 8; i++) { f.push(dv.getFloat32(o, true)); o += 4; }
    var table = new Uint32Array(ab.slice(o, o + nsub * 8)); o += nsub * 8;
    var pos = new Uint16Array(ab.slice(o, o + nv * 6)); o += nv * 6;
    var meta = new Uint8Array(ab.slice(o, o + nv * 4)); o += nv * 4;
    var ids = new Uint16Array(ab.slice(o, o + nv * 2)); o += nv * 2;
    var loc = new Uint16Array(ab.slice(o, o + ni * 2));
    var idx = new Uint32Array(ni), vb = 0, ib = 0;
    for (var s = 0; s < nsub; s++) {
      var vc = table[s * 2], ic = table[s * 2 + 1];
      for (var k = 0; k < ic; k++) idx[ib + k] = loc[ib + k] + vb;
      vb += vc; ib += ic;
    }
    return { ver: ver, min: [f[0], f[1], f[2]], size: [f[3], f[4], f[5]], tile: [f[6], f[7]], pos: pos, meta: meta, ids: ids, idx: idx, nidx: ni };
  }

  // ---------------------------------------------------------------- viewer
  var DEG = Math.PI / 180, EL_MIN = 2 * DEG, EL_MAX = 88 * DEG, Z_MIN = 0.28, Z_MAX = 1.7;
  function Viewer(root) {
    this.root = root;
    this.poster = root.querySelector('.h3d-poster');
    this.reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.touchy = window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches;
  }
  Viewer.prototype.fail = function (why) {
    this.failed = true;
    this.root.classList.remove('is-live');
    if (this.canvas) this.canvas.style.display = 'none';
    if (this.panel) this.panel.style.display = 'none';
    if (this.hint) this.hint.style.display = 'none';
    if (window.console) console.warn('[hero3d] showing image instead:', why);
  };
  Viewer.prototype.start = function () {
    var self = this, root = this.root;
    var canvas = document.createElement('canvas');
    canvas.className = 'h3d-canvas'; canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', root.getAttribute('data-label') || 'Interactive 3D model of a structural timber frame. Drag to orbit.');
    root.appendChild(canvas); this.canvas = canvas;
    var gl = null;
    try { gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
    if (!gl) { canvas.remove(); return this.fail('no WebGL2'); }
    this.gl = gl;
    this.buildUI();
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); self.lost = true; self.fail('context lost'); });
    var url = root.getAttribute('data-model');
    Promise.all([
      fetch(url).then(function (r) {
        if (!r.ok) throw new Error('model ' + r.status);
        return /\.json(\?|$)/.test(url) ? r.json().then(function (j) { return b64(j.data); }) : r.arrayBuffer();
      }).then(inflate).then(parseModel),
      new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = OSB_SRC; })
    ]).then(function (v) {
      try { self.init(v[0], v[1]); } catch (e) { self.fail(e && e.message || e); }
    }).catch(function (e) { self.fail(e && e.message || e); });
  };
  Viewer.prototype.buildUI = function () {
    var self = this, root = this.root;
    var hint = document.createElement('div'); hint.className = 'h3d-hint'; hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML = '<svg viewBox="0 0 24 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 6 0 1 0 0 12"/><path d="M12 14l-2.5-2.2M12 14l-2.2 2"/><path d="M16 4.5a10 6 0 0 1 0 7"/></svg>' +
      (this.touchy ? 'Drag to orbit &middot; pinch to zoom' : 'Drag to orbit &middot; right-drag to pan');
    root.appendChild(hint); this.hint = hint;
    var panel = document.createElement('div'); panel.className = 'h3d-panel';
    var h = '<div class="h3d-lab" id="h3d-lab">Levels</div><div class="h3d-lvs" role="group" aria-labelledby="h3d-lab">';
    LEVELS.forEach(function (lv) {
      h += '<button type="button" class="h3d-lv on" data-i="' + lv.i + '" aria-pressed="true" title="Show or hide: ' + lv.label + '"><i></i><span class="l">' + lv.label + '</span><span class="s">' + lv.short + '</span></button>';
    });
    var ic = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
    h += '</div><div class="h3d-tools">' +
      '<button type="button" class="h3d-tb" data-act="out" aria-label="Zoom out" title="Zoom out">' + ic('<path d="M5 12h14"/>') + '</button>' +
      '<button type="button" class="h3d-tb" data-act="in" aria-label="Zoom in" title="Zoom in">' + ic('<path d="M12 5v14M5 12h14"/>') + '</button>' +
      '<button type="button" class="h3d-tb" data-act="reset" aria-label="Reset view and show all levels" title="Reset">' + ic('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>') + '</button></div>';
    panel.innerHTML = h; root.appendChild(panel); this.panel = panel;
    this.lvBtns = Array.prototype.slice.call(panel.querySelectorAll('.h3d-lv'));
    this.lvBtns.forEach(function (b) { b.addEventListener('click', function () { self.toggle(+b.getAttribute('data-i')); }); });
    panel.querySelector('[data-act=in]').addEventListener('click', function () { self.zoomBy(0.8); self.poke(); });
    panel.querySelector('[data-act=out]').addEventListener('click', function () { self.zoomBy(1.25); self.poke(); });
    panel.querySelector('[data-act=reset]').addEventListener('click', function () { self.resetView(); });
  };

  Viewer.prototype.prog = function (vs, fs) {
    var gl = this.gl;
    function sh(t, src) { var s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i), nm = info.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, info.name); }
    return { p: p, u: u };
  };

  Viewer.prototype.init = function (m, osbImg) {
    var gl = this.gl, self = this;
    this.m = m;
    // geometry
    var vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    function attr(loc, data, n, type, normd) {
      var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, type, normd, 0, 0);
    }
    attr(0, m.pos, 3, gl.UNSIGNED_SHORT, true);
    attr(1, m.meta, 4, gl.UNSIGNED_BYTE, false);
    attr(2, m.ids, 1, gl.UNSIGNED_SHORT, false);
    var ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
    this.vao = vao;
    m.pos = m.meta = m.ids = m.idx = null;
    // ground quad + full-screen triangle
    var c = [m.min[0] + m.size[0] / 2, m.min[1] + m.size[1] / 2], R = 34, gz = m.min[2] + 0.455;
    this.center = [c[0], c[1], m.min[2] + m.size[2] * 0.42];
    this.gvao = gl.createVertexArray(); gl.bindVertexArray(this.gvao);
    var gq = new Float32Array([c[0] - R, c[1] - R, gz, c[0] + R, c[1] - R, gz, c[0] + R, c[1] + R, gz, c[0] - R, c[1] - R, gz, c[0] + R, c[1] + R, gz, c[0] - R, c[1] + R, gz]);
    var gb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, gb); gl.bufferData(gl.ARRAY_BUFFER, gq, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    this.qvao = gl.createVertexArray(); gl.bindVertexArray(this.qvao);
    var qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    // programs
    this.pMain = this.prog(VS_MAIN, FS_MAIN); this.pShadow = this.prog(VS_SHADOW, FS_EMPTY);
    this.pGround = this.prog(VS_GROUND, FS_GROUND); this.pEdge = this.prog(VS_QUAD, FS_EDGE); this.pBlit = this.prog(VS_QUAD, FS_BLIT);
    // OSB texture
    this.osb = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.osb);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, osbImg);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    // shadow map
    var maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    this.smap = Math.min(this.touchy ? 2048 : 4096, maxTex);
    this.sdepth = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.sdepth);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.smap, this.smap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    this.sfbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.sfbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.sdepth, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('shadow fbo');
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    var lc = [c[0], c[1], m.min[2] + 3];
    this.lightM = mul(ortho(-24, 24, -24, 24, 1, 140), lookAt([lc[0] + LIGHT[0] * 60, lc[1] + LIGHT[1] * 60, lc[2] + LIGHT[2] * 60], lc, [0, 0, 1]));
    // materials
    var mat = new Float32Array(48 * 4);
    MATS.forEach(function (v, i) { mat[i * 4] = v[0]; mat[i * 4 + 1] = v[1]; mat[i * 4 + 2] = v[2]; mat[i * 4 + 3] = v[3]; });
    this.matArr = mat;
    // camera
    this.az0 = 58 * Math.PI / 180; this.el0 = 19 * Math.PI / 180;
    this.az = this.az0; this.el = this.el0; this.zoom = 1; this.vAz = 0; this.vEl = 0;
    this.tgt = this.center.slice(); this.on = [true, true, true, true, true];
    this.fov = 30 * Math.PI / 180; this.near = 0.5; this.far = 220;
    this.renderScale = 2; this.frameTimes = [];
    // stages: hidden until the intro starts
    this.stageT = [1e9, 1e9, 1e9, 1e9, 1e9]; this.stageSpan = [0.9, 1.1, 0.9, 1.1, 1.3]; this.stageOff = [1e9, 1e9, 1e9, 1e9, 1e9];
    this.dur = 0.6; this.drop = 1.4;
    this.t0 = performance.now();
    this.resize();
    this.bindInput();
    if ('ResizeObserver' in window) new ResizeObserver(function () { self.resize(); self.poke(); }).observe(this.root);
    else window.addEventListener('resize', function () { self.resize(); self.poke(); });
    this.visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { self.visible = es[0].isIntersecting; if (self.visible) self.poke(); }).observe(this.root);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) self.poke(); });
    // first frame, then reveal and build
    this.draw(true);
    var err = gl.getError(); if (err) throw new Error('GL error ' + err);
    this.root.classList.add('is-live');
    if (this.reduced) { for (var i = 0; i < 5; i++) this.stageT[i] = -1e3; this.autoRotate = false; }
    else { this.intro(); this.autoRotate = true; }
    this.idleSince = performance.now();
    setTimeout(function () { if (!self.interacted) self.root.classList.add('show-hint'); }, this.reduced ? 300 : 5200);
    this.poke();
  };

  Viewer.prototype.now = function () { return (performance.now() - this.t0) / 1000; };
  Viewer.prototype.intro = function () {
    var t = this.now() + 0.25, st = [0, 0.9, 2.0, 2.8, 3.9];
    for (var i = 0; i < 5; i++) { this.stageT[i] = t + st[i]; this.stageOff[i] = 1e9; this.on[i] = true; }
    this.animUntil = t + 3.9 + this.stageSpan[4] + this.dur + 0.1;
    this.syncButtons();
  };
  Viewer.prototype.showAll = function (instant) {
    var t = this.now(), j = 0;
    for (var i = 0; i < 5; i++) {
      if (!this.on[i]) { this.stageT[i] = instant ? -1e3 : t + 0.05 + 0.35 * j; this.stageSpan[i] = 0.7; j++; }
      this.stageOff[i] = 1e9; this.on[i] = true;
    }
    this.animUntil = instant ? 0 : t + 0.05 + 0.35 * j + 0.7 + this.dur;
    this.syncButtons(); this.poke();
  };
  // switch one level on or off; the others stay as they are
  Viewer.prototype.toggle = function (i) {
    var t = this.now();
    if (this.on[i]) {
      this.on[i] = false; this.stageOff[i] = this.reduced ? t - 10 : t;
      this.animUntil = Math.max(this.animUntil || 0, t + 0.9);
    } else {
      this.on[i] = true; this.stageOff[i] = 1e9; this.stageSpan[i] = 0.7;
      this.stageT[i] = this.reduced ? -1e3 : t + 0.02;
      this.animUntil = Math.max(this.animUntil || 0, t + 0.02 + 0.7 + this.dur + 0.05);
    }
    this.syncButtons(); this.markInteracted(); this.poke();
  };
  Viewer.prototype.syncButtons = function () {
    var on = this.on;
    (this.lvBtns || []).forEach(function (b) { var i = +b.getAttribute('data-i'); b.classList.toggle('on', on[i]); b.setAttribute('aria-pressed', on[i] ? 'true' : 'false'); });
  };

  Viewer.prototype.resize = function () {
    var r = this.root.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
    this.cssW = r.width; this.cssH = r.height;
    var pr = this.panel ? this.panel.getBoundingClientRect() : null;
    // panel beside the model (desktop) takes width; panel below it (phones) takes none
    this.useFrac = !pr || pr.top >= r.bottom - 2 ? 1 : clamp(1 - (pr.width + 10) / Math.max(1, r.width), 0.55, 1);
    if (this.hint) this.hint.style.left = (this.useFrac * 50).toFixed(2) + '%';
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    // internal (supersampled) size: at least 2x CSS pixels, capped for very large screens
    var s = Math.max(dpr, this.renderScale), iw = Math.round(r.width * s), ih = Math.round(r.height * s);
    var cap = 4.5e6; if (iw * ih > cap) { var f = Math.sqrt(cap / (iw * ih)); iw = Math.round(iw * f); ih = Math.round(ih * f); }
    if (this.iw === iw && this.ih === ih) return;
    this.iw = iw; this.ih = ih; this.makeTargets();
  };
  Viewer.prototype.makeTargets = function () {
    var gl = this.gl, w = this.iw, h = this.ih;
    (this.tex || []).forEach(function (t) { gl.deleteTexture(t); });
    if (this.mfbo) { gl.deleteFramebuffer(this.mfbo); gl.deleteFramebuffer(this.efbo); }
    function tex(ifmt, fmt, type, filt) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, ifmt, w, h);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    this.tCol = tex(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST);
    this.tNrm = tex(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.NEAREST);
    this.tId = tex(gl.RG8, gl.RG, gl.UNSIGNED_BYTE, gl.NEAREST);
    this.tDep = tex(gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
    this.tEdge = tex(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
    this.tex = [this.tCol, this.tNrm, this.tId, this.tDep, this.tEdge];
    this.mfbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.mfbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tCol, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.tNrm, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT2, gl.TEXTURE_2D, this.tId, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.tDep, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('main fbo');
    this.efbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.efbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tEdge, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.shadowDirty = true;
  };

  // distance at which the whole frame stays inside the view at every angle, at the default height
  Viewer.prototype.fitDistance = function (asp) {
    var m = this.m, c = this.center, P = perspective(this.fov, asp, this.near, this.far), corners = [], best = 0;
    for (var i = 0; i < 8; i++) corners.push([m.min[0] + (i & 1 ? m.size[0] : 0), m.min[1] + (i & 2 ? m.size[1] : 0), m.min[2] + 0.45 + (i & 4 ? m.size[2] - 0.45 : 0)]);
    var el = this.el0, ce = Math.cos(el), mx = 0.97 * this.useFrac, my = 0.92;
    function fits(az, d) {
      var eye = [c[0] + d * ce * Math.cos(az), c[1] + d * ce * Math.sin(az), c[2] + d * Math.sin(el)], M = mul(P, lookAt(eye, c, [0, 0, 1]));
      for (var k = 0; k < 8; k++) {
        var q = corners[k], x = M[0] * q[0] + M[4] * q[1] + M[8] * q[2] + M[12], y = M[1] * q[0] + M[5] * q[1] + M[9] * q[2] + M[13], w = M[3] * q[0] + M[7] * q[1] + M[11] * q[2] + M[15];
        if (w <= 0 || Math.abs(x / w) > mx || Math.abs(y / w) > my) return false;
      }
      return true;
    }
    for (var a = 0; a < 36; a++) {
      var az = a / 36 * Math.PI * 2, lo = 5, hi = 250;
      for (var it = 0; it < 24; it++) { var mid = (lo + hi) / 2; if (fits(az, mid)) hi = mid; else lo = mid; }
      best = Math.max(best, hi);
    }
    return best;
  };
  Viewer.prototype.camera = function () {
    var asp = this.cssW / Math.max(1, this.cssH), key = asp.toFixed(4) + '/' + this.useFrac.toFixed(4);
    if (this.fitKey !== key) { this.fitKey = key; this.dist0 = this.fitDistance(asp); }
    var d = this.dist0 * this.zoom;
    var ce = Math.cos(this.el), c = this.tgt;
    var eye = [c[0] + d * ce * Math.cos(this.az), c[1] + d * ce * Math.sin(this.az), c[2] + d * Math.sin(this.el)];
    this.eye = eye; this.dist = d;
    var P = perspective(this.fov, asp, this.near, this.far);
    P[8] = 1 - this.useFrac;            // shift the picture left, clear of the level buttons
    return mul(P, lookAt(eye, c, [0, 0, 1]));
  };

  Viewer.prototype.setStageUniforms = function (u) {
    var gl = this.gl;
    gl.uniform1fv(u.uStageT, this.stageT); gl.uniform1fv(u.uStageSpan, this.stageSpan); gl.uniform1fv(u.uStageOff, this.stageOff);
    gl.uniform1f(u.uTime, this.now()); gl.uniform1f(u.uDur, this.dur); gl.uniform1f(u.uDrop, this.drop);
    gl.uniform3fv(u.uMin, this.m.min); gl.uniform3fv(u.uSize, this.m.size);
  };

  Viewer.prototype.draw = function (force) {
    var gl = this.gl, m = this.m, t = this.now();
    if (this.lost) return;
    var animating = t < (this.animUntil || 0);
    var mvp = this.camera();
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    // shadow map (only while members are moving)
    if (animating || this.shadowDirty || force) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.sfbo); gl.viewport(0, 0, this.smap, this.smap);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      var ps = this.pShadow; gl.useProgram(ps.p); this.setStageUniforms(ps.u);
      gl.uniformMatrix4fv(ps.u.uLight, false, this.lightM);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2.0);
      gl.bindVertexArray(this.vao); gl.drawElements(gl.TRIANGLES, m.nidx, gl.UNSIGNED_INT, 0);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      this.shadowDirty = animating;
    }
    // main pass
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.mfbo); gl.viewport(0, 0, this.iw, this.ih);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0.5, 0.5, 1, 0]); gl.clearBufferfv(gl.COLOR, 2, [0, 0, 0, 0]);
    gl.clearBufferfv(gl.DEPTH, 0, [1.0]);
    var p = this.pMain, u = p.u; gl.useProgram(p.p); this.setStageUniforms(u);
    gl.uniformMatrix4fv(u.uMVP, false, mvp); gl.uniformMatrix4fv(u.uLight, false, this.lightM);
    gl.uniform4fv(u.uMat, this.matArr); gl.uniform3fv(u.uLightDir, LIGHT); gl.uniform3fv(u.uEye, this.eye);
    gl.uniform2fv(u.uTile, m.tile); gl.uniform1f(u.uSmapPx, 1 / this.smap);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.osb); gl.uniform1i(u.uOsb, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.sdepth); gl.uniform1i(u.uShadow, 1);
    gl.bindVertexArray(this.vao); gl.drawElements(gl.TRIANGLES, m.nidx, gl.UNSIGNED_INT, 0);
    var g = this.pGround; gl.useProgram(g.p);
    gl.uniformMatrix4fv(g.u.uMVP, false, mvp); gl.uniformMatrix4fv(g.u.uLight, false, this.lightM);
    gl.uniform1i(g.u.uShadow, 1); gl.uniform1f(g.u.uSmapPx, 1 / this.smap); gl.uniform1f(g.u.uStrength, 0.22);
    gl.uniform3fv(g.u.uShadowCol, [0.30, 0.29, 0.26]); gl.uniform2fv(g.u.uCenter, [this.center[0], this.center[1]]); gl.uniform1f(g.u.uFade, 19.0);
    gl.bindVertexArray(this.gvao); gl.drawArrays(gl.TRIANGLES, 0, 6);
    // edges
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.efbo); gl.viewport(0, 0, this.iw, this.ih);
    var e = this.pEdge; gl.useProgram(e.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tCol); gl.uniform1i(e.u.uCol, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tNrm); gl.uniform1i(e.u.uNrm, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.tId); gl.uniform1i(e.u.uId, 2);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tDep); gl.uniform1i(e.u.uDep, 3);
    gl.uniform1f(e.u.uNear, this.near); gl.uniform1f(e.u.uFar, this.far); gl.uniform3fv(e.u.uEdgeCol, [0.10, 0.10, 0.105]);
    gl.uniform2i(e.u.uMax, this.iw - 1, this.ih - 1);
    gl.bindVertexArray(this.qvao); gl.drawArrays(gl.TRIANGLES, 0, 3);
    // down-sample to the canvas
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    var b = this.pBlit; gl.useProgram(b.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tEdge); gl.uniform1i(b.u.uSrc, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
    return animating;
  };

  Viewer.prototype.poke = function () {
    var self = this;
    if (this.raf || !this.m || this.lost) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(function loop(ts) {
      self.raf = 0;
      if (!self.visible || document.hidden) return;
      var dt = Math.min(0.05, (ts - self.last) / 1000); self.last = ts;
      var moving = false;
      // orbit inertia after a flick
      if (!self.dragging && (Math.abs(self.vAz) > 1e-4 || Math.abs(self.vEl) > 1e-4)) {
        var damp = Math.pow(0.04, dt);
        self.az += self.vAz * dt; self.el = clamp(self.el + self.vEl * dt, EL_MIN, EL_MAX);
        self.vAz *= damp; self.vEl *= damp; moving = true;
      }
      // tweened reset
      if (self.tween) {
        var k = ease((ts - self.tween.t0) / 750), tw = self.tween;
        self.az = tw.az + (tw.az1 - tw.az) * k; self.el = tw.el + (tw.el1 - tw.el) * k; self.zoom = tw.zm + (tw.zm1 - tw.zm) * k;
        for (var q = 0; q < 3; q++) self.tgt[q] = tw.tg[q] + (self.center[q] - tw.tg[q]) * k;
        if (k >= 1) self.tween = null; moving = true;
      }
      // gentle auto-orbit when left alone
      var idle = ts - self.idleSince > (self.interacted ? 9000 : 5000) && !self.dragging;
      if (self.autoRotate && idle && !self.tween) { self.az -= 0.075 * dt; moving = true; }
      var animating = self.draw(false);
      // adapt resolution on slow devices
      self.frameTimes.push(dt * 1000);
      if (self.frameTimes.length >= 40) {
        var avg = self.frameTimes.reduce(function (a, b) { return a + b; }, 0) / self.frameTimes.length; self.frameTimes = [];
        if (avg > 42 && self.renderScale > 1) { self.renderScale = self.renderScale > 1.5 ? 1.5 : 1; self.resize(); }
        else if (avg > 60 && self.renderScale <= 1) { self.autoRotate = false; }
      }
      if (moving || animating || self.dragging) self.poke();
    });
  };
  Viewer.prototype.markInteracted = function () {
    this.interacted = true; this.root.classList.remove('show-hint'); this.idleSince = performance.now();
  };
  Viewer.prototype.zoomBy = function (f) { this.zoom = clamp(this.zoom * f, Z_MIN, Z_MAX); this.markInteracted(); };
  Viewer.prototype.resetView = function () {
    var tau = Math.PI * 2, az = this.az, target = this.az0 + Math.round((az - this.az0) / tau) * tau;
    this.tween = { t0: performance.now(), az: az, az1: target, el: this.el, el1: this.el0, zm: this.zoom, zm1: 1, tg: this.tgt.slice() };
    this.vAz = this.vEl = 0; this.markInteracted(); this.showAll(this.reduced); this.poke();
  };
  // move the point the camera orbits around, in the screen plane, kept near the building
  Viewer.prototype.pan = function (dxPx, dyPx) {
    var s = 2 * this.dist * Math.tan(this.fov / 2) / Math.max(1, this.cssH);
    var right = [-Math.sin(this.az), Math.cos(this.az), 0];
    var fwd = [-Math.cos(this.el) * Math.cos(this.az), -Math.cos(this.el) * Math.sin(this.az), -Math.sin(this.el)];
    var up = cross(right, fwd), m = this.m, c = this.center;
    for (var k = 0; k < 3; k++) this.tgt[k] += (-dxPx * right[k] + dyPx * up[k]) * s;
    var lim = [m.size[0] * 0.6, m.size[1] * 0.6, m.size[2] * 0.6];
    for (k = 0; k < 3; k++) this.tgt[k] = clamp(this.tgt[k], c[k] - lim[k], c[k] + lim[k]);
    this.tgt[2] = Math.max(this.tgt[2], 0.3);
  };
  Viewer.prototype.bindInput = function () {
    var self = this, cv = this.canvas, pts = {}, mode = null, lastX = 0, lastY = 0, lastT = 0, pinch0 = 0, zoom0 = 1, mid0 = null;
    function count() { return Object.keys(pts).length; }
    function two() { var k = Object.keys(pts), a = pts[k[0]], b = pts[k[1]]; return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    cv.addEventListener('pointerdown', function (e) {
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      self.dragging = true; self.vAz = self.vEl = 0; self.tween = null;
      lastX = e.clientX; lastY = e.clientY; lastT = performance.now();
      if (count() === 2) { var t = two(); pinch0 = t.d; zoom0 = self.zoom; mid0 = t; mode = 'pinch'; }
      else mode = (e.button === 2 || e.button === 1 || e.shiftKey) ? 'pan' : 'orbit';
      self.markInteracted(); self.poke();
    });
    cv.addEventListener('pointermove', function (e) {
      if (!pts[e.pointerId]) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (mode === 'pinch' && count() >= 2) {
        var t = two();
        if (pinch0 > 0) self.zoom = clamp(zoom0 * pinch0 / Math.max(t.d, 1), Z_MIN, Z_MAX);
        if (mid0) { self.pan(t.x - mid0.x, t.y - mid0.y); mid0 = t; }
      } else if (count() === 1) {
        var dx = e.clientX - lastX, dy = e.clientY - lastY, now = performance.now(), w = Math.max(260, Math.min(self.cssW, 900));
        if (mode === 'pan') self.pan(dx, dy);
        else {
          var dAz = -dx / w * Math.PI * 0.95, dEl = dy / w * Math.PI * 0.75;
          self.az += dAz; self.el = clamp(self.el + dEl, EL_MIN, EL_MAX);
          var dtm = Math.max(1, now - lastT);
          self.vAz = 0.75 * self.vAz + 0.25 * (dAz / dtm * 1000); self.vEl = 0.75 * self.vEl + 0.25 * (dEl / dtm * 1000);
        }
        lastX = e.clientX; lastY = e.clientY; lastT = now;
      }
      self.idleSince = performance.now(); self.poke();
    });
    function up(e) {
      if (!pts[e.pointerId]) return;
      delete pts[e.pointerId];
      var n = count();
      if (n === 0) { self.dragging = false; mode = null; if (performance.now() - lastT > 80) self.vAz = self.vEl = 0; }
      else if (n === 1) { var k = Object.keys(pts)[0]; lastX = pts[k].x; lastY = pts[k].y; lastT = performance.now(); mode = 'orbit'; self.vAz = self.vEl = 0; pinch0 = 0; mid0 = null; }
      self.idleSince = performance.now(); self.poke();
    }
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    // plain scrolling still scrolls the page; ctrl+wheel (trackpad pinch) zooms the model
    cv.addEventListener('wheel', function (e) {
      if (!e.ctrlKey) return;
      e.preventDefault(); self.zoom = clamp(self.zoom * Math.exp(e.deltaY * 0.01), Z_MIN, Z_MAX); self.markInteracted(); self.poke();
    }, { passive: false });
    cv.addEventListener('dblclick', function () { self.resetView(); });
    cv.addEventListener('keydown', function (e) {
      var k = e.key, step = 12 * DEG, used = true;
      if (k === 'ArrowLeft') self.az += step; else if (k === 'ArrowRight') self.az -= step;
      else if (k === 'ArrowUp') self.el = clamp(self.el + step / 2, EL_MIN, EL_MAX);
      else if (k === 'ArrowDown') self.el = clamp(self.el - step / 2, EL_MIN, EL_MAX);
      else if (k === '+' || k === '=') self.zoomBy(0.85); else if (k === '-' || k === '_') self.zoomBy(1.18);
      else if (k === '0' || k === 'Home') self.resetView(); else used = false;
      if (used) { e.preventDefault(); self.markInteracted(); self.poke(); }
    });
  };

  var ROTATE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M12 3.6a8.4 8.4 0 1 1-8.03 10.9"/><path d="M3.6 7.2v4.2h4.2"/>' +
    '<path d="M12 8.4v3.6l2.6 1.6"/></svg>';

  function launch(root) {
    if (root.__h3d) return;
    var v = new Viewer(root); root.__h3d = v;
    try { v.start(); } catch (e) { v.fail(e && e.message || e); }
  }

  function addLauncher(root) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'h3d-go';
    btn.innerHTML = ROTATE_ICON + '<span>Explore the 3D model</span><em>1.1 MB</em>';
    btn.setAttribute('aria-label',
      'Load and explore the interactive 3D model. Downloads about 1.1 megabytes.');
    btn.addEventListener('click', function () {
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Loading the model\u2026';
      launch(root);
      /* the viewer fades the poster out when it is ready; either way the
         button has done its job and should not sit over the canvas */
      var done = setInterval(function () {
        if (root.classList.contains('is-live') || !root.__h3d || root.__h3d.failed) {
          clearInterval(done);
          btn.remove();
        }
      }, 250);
      setTimeout(function () { clearInterval(done); btn.remove(); }, 20000);
    });
    root.appendChild(btn);
  }

  function boot() {
    injectCSS();
    var els = document.querySelectorAll('[data-hero3d]');
    for (var i = 0; i < els.length; i++) {
      if (els[i].__h3d || els[i].__h3dBtn) continue;
      els[i].__h3dBtn = true;
      if (els[i].hasAttribute('data-hero3d-auto')) { launch(els[i]); }
      else { addLauncher(els[i]); }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

// One physically based "uber" material for the whole city. Every vertex carries what it is made of
// (roughness, metalness, kind), and the shader paints the detail: stained stucco, roof tiles, cracked
// asphalt, puddles, car paint, windows with rooms behind them, skin, cloth, water. No image files.
import * as THREE from 'three';
import { rng } from './util.js';

const N = 256;
function noise() { // tileable: R soft fbm, G fine grain, B second fbm, A pure random
  const R = rng(77), out = new Uint8Array(N * N * 4), lay = (p) => { const g = Float32Array.from({ length: p * p }, () => R()); return (x, y) => { const fx = x / N * p, fy = y / N * p, ix = fx | 0, iy = fy | 0, s = (t) => t * t * (3 - 2 * t), u = s(fx - ix), v = s(fy - iy), a = g[iy % p * p + ix % p], b = g[iy % p * p + (ix + 1) % p], c = g[(iy + 1) % p * p + ix % p], d = g[(iy + 1) % p * p + (ix + 1) % p]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }; };
  const F = (ps) => { const L = ps.map(lay), w = ps.map((_, i) => .5 ** i), t = w.reduce((a, b) => a + b); return (x, y) => L.reduce((s, f, i) => s + f(x, y) * w[i], 0) / t; }, r = F([8, 16, 32, 64]), g = F([128, 64]), b = F([4, 8, 16, 32, 64]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, c = (v) => Math.max(0, Math.min(255, ((v - .5) * 1.7 + .5) * 255)); out[i] = c(r(x, y)); out[i + 1] = c(g(x, y)); out[i + 2] = c(b(x, y)); out[i + 3] = R() * 255; }
  return out;
}
const data = noise(), tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true;
export const noiseTex = tex;
export function noiseAt(u, v, ch = 0) { const f = (x) => { x = (x * N - .5) % N; return x < 0 ? x + N : x; }, x = f(u), y = f(v), ix = x | 0, iy = y | 0, a = x - ix, b = y - iy, g = (i, j) => data[((j % N) * N + (i % N)) * 4 + ch] / 255; return (g(ix, iy) * (1 - a) + g(ix + 1, iy) * a) * (1 - b) + (g(ix, iy + 1) * (1 - a) + g(ix + 1, iy + 1) * a) * b; }

const V = (x, y, z) => ({ value: new THREE.Vector3(x, y, z) }), C = () => ({ value: new THREE.Color(1, 1, 1) });
const dummy = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); dummy.needsUpdate = true;
export const U = { uNoise: { value: tex }, uRefl: { value: dummy }, uRM: { value: new THREE.Matrix4() }, uRO: { value: 0 }, uT: { value: 0 }, uWet: { value: 0 }, uRain: { value: 0 }, uNight: { value: 0 }, uDark: { value: 0 }, uFog: { value: .004 }, uTop: C(), uHor: C(), uGnd: C(), uSunC: C(), uSunD: V(0, 1, 0), uWind: { value: 1 }, uLow: { value: 0 } };
export const noRefl = () => { const t = U.uRefl.value, o = U.uRO.value; U.uRefl.value = dummy; U.uRO.value = 0; return () => { U.uRefl.value = t; U.uRO.value = o; }; };

export const KIND = { // roughness, metalness (or a per-kind parameter), kind
  plain: [.6, 0, 0], metal: [.36, .8, 0], chrome: [.14, 1, 0], rubber: [.88, 0, 0], gloss: [.2, 0, 0], wall: [.92, 0, 1], roof: [.86, 0, 2], asphalt: [.94, 0, 3], pave: [.9, 0, 4], wood: [.74, 0, 5], grass: [.98, 0, 6], leaf: [.62, .5, 7], bark: [.95, 0, 5], paint: [.2, 0, 8], glass: [.05, 0, 9], cloth: [.92, 0, 10], skin: [.5, 0, 11], sand: [.98, 0, 12], seng: [.45, .5, 13], tower: [.8, 0, 14], lamp: [.6, 1, 15], neon: [.5, 0, 15], water: [.08, 0, 16], vglass: [.05, 0, 17], hair: [.55, 0, 18], line: [.8, 0, 19], tile: [.25, 0, 20], glass0: [.12, 0, 0], spark: [.35, 0, 15],
};

const PV = `attribute vec3 mt; varying vec3 vMt, vLP, vLN, vWP; uniform float uT, uWind;`;
const PF = `varying vec3 vMt, vLP, vLN, vWP; uniform sampler2D uNoise, uRefl; uniform mat4 uRM; uniform vec3 uTop, uHor, uGnd, uSunC, uSunD; uniform float uT, uWet, uRain, uNight, uDark, uFog, uRO, uLow;
float gR, gM, gH, gW, gAO, gC; vec3 gE;
vec4 nz(vec2 p){ return texture2D(uNoise, p); }
vec4 hs(vec2 c){ return texelFetch(uNoise, ivec2(mod(c, 256.)), 0); }
vec3 horc(vec3 d){ float a = dot(normalize(d.xz + 1e-4), normalize(uSunD.xz + 1e-4)) * .5 + .5; return mix(mix(uHor, uTop, .45) * vec3(1., .96, 1.05), uHor, mix(1., a * a, uLow)); }
vec3 skyc(vec3 d){ vec3 c = d.y > 0. ? mix(horc(d), uTop, pow(clamp(d.y, 0., 1.), .55)) : mix(uHor * .8, uGnd, clamp(-d.y * 5., 0., 1.)); float s = max(dot(d, uSunD), 0.); return c + uSunC * (pow(s, 420.) * 5. + pow(s, 24.) * .22 + pow(s, 5.) * .1); }
vec3 roomc(vec2 p, vec3 d, vec2 cell, out vec4 r, out float lit){ vec2 g = p / cell, c = floor(g), f = fract(g); r = hs(c + vec2(c.y * 7., 31.)); d = vec3(d.xy / cell, max(d.z, .02) / 2.6); vec2 t2 = (step(vec2(0.), d.xy) - f) / d.xy; float tz = 1. / d.z, t = min(min(t2.x, t2.y), tz); vec3 h = vec3(f, 0.) + d * t;
  vec3 w = mix(vec3(.62, .45, .3), vec3(.3, .42, .46), r.r); vec3 k = t == tz ? w * (.75 + .5 * step(.35, h.y) * step(h.y, .8) * step(abs(h.x - .3 - r.g * .4), .16)) : t == t2.y ? (d.y > 0. ? vec3(.75) : vec3(.28, .18, .11)) : w * .7; k *= mix(1., .38, clamp(h.z, 0., 1.)); lit = step(r.a, .56); return k; }
vec3 hazec(vec3 c){ vec3 v = vWP - cameraPosition; float d = length(v); v /= d; float f = 1. - exp(-pow(d * uFog, 1.25)); f *= mix(1., .55, clamp((vWP.y - 4.) * .016, 0., 1.)); float s = max(dot(v, uSunD), 0.); return mix(c, horc(v) * .92 + uSunC * (pow(s, 5.) * .16 + pow(s, 40.) * .2), clamp(f, 0., 1.)); }`;

const COLOR = `#include <color_fragment>
  gR = vMt.x; gM = vMt.y; gH = 0.; gW = 0.; gE = vec3(0.); gAO = 1.; gC = 0.;
  { int k = int(vMt.z + .5); vec3 p = vLP, an = abs(vLN); vec2 uv = an.y > .62 ? p.xz : (an.x > an.z ? p.zy : p.xy); float vd = length(vViewPosition), near = 1. - smoothstep(9., 34., vd); vec3 c = diffuseColor.rgb;
  if (k == 1) { gM = 0.; vec4 a = nz(uv * .083), f = nz(uv * 1.1); float st = nz(vec2(uv.x * .37, uv.y * .021 + .3)).b; c *= .8 + .36 * a.r; c *= mix(1., .7, smoothstep(.56, .86, st) * .8); float b = smoothstep(1.25 * a.b + .25, -.05, p.y); c = mix(c, c * vec3(.5, .47, .4), b * .75); c *= mix(1., .55, smoothstep(.012, .0, abs(a.b - .5)) * smoothstep(.45, .7, f.r) * near); gH = (f.g * .0018 + f.r * .006) * near; }
  else if (k == 2) { gM = 0.; vec3 n = normalize(vLN); float s = max(length(n.xz), .2), x = (an.x > an.z ? p.z : p.x) / .23, v = p.y / s / .3, row = floor(v); x += .5 * mod(row, 2.); vec4 r = hs(vec2(floor(x), row)); float aa = 1. - smoothstep(.35, 1., max(fwidth(x), fwidth(v))), fv = fract(v), sc = abs(sin(3.14159 * x)); c *= mix(1., (.66 + .6 * r.a) * mix(.42, 1., smoothstep(.0, .22, fv)) * mix(.6, 1.08, sc), aa); vec4 m = nz(p.xz * .06 + p.y * .03); c = mix(c, c * vec3(.45, .5, .38), smoothstep(.52, .8, m.r) * .7); gH = (sc * .035 - fv * .04) * aa; }
  else if (k == 3 || k == 4) { gM = 0.; vec4 a = nz(p.xz * .021), f = nz(p.xz * .9), g = nz(p.xz * .19);
    if (k == 3) { c *= .72 + .5 * a.r; c *= .72 + .56 * nz(p.xz * 2.7).g; float cr = smoothstep(.018, .0, abs(g.b - .5)) * smoothstep(.45, .62, a.b); c *= 1. - .6 * cr * near; c *= mix(1., .55, smoothstep(.66, .8, g.r) * .6); gH = (f.g * .008 - cr * .012) * near; }
    else { vec2 q = p.xz / vec2(.42, .21); float row = floor(q.y); q.x += .5 * mod(row, 2.); vec2 e = fract(q); vec4 r = hs(vec2(floor(q.x), row)); float aa = 1. - smoothstep(.3, .9, max(fwidth(q.x), fwidth(q.y))), gr = smoothstep(0., .06, e.x) * smoothstep(0., .12, e.y); c *= mix(.86, (.72 + .42 * r.a) * mix(.45, 1., gr), aa); c *= .74 + .5 * a.r; c = mix(c, c * vec3(.62, .66, .5), smoothstep(.6, .8, g.r) * .6); gH = gr * .012 * aa * near + f.g * .004 * near; }
    gW = uWet * (k == 3 ? 1. : .9); if (gW > .001) { float pu = smoothstep(.62 - uWet * .16, .7 - uWet * .1, nz(p.xz * .045).r); gW *= mix(.55, 1., pu); c *= mix(1., .42, gW); gR = mix(gR, .035, gW * mix(.75, 1., pu)); gH *= 1. - pu; } }
  else if (k == 5) { gM = 0.; float l = nz(vec2(uv.x * 1.3, uv.y * .11)).r, f = nz(uv * vec2(3.1, .5)).g; c *= .62 + .5 * l + .3 * f; gH = l * .008 * near; }
  else if (k == 6) { gM = 0.; vec4 a = nz(p.xz * .037), f = nz(p.xz * 1.7), g = nz(p.xz * .4); c *= .5 + .55 * a.r + .5 * f.g; c = mix(c, vec3(.2, .13, .07) * (.7 + .5 * f.g), smoothstep(.6, .78, a.b) * .75); gH = (f.g * .05 + g.r * .06) * near; }
  else if (k == 7) { gM = 0.; float a = nz(uv * .6).r; c *= .55 + .85 * a; gC = 1.; }
  else if (k == 8) { gC = 2.; c *= .97 + .06 * nz(uv * 4.).g; }
  else if (k == 9 || k == 17) { vec3 dir = normalize(vWP - cameraPosition); gM = 0.; gR = .05; vec4 r; float lit;
    if (k == 9) { vec3 n = normalize(vLN); vec3 q = an.x > an.z ? vec3(dir.z, dir.y, -dir.x * sign(n.x)) : vec3(dir.x, dir.y, -dir.z * sign(n.z)); vec3 rc = roomc(uv + .37, q, vec2(2.7, 2.9), r, lit); lit *= uNight * (1. - uDark); gE = rc * (.16 * (1. - uNight * .8) * (.25 + uHor)) + rc * mix(vec3(2.6, 1.55, .72), vec3(1.5, 1.8, 2.1), step(.74, r.b)) * lit; c = vec3(.012); } else c = c * .08; gC = 3.; }
  else if (k == 10) { gM = 0.; vec2 w = sin(uv * 420.); float f = nz(uv * 1.9).r; c *= .8 + .36 * f; gH = ((w.x * w.y) * .0009 + f * .012) * (1. - smoothstep(3., 9., vd)); gC = 4.; }
  else if (k == 11) { gM = 0.; float f = nz(uv * 2.3).r, g = nz(uv * 7.).g; c *= .93 + .12 * f; c = mix(c, c * vec3(1.05, .82, .76), smoothstep(.5, .8, nz(uv * .9).b) * .4); gH = g * .0016 * (1. - smoothstep(3., 8., vd)); gR = .46 + .12 * f; gC = 5.; }
  else if (k == 12) { gM = 0.; vec4 a = nz(p.xz * .03), f = nz(p.xz * 2.1), g = nz(p.xz * vec2(.24, .5)); c *= .82 + .22 * a.r + .16 * f.g; gH = (g.r * .09 + f.g * .012) * near; gW = smoothstep(88.5, 91.5, p.z + a.r * 2.) * .9; c *= mix(1., .5, gW); gR = mix(gR, .12, gW); }
  else if (k == 13) { float x = an.x > an.z ? p.z : p.x, aa = 1. - smoothstep(.2, .6, fwidth(x * 4.)); gH = sin(x * 34.) * .012 * aa; float ru = smoothstep(.5, .78, nz(uv * .21).r); c = mix(c, vec3(.28, .11, .045), ru * .75); gR = mix(gR, .9, ru); gM *= 1. - ru; }
  else if (k == 14) { gM = 0.; vec2 cell = vec2(1.7, 3.15), g = uv / cell, f = fract(g), w = fwidth(g); vec2 lo = smoothstep(vec2(.1, .2) - w, vec2(.1, .2) + w, f), hi = 1. - smoothstep(vec2(.9, .84) - w, vec2(.9, .84) + w, f); float m = an.y > .5 ? 0. : mix(lo.x * lo.y * hi.x * hi.y, .5, smoothstep(.45, 1.1, max(w.x, w.y))); vec4 r = hs(floor(g) + vec2(floor(p.x * .02) * 13., 5.)); float a = nz(uv * .05).r; c *= .8 + .35 * a; float lit = step(r.a, .5) * uNight; gE = m * lit * mix(vec3(2.1, 1.25, .6), vec3(1.2, 1.5, 1.8), step(.6, r.r)) * (.35 + r.g); c = mix(c, vec3(.02, .028, .035), m); gR = mix(.85, .06, m); gC = 3. * step(.5, m); gH = -m * .05 * near; }
  else if (k == 15) { float s = gR * 7.; gE = c * s * mix(1., uNight * (1. - uDark) + .06, gM); gR = .4; gM = 0.; }
  else if (k == 16) { gM = 0.; float sh = p.z - 90.; vec4 a = nz(p.xz * .012 + uT * .004); c = mix(vec3(.05, .42, .4), vec3(.006, .1, .16), smoothstep(0., 60., sh + a.r * 14.)); float wv = fract((sh + a.r * 7.) * .11 - uT * .12), fo = smoothstep(.82, .98, wv) * smoothstep(30., 1., sh) * smoothstep(.3, .62, nz(p.xz * .3 + uT * .02).r); fo += smoothstep(2.4, .2, sh + a.b * 3. + sin(uT * .7) * .7); c = mix(c, vec3(.85, .9, .9), clamp(fo, 0., 1.)); gR = mix(.07, .8, clamp(fo, 0., 1.)); gC = 6.; }
  else if (k == 18) { gM = 0.; float f = nz(vec2(uv.x * 6., uv.y * .5)).g; c *= .7 + .6 * f; gC = 7.; }
  else if (k == 19) { gM = 0.; float f = nz(p.xz * .8).r, g = nz(p.xz * 3.).g; c *= mix(.3, 1., smoothstep(.22, .42, f + g * .25)); gR = mix(gR, .1, uWet * .8); c *= 1. - uWet * .4; }
  else if (k == 20) { gM = 0.; vec2 g = fract(uv / .4), w = fwidth(uv / .4) + .02; float l = smoothstep(0., w.x + .02, g.x) * smoothstep(0., w.y + .02, g.y); c *= mix(.72, 1., l) * (.92 + .14 * nz(uv * .3).r); }
  else if (k == 21) { gM = 0.; gE = c * uNight * (1. - uDark) * .28; }
  else if (k == 22) { gM = 0.; float fl = step(.04, fract(sin(floor(uT * 9.) * 12.9) * 43758.)); gE = c * (.35 + uNight * 2.1) * (1. - uDark) * mix(.75, 1., fl); }
  diffuseColor.rgb = max(c, 0.); }`;
const NORMAL = `#include <normal_fragment_maps>
  { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1) * faceDirection; vec3 gd = sign(det) * (dFdx(gH) * r1 + dFdy(gH) * r2); normal = normalize(abs(det) * normal - gd);
    if (gC == 6.) { vec4 a = nz(vWP.xz * .035 + uT * vec2(.011, .017)), b = nz(vWP.xz * .11 - uT * vec2(.02, .013)); vec3 w = normalize(vec3((a.r - .5) * .55 + (b.r - .5) * .4, 1., (a.b - .5) * .55 + (b.b - .5) * .4)); normal = normalize((viewMatrix * vec4(w, 0.)).xyz); }
    if (gW > .01 && uRain > .05) { vec2 q = vWP.xz * 2.3, id = floor(q), f = fract(q) - .5; vec4 r = hs(id); float t = fract(uT * 1.6 + r.a), d = length(f + (r.rg - .5) * .5), rg = sin((d - t * .5) * 44.) * smoothstep(.09, 0., abs(d - t * .5)) * (1. - t); vec2 n2 = f / max(d, .01) * rg * .35 * uRain * step(length(vViewPosition), 22.); normal = normalize(normal + (viewMatrix * vec4(n2.x, 0., n2.y, 0.)).xyz); } }`;
const OUT = `
  { vec3 vv = normalize(cameraPosition - vWP), nw = inverseTransformDirection(normal, viewMatrix); float nv = clamp(dot(nw, vv), 0., 1.), ao = abs(nw.y) < .75 ? mix(.6, 1., smoothstep(-.15, 1.3, vWP.y)) : 1.; ao *= mix(.8, 1., smoothstep(-1., .3, nw.y)); vec3 rr = reflect(-vv, nw), f0 = mix(vec3(gC == 3. ? .08 : .04), diffuseColor.rgb, gM), fr = f0 + (max(vec3(1. - gR), f0) - f0) * pow(1. - nv, 5.), en = skyc(normalize(mix(rr, nw, gR * gR)));
    if (gC == 2.) { fr = max(fr, vec3(.06 + .7 * pow(1. - nv, 4.))); } if (gW > .02 && uRO > .01) { vec4 q = uRM * vec4(vWP, 1.); vec2 s = q.xy / q.w + nw.xz * .09; vec3 rf = texture2D(uRefl, s).rgb; rf += texture2D(uRefl, s + vec2(0., .012)).rgb + texture2D(uRefl, s - vec2(0., .012)).rgb; en = mix(en, rf / 3., uRO); fr = max(fr, vec3(gW * (.1 + .55 * pow(1. - nv, 3.)))); }
    outgoingLight = outgoingLight * mix(ao, 1., step(.001, gE.r + gE.g + gE.b)) + en * fr * ao * (1. - gR * .5);
    vec3 sl = uSunC * max(dot(-vv, uSunD), 0.);
    if (gC == 1.) outgoingLight += diffuseColor.rgb * (sl * pow(max(dot(-vv, uSunD), 0.), 3.) * .5 + uSunC * .07);
    else if (gC == 4.) outgoingLight += diffuseColor.rgb * pow(1. - nv, 3.) * (uHor + uSunC * .2) * .35;
    else if (gC == 5.) outgoingLight += diffuseColor.rgb * vec3(1.1, .34, .2) * pow(1. - nv, 2.2) * (uHor * .5 + uSunC * .35 + .06);
    else if (gC == 7.) outgoingLight += pow(1. - nv, 4.) * uHor * .25;
    outgoingLight = hazec(outgoingLight); }
#include <opaque_fragment>`;

export function uber(o = {}) {
  const { fix, ...rest } = o, m = new THREE.MeshStandardMaterial({ vertexColors: !fix, fog: false, ...rest });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${PV}`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vMt = ${fix ? `vec3(${fix.map((v) => v.toFixed(3)).join()})` : 'vec3(mt.x / 255., mt.y / 255., mt.z)'}; vLP = position; vLN = normal;
      if (abs(vMt.z - 7.) < .5) { float ph = position.x * .7 + position.z * .9; transformed += vec3(sin(uT * 1.6 + ph), sin(uT * 2.3 + ph * 1.7) * .5, cos(uT * 1.3 + ph)) * vMt.y * .07 * uWind * smoothstep(.2, 3., position.y); }
      #ifdef USE_INSTANCING
      vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;
      #else
      vWP = (modelMatrix * vec4(transformed, 1.)).xyz;
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${PF}`).replace('#include <color_fragment>', COLOR).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gR;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = gM;').replace('#include <normal_fragment_maps>', NORMAL).replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += gE;').replace('#include <opaque_fragment>', OUT);
  };
  m.customProgramCacheKey = () => 'uber' + (fix ? fix.join() : ''); return m;
}
export const cityMat = uber(), twoMat = uber({ side: THREE.DoubleSide });

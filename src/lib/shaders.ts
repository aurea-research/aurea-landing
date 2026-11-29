export const STAGE_VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export function buildStageFrag(hasDerivatives: boolean, isPhone: boolean): string {
  const header = `${
    hasDerivatives
      ? "#extension GL_OES_standard_derivatives : enable\n#define AAW(e) (fwidth(e) * 10.0)"
      : "#define AAW(e) 0.018"
  }\n${isPhone ? "#define PHONE 1\n" : ""}`;

  return `${header}
precision mediump float;
varying vec2 vUv;
uniform sampler2D uA, uB;
uniform vec2  uRes, uResA, uResB;
uniform float uPanPx;
uniform float uPanY;
uniform float uZoom;
uniform float uT;
uniform float uTime;
uniform int   uMode;
uniform float uDot, uBlk, uScale, uAsc, uHeat;
uniform int   uMode2;
uniform float uT2;
uniform sampler2D uC;
uniform sampler2D uE;
uniform float uZoomE;
uniform float uPanEY;
uniform vec3  uPlateFit;
uniform float uPanE;
uniform vec2  uResE;
uniform float uCoda;
uniform float uScrim;
uniform float uFlat;
uniform sampler2D uG;
uniform vec2  uResG;
uniform float uPanG;
uniform vec3  uPaperC;
uniform vec4  uRay1;
uniform vec4  uRay2;
uniform vec4  uPap;
uniform sampler2D uP;
uniform vec2  uResP;
uniform vec4  uPlan3;
uniform vec4  uPlan;
uniform vec4  uPlan2;
uniform vec3  uDrag;
uniform float uEnd;
uniform vec4  uEndF;
uniform vec4  uEndC;
uniform vec2  uResC;
uniform float uBurn;
uniform float uBurnX;
uniform float uPan;
uniform float uBurnY;
uniform vec2  uBurnAB;
uniform vec4  uBurnFld;
uniform vec4  uBurnChr;
uniform float uSplit;
uniform float uReelZ;
uniform float uSeam;
uniform float uSeamSoft;
uniform vec2  uDrift;
uniform float uMBlur;
uniform float uSpin;
uniform float uEdgeBl;
uniform vec2  uSeamWH;
uniform vec3  uSeamCol;
uniform vec2  uBurnE;
uniform float uPlateZ;
uniform int   uShape;
uniform vec2  uOrigin;
uniform float uGlow;
uniform float uAscii;
uniform float uAsciiSplit;
uniform float uBurst;
uniform float uFly;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453123); }
float bayer2(vec2 a){ a = floor(a); return fract(a.x/2.0 + a.y*a.y*0.75); }
float bayer4(vec2 a){ return bayer2(0.5*a)*0.25 + bayer2(a); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x),
             mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);
}
float fbm(vec2 p){ float v=0.0, a=0.5;
  for(int i=0;i<4;i++){ v += a*vnoise(p); p *= 2.03; a *= 0.5; }
  return v / 0.9375; }
#ifdef PHONE
float fbmQ(vec2 p){ float v=0.0, a=0.5;
  for(int i=0;i<2;i++){ v += a*vnoise(p); p *= 2.03; a *= 0.5; }
  return v / 0.75; }
#else
float fbmQ(vec2 p){ return fbm(p); }
#endif

void glyphRows(float i, out float r0, out float r1, out float r2, out float r3, out float r4){
  r0=0.0; r1=0.0; r2=0.0; r3=0.0; r4=0.0;
  if      (i < 0.5) { }
  else if (i < 1.5) {                     r3= 4.0;           }
  else if (i < 2.5) {           r1= 4.0;  r3= 4.0;           }
  else if (i < 3.5) {                     r2=14.0;           }
  else if (i < 4.5) {           r1= 4.0;  r2=14.0; r3= 4.0;  }
  else if (i < 5.5) {           r1=14.0;           r3=14.0;  }
  else if (i < 6.5) { r0= 4.0;  r1=21.0;  r2=14.0; r3=21.0; r4= 4.0; }
  else if (i < 7.5) { r0=19.0;  r1=11.0;  r2= 4.0; r3=26.0; r4=25.0; }
  else if (i < 8.5) { r0=10.0;  r1=31.0;  r2=10.0; r3=31.0; r4=10.0; }
  else              { r0=31.0;  r1=29.0;  r2=27.0; r3=23.0; r4=31.0; }
}
float glyph(float i, vec2 p){
  p = floor(p*vec2(5.0, -5.0) + 2.5);
  if (p.x < 0.0 || p.x > 4.0 || p.y < 0.0 || p.y > 4.0) return 0.0;
  float r0,r1,r2,r3,r4; glyphRows(i, r0,r1,r2,r3,r4);
  float r = p.y < 0.5 ? r0 : p.y < 1.5 ? r1 : p.y < 2.5 ? r2 : p.y < 3.5 ? r3 : r4;
  return mod(floor(r / exp2(p.x)), 2.0);
}

vec3 asciiPass(vec3 srcCol, vec2 fragCoord, float cellPx, float time){
  vec2 cell = floor(fragCoord / cellPx);
  vec2 local = fract(fragCoord / cellPx) - 0.5;
  float lum = dot(srcCol, vec3(0.299, 0.587, 0.114));
  float j = (hash(vec2(cell.y, floor(time * 9.0))) - 0.5) * 0.07;
  float qLum = clamp(lum * 1.18 + j, 0.0, 1.0);
  float ink = glyph(floor(qLum * 9.99), local);
  vec3 OBSIDIAN = vec3(0.047, 0.047, 0.047);
  vec3 IVORY    = vec3(0.961, 0.949, 0.918);
  vec3 AUREATE  = vec3(0.776, 0.671, 0.439);
  float isGold  = step(0.66, qLum) * step(0.35, hash(cell + floor(time * 2.0)));
  vec3 fg = mix(IVORY * (0.45 + 0.55 * qLum), AUREATE, isGold * 0.72);
  vec3 bg = mix(OBSIDIAN, srcCol * 0.18 + OBSIDIAN * 0.82, 0.5);
  return mix(bg, fg, ink);
}

vec2 coverFit(vec2 uv, vec2 tex, float panPx, float zoom){
  float ca = uRes.x/uRes.y, ia = tex.x/tex.y;
  if (ca > ia) {
    uv.y = (uv.y-0.5)*(ia/ca)/zoom+0.5;
    uv.x = (uv.x-0.5)/zoom+0.5;
    uv.x += panPx / uRes.x;
    uv.y += (uPanY / uRes.y) * (ia/ca);
  } else {
    float k = (ca/ia)/zoom;
    uv.x = (uv.x-0.5)*k+0.5;
    uv.y = (uv.y-0.5)/zoom+0.5;
    float slack = max(0.0, (1.0 - k) * 0.5);
    uv.x += clamp((panPx / uRes.x) * (ca/ia), -slack, slack);
    uv.y += uPanY / uRes.y;
  }
  return uv;
}
vec2 coverPan(vec2 uv, vec2 tex, float panPx){ return coverFit(uv, tex, panPx, uZoom); }
vec2 cover(vec2 uv, vec2 tex){ return coverFit(uv, tex, uPanPx, uZoom); }
vec2 uncover(vec2 t, vec2 tex){
  float ca = uRes.x/uRes.y, ia = tex.x/tex.y;
  if (ca > ia) {
    t.y = (t.y-0.5)*(ca/ia)*uZoom + 0.5;
    t.x = (t.x-0.5-uPanPx/uRes.x)*uZoom + 0.5;
  } else {
    t.x = (t.x-0.5-(uPanPx/uRes.x)*(ca/ia))*(ia/ca)*uZoom + 0.5;
    t.y = (t.y-0.5)*uZoom + 0.5;
  }
  return t;
}
vec3 A(vec2 uv){ return texture2D(uA, cover(uv, uResA)).rgb; }
vec3 B(vec2 uv){ return texture2D(uB, cover(uv, uResB)).rgb; }

void main(){
  vec2 uv = vUv;
  float t = uT;
  vec3 col = vec3(0.047);
  vec3 AUREATE = vec3(0.776, 0.671, 0.439);
  vec3 IVORY   = vec3(0.961, 0.949, 0.918);
  vec3 OBSIDIAN = vec3(0.047, 0.047, 0.047);

  if (uCoda < 0.999 && uBurn < 0.999) {
    if (uMode == 5) {
      vec2  ar2 = vec2(uRes.x/uRes.y, 1.0);
      vec2  org = uncover(uOrigin, uResA);
      vec2  p   = (uv - org)*ar2;
      float reach = max(
        max(length((vec2(0.0,0.0) - org)*ar2), length((vec2(1.0,0.0) - org)*ar2)),
        max(length((vec2(0.0,1.0) - org)*ar2), length((vec2(1.0,1.0) - org)*ar2)));
      float r   = length(p) / max(reach, 1e-4);

      vec2 duv = vec2(0.0);
      if (uT2 > 0.001) {
        if (uMode2 == 5) {
          vec2 bk = floor(uv * uRes / 3.0);
          float rowBand = floor(uv.y * uRes.y / 6.0);
          float stepShift = (hash(vec2(rowBand, floor(uTime * 16.0))) - 0.5) * 0.045;
          duv.x += ((hash(bk + floor(uTime * 22.0)) - 0.5) * 0.032 + stepShift) * uT2;
        }
      }

      if (r > t*1.6 + 0.26 || r < t*1.6 - 0.86) {
        float m = step(r, t*1.6 - 0.86);
        vec2 puv = uv + duv;
        if (uSplit > 0.0) {
          float side = smoothstep(-uSeamSoft, uSeamSoft, uv.x - uBurnX) * 2.0 - 1.0;
          puv.x -= side * uSplit;
        }
        vec2 zo = vec2(uBurnX, uBurnY) + uDrift;
        if (uReelZ > 1.0) {
          puv = (puv - zo) / uReelZ + zo;
        }
        if (abs(uSpin) > 0.0001) {
          float ca = cos(uSpin), sa = sin(uSpin);
          vec2  ars = vec2(uRes.x / uRes.y, 1.0);
          vec2  q  = (puv - zo) * ars;
          q = vec2(q.x * ca - q.y * sa, q.x * sa + q.y * ca);
          puv = q / ars + zo;
        }
        vec3 c;
        if (uMBlur > 0.0001) {
          float sgn = smoothstep(-uSeamSoft, uSeamSoft, uv.x - uBurnX) * 2.0 - 1.0;
          vec2  mb  = vec2(sgn * uMBlur, 0.0);
          c = vec3(0.0);
          for (int k = 0; k < 5; k++) {
            vec2 o2 = mb * ((float(k) - 2.0) * 0.25);
            c += mix(A(puv + o2), B(puv + o2), m);
          }
          c *= 0.2;
        } else {
          c = mix(A(puv), B(puv), m);
        }
        if (uEdgeBl > 0.0001) {
          vec2 rd = (uv - zo) * uEdgeBl;
          c = (c + mix(A(puv + rd), B(puv + rd), m)
                 + mix(A(puv - rd), B(puv - rd), m)) / 3.0;
        }
        col = c;
      } else {
        float ang = atan(p.y, p.x);
        float wob = (fbm(vec2(ang*1.9 + 3.0, uTime*0.20)) - 0.5)
                  + (fbm(vec2(ang*5.3, uTime*0.38)) - 0.5)*0.55;
        float W    = 0.30;
        float R    = t*(1.0 + 2.0*W) - W + wob*0.30;
        float ph   = r - R;
        float pass = smoothstep(W, -W, ph);
        float band = clamp(1.0 - abs(ph)/W, 0.0, 1.0);
        band = band*band*(3.0 - 2.0*band)*uHeat;

        float rings = 0.5 + 0.5*sin(r*46.0 - uTime*1.1);
        float fld = fbm(uv*3.4 + vec2(uTime*0.06, uTime*0.31))*0.72 + rings*0.28;
        float brk = smoothstep(0.62 - band*0.26, 0.80 - band*0.18, fld) * band;

        vec2  dir = (p / max(length(p), 1e-4)) / ar2;
        float rr  = hash(vec2(floor(r*90.0), floor(uTime*15.0))) - 0.5;
        rr = floor(rr*7.0)/7.0;
        float rowj = hash(vec2(floor(uv.y*uRes.y/7.0), floor(uTime*13.0))) - 0.5;
        vec2  tuv = uv + dir*(rr*0.17*brk) + vec2(rowj*0.09*brk, 0.0);

        float fine = step(0.24, hash(floor(uv*15.0) + floor(uTime*5.0)));
        float cs   = mix(uBlk, uBlk*0.28, fine);
        vec2  blk  = floor(tuv*uRes/cs);
        vec2  suv  = (blk + 0.5)*cs/uRes;
        vec2  puv  = mix(tuv, suv, brk);

        float h = hash(blk);
        float m = smoothstep(h*0.55, h*0.55 + 0.45, pass);
        puv += duv;
        if (uSplit > 0.0) {
          float side = smoothstep(-uSeamSoft, uSeamSoft, uv.x - uBurnX) * 2.0 - 1.0;
          puv.x -= side * uSplit;
        }
        vec2 zo = vec2(uBurnX, uBurnY) + uDrift;
        if (uReelZ > 1.0) {
          puv = (puv - zo) / uReelZ + zo;
        }
        if (abs(uSpin) > 0.0001) {
          float ca = cos(uSpin), sa = sin(uSpin);
          vec2  ar = vec2(uRes.x / uRes.y, 1.0);
          vec2  q  = (puv - zo) * ar;
          q = vec2(q.x * ca - q.y * sa, q.x * sa + q.y * ca);
          puv = q / ar + zo;
        }
        vec3 c;
        if (uMBlur > 0.0001) {
          float sgn = smoothstep(-uSeamSoft, uSeamSoft, uv.x - uBurnX) * 2.0 - 1.0;
          vec2  mb  = vec2(sgn * uMBlur, 0.0);
          c = vec3(0.0);
          for (int k = 0; k < 5; k++) {
            vec2 o2 = mb * ((float(k) - 2.0) * 0.25);
            c += mix(A(puv + o2), B(puv + o2), m);
          }
          c *= 0.2;
        } else {
          c = mix(A(puv), B(puv), m);
        }
        if (uEdgeBl > 0.0001) {
          vec2 rd = (uv - zo) * uEdgeBl;
          c = (c + mix(A(puv + rd), B(puv + rd), m)
                 + mix(A(puv - rd), B(puv - rd), m)) / 3.0;
        }

        float o = 9.0*brk/uRes.x;
        c.r = mix(A(puv + dir*o), B(puv + dir*o), m).r;
        c.b = mix(A(puv - dir*o), B(puv - dir*o), m).b;

        vec2  dp   = floor(gl_FragCoord.xy / 4.0);
        vec2  dc   = (dp + 0.5) * 4.0 / uRes;
        float dmask = step(bayer4(dp), clamp(dot(mix(A(dc), B(dc), smoothstep(hash(dp)*0.5, hash(dp)*0.5+0.5, pass)), vec3(0.299, 0.587, 0.114)) * 1.35, 0.0, 1.0));
        vec2  dloc = fract(gl_FragCoord.xy / 4.0) - 0.5;
        float ddot = 1.0 - smoothstep(0.22, 0.36, length(dloc));
        vec3  dotMatrix = mix(OBSIDIAN, mix(IVORY, AUREATE, step(0.84, hash(dp + floor(uTime * 4.0)))), dmask * ddot);

        vec2  gp   = floor(uv*uRes/uAsc);
        vec2  gc   = (gp + 0.5)*uAsc/uRes;
        float gm   = smoothstep(hash(gp)*0.55, hash(gp)*0.55 + 0.45, pass);
        vec3  gcol = mix(A(gc), B(gc), gm);
        float lum  = dot(gcol, vec3(0.299, 0.587, 0.114));
        lum = clamp(lum + (hash(gp + floor(uTime*10.0)) - 0.5)*0.10, 0.0, 1.0);
        float ink  = glyph(floor(lum*9.99), fract(uv*uRes/uAsc) - 0.5);
        vec3 ascii = mix(dotMatrix, mix(IVORY * 0.92, AUREATE, step(0.85, hash(gp))), ink * 0.55);

        col = mix(c, ascii, smoothstep(0.45, 0.92, brk));

        vec3 flare = AUREATE * (band*band) * (uGlow * 0.42);
        col = 1.0 - (1.0 - col)*(1.0 - flare);
      }

      if (uMode2 == 5 && uT2 > 0.001) {
        vec2 cell = floor(gl_FragCoord.xy / uDot);
        float dd  = length(fract(gl_FragCoord.xy / uDot) - 0.5);
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        float bth = bayer4(cell);
        float on  = step(bth, lum * 1.15) * (1.0 - smoothstep(0.24, 0.42, dd));
        vec3  matrixCol = mix(OBSIDIAN, mix(IVORY, AUREATE, step(0.92, hash(cell))), on);
        col = mix(col, matrixCol, uT2 * 0.28);
      }
    }

    if (uSeam > 0.001) {
      float sx = (uv.x - uBurnX) * (uRes.x / uRes.y) / max(uSeamWH.x, 1e-3);
      float sy = (uv.y - uBurnY) / max(uSeamWH.y, 1e-3);
      float m  = exp(-(sx * sx)) * exp(-(sy * sy));
      m *= 0.55 + 0.85 * fbm(uv * 4.2 + vec2(0.0, uTime * 0.04));
      m *= 0.70 + 0.60 * fbm(uv * 11.0 - vec2(uTime * 0.03, 0.0));
      col = mix(col, uSeamCol, clamp(m, 0.0, 1.0) * uSeam);
    }

    // Mini-explosion shader at hands-cords -> fingers-touching transition
    if (uBurst > 0.001 && uBurst < 0.999) {
      vec2 bc = vec2(0.5, 0.49);
      vec2 aspB = vec2(uRes.x / uRes.y, 1.0);
      vec2 bd = (vUv - bc) * aspB;
      float br = length(bd);
      vec2 bdir = bd / max(br, 1e-4);
      float env = sin(3.14159265 * clamp(uBurst, 0.0, 1.0));
      float waveR = uBurst * 0.78;
      float ringDist = abs(br - waveR);
      float ring = exp(-(ringDist * ringDist) / 0.0042) * env;

      vec2 ruv = vUv - bdir * ring * 0.028;
      vec3 refractCol = vec3(
        B(ruv - bdir * ring * 0.012).r,
        B(ruv).g,
        B(ruv + bdir * ring * 0.012).b
      );
      col = mix(col, refractCol, clamp(ring * 1.35, 0.0, 1.0));

      vec2 pcell = floor(gl_FragCoord.xy / 4.0);
      float angB = atan(bd.y, bd.x);
      float sparkSeed = hash(pcell + floor(uTime * 18.0));
      float angNoise = vnoise(vec2(angB * 5.0, br * 14.0 - uBurst * 6.0));
      float sparkBand = exp(-(ringDist * ringDist) / 0.014) + step(br, waveR + 0.12) * exp(-br * 3.2) * 0.55;
      float spark = step(0.74, sparkSeed * 0.65 + angNoise * 0.55) * clamp(sparkBand, 0.0, 1.0) * env;

      float core = exp(-br * 6.5) * env * env * 0.85;
      float rays = pow(0.5 + 0.5 * sin(angB * 10.0 + uBurst * 3.0), 3.0) * exp(-br * 3.8) * env * 0.35;
      vec3 flare = AUREATE * (ring * 0.95 + spark * 0.9 + rays) + IVORY * (core + spark * 0.35);
      col = 1.0 - (1.0 - col) * (1.0 - clamp(flare, 0.0, 0.95));
    }
  }

  // THE BURN -> vertical plate (no horizontal mirror flip)
  if (uBurn > 0.0001 && uCoda < 0.999) {
    float asp = uRes.x / uRes.y;
    float plateH = (uResC.y * uRes.x) / (uResC.x * uRes.y);
    vec2 fv  = vUv;
    vec2 z   = (fv - 0.5) / uPlateZ + 0.5;
    vec2 zf = (z - 0.5) / uPlateFit.z + 0.5;
    vec2 sUv = vec2(zf.x + uPlateFit.x / uRes.x,
                    zf.y / plateH + uPan + uPlateFit.y / uRes.y);
    vec3 nxt = texture2D(uC, clamp(sUv, 0.0, 1.0)).rgb;

    if (uBurn >= 0.999) { col = nxt; } else {
      vec2 pix = floor(gl_FragCoord.xy / 2.0);
      vec2 quv = (pix * 2.0 + 1.0) / uRes;
      vec2  nuv  = vec2(quv.x * asp, quv.y) + vec2(0.0, uTime * 0.02);
      float big  = fbm(nuv * 0.9 - uTime * 0.0087) * 2.0 - 1.0;
      float fine = (vnoise(vec2(quv.x * asp, quv.y) * 90.0) - 0.5)
                 * mix(0.3, 0.6, 0.5 + 0.5 * sin(uTime - quv.x * 10.0));
      float ord = bayer4(pix) - 0.5;
      float rnd = hash(pix + 37.0) - 0.5;

      vec2  d  = vec2((quv.x - uBurnX) * uBurnAB.x, (quv.y - uBurnY) * uBurnAB.y);
      vec2  ad = abs(d);
      float th;
      if      (uShape == 1) th = max(ad.x, ad.y);
      else if (uShape == 2) th = ad.x + ad.y;
      else if (uShape == 3) th = pow(pow(ad.x, 4.0) + pow(ad.y, 4.0), 0.25);
      else                  th = length(d);
      th = th + big * uBurnFld.x + fine * uBurnFld.y
              + ord * uBurnFld.z + rnd * uBurnFld.w;

      float edge  = mix(uBurnE.x, uBurnE.y, uBurn) - th;
      float aa    = AAW(edge);
      float blend = smoothstep(-aa, aa, edge);

      float charT   = clamp(-edge / uBurnChr.y, 0.0, 1.0);
      float mottle  = clamp(0.5 + fine * 2.2 + big * 0.35, 0.0, 1.0);
      float cov     = smoothstep(0.0, 1.0, charT) * mix(0.55, 1.15, mottle);
      float stipple = step(0.5 + ord * 1.6 + rnd * 0.9, cov * 1.25);
      float charAmt = mix(cov, stipple, 0.72) * step(edge, 0.0) * uBurnChr.x;

      vec3 tint   = mix(vec3(0.52, 0.45, 0.32), vec3(0.05, 0.05, 0.05),
                        charT * mix(0.65, 1.0, mottle));
      vec3 scorch = col * tint + col * (mottle - 0.5) * 0.20 * charT;
      col = mix(col, scorch, clamp(charAmt, 0.0, 1.0));
      col = mix(col, nxt, blend);

      float glow = smoothstep(0.0, uBurnChr.z, abs(edge));
      vec3  hot  = col * 1.12 + AUREATE * (1.0 - glow) * 0.28;
      col = mix(col, hot, 1.0 - glow);
    }
  }

  float eEdge = -1.0, eAa = 0.0, eBig = 0.0, eFine = 0.0,
        eOrd = 0.0, eRnd = 0.0;
  bool eLive = uEnd > 0.0001 && uEnd < 0.999;
  if (eLive) {
    float asp = uRes.x / uRes.y;
    vec2  pix = floor(gl_FragCoord.xy / 2.0);
    vec2  quv = (pix * 2.0 + 1.0) / uRes;
    vec2  nuv = vec2(quv.x * asp, quv.y);
    eBig  = fbmQ(nuv * 0.9 + vec2(0.0, uTime * 0.02)) - 0.5;
    eFine = (hash(floor(quv * uRes / 3.0)) - 0.5)
          * mix(0.30, 0.60, 0.5 + 0.5 * sin(uTime - quv.x * 10.0));
    eOrd  = bayer4(gl_FragCoord.xy) - 0.5;
    eRnd  = hash(pix + 37.0) - 0.5;
    float th = mix(quv.y, quv.x, smoothstep(0.6, -0.4, abs(quv.x - 0.45)) * 0.5);
    th = (th * 2.0 - 1.0) / 1.2 + eBig * uEndF.x + eFine * uEndF.y;
    th = th * 0.5 + 0.5 + eOrd * uEndF.z + eRnd * uEndF.w;
    eEdge = mix(-0.35, 1.35, uEnd) - th;
    eAa = AAW(eEdge);
  }
  bool eDone = eLive && eEdge >= max(eAa, uEndC.w);

  // CODA & PLAN (Bayer stepped transition + spotless marble paper)
  if (uCoda > 0.0001 && uEnd < 0.999 && !eDone) {
    if (uFlat < 0.999) {
      vec2 cu = coverFit(vUv, uResE, uPanE, uZoomE);
      cu.y += uPanEY / uRes.y;
      vec3 codaCol = texture2D(uE, cu).rgb;
      float bth = bayer4(floor(gl_FragCoord.xy / 3.0));
      float codaMask = smoothstep(bth * 0.85, bth * 0.85 + 0.15, uCoda);
      col = mix(col, codaCol, codaMask);
    }
    if (uFlat > 0.001) {
      vec2  pw = vec2(vUv.x * (uRes.x / uRes.y), vUv.y);
      float pulp  = fbmQ(pw * 1.7) - 0.5;
      float fibA  = fbmQ(vec2(pw.x * 24.0, pw.y * 2.1)) - 0.5;
      float fibB  = fbmQ(vec2(pw.x * 2.8,  pw.y * 38.0)) - 0.5;
      float tooth = hash(floor(gl_FragCoord.xy)) - 0.5;

      vec3 paper = uPaperC;
      paper *= 1.0 + pulp * uPap.x
                   + fibA * uPap.y + fibB * uPap.y * 0.55
                   + tooth * uPap.z;
      paper.b *= 1.0 - pulp * uPap.x * 1.2;
      paper.r *= 1.0 + pulp * uPap.x * 0.22;
      col = mix(col, paper, uFlat);

      if (uPlan2.x > 0.001) {
        float z = uPlan.x;
        vec2  cN = mix(vec2(0.5, 0.5), vec2(uPlan.y, uPlan.z), z);
        float sN = mix(1.0, uPlan.w, z);
        vec2  hN = vec2(sN * 0.5, sN * 0.5 * mix(1.0, uRes.x / uRes.y, z));
        vec2  pu = (vUv - cN) / (hN * 2.0) + 0.5;

        float open = 1.0;
        if (uPlan2.x < 0.999) {
          vec2  rr  = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
          float rad = length(rr) / 1.30;
          float n   = fbm(vUv * 3.4 + 7.0) * 0.60
                    + fbm(vUv * 9.5 - 3.0) * 0.34;
          float f   = uPlan2.x * 1.62 - rad - (n - 0.47) * 0.62 + 0.12;
          open = smoothstep(-0.055, 0.065, f);
        }
        if (open > 0.001 && pu.x > -0.12 && pu.x < 1.12 && pu.y > -0.12 && pu.y < 1.12) {
          float ra = (hN.x * uRes.x) / (hN.y * uRes.y);
          float ia = uResP.x / uResP.y;
          vec2  su = pu;
          if (ra > ia) su.y = (su.y - 0.5) * (ia / ra) + 0.5;
          else         su.x = (su.x - 0.5) * (ra / ia) + 0.5;
          su = (su - 0.5 - vec2(uPlan3.y, uPlan3.z)) / max(uPlan3.x, 0.05) + 0.5;
          vec3 pl = texture2D(uP, clamp(su, 0.0, 1.0)).rgb;

          vec2  ee = min(pu, 1.0 - pu);
          float e0 = min(ee.x, ee.y * (uRes.y / uRes.x) * (hN.y / hN.x));
          vec2  bn = vec2(pu.x * 3.0, pu.y * 4.0);
          float bite = (fbmQ(bn * 2.2 + 4.0) - 0.5) * 0.085
                     + (fbmQ(bn * 7.5 - 2.0) - 0.5) * 0.035;
          float mask = smoothstep(0.0, 0.075, e0 + bite);
          mask *= mask;
          col = mix(col, pl, uFlat * mask * open);
        }
      }
    }
    if (uFlat > 0.001) {
      float T = uTime * uRay1.x;
      vec2  jig = vec2(sin(T * 1.63) * 0.013 + sin(T * 0.91 + 1.1) * 0.021,
                       cos(T * 1.27 + 0.4) * 0.015 + sin(T * 0.58) * 0.019) * uRay1.z;
      vec2  q = vUv * vec2(uRes.x / uRes.y, 1.0) * uRay1.w
              + vec2(T * 0.026, T * 0.015) * uRay1.y + jig;
      float dap = sin(q.x * 3.1 + sin(q.y * 2.3 + T * 0.31) * 1.8)
                + sin(q.y * 2.7 + sin(q.x * 1.9 - T * 0.24) * 1.4);
      float lo = 0.25 + 0.13 * sin(T * 0.53) * uRay2.y;
      float hi = 1.85 + 0.20 * sin(T * 0.37 + 2.0) * uRay2.y;
      dap = smoothstep(lo, hi, dap);
      float rake = (vUv.x * 0.62 + vUv.y * 0.38) - 0.5;
      vec3  lit = col * (1.0 + rake * uRay2.z - dap * uRay2.x);
      float cyc = 1.0 + uRay2.w * (0.022 * sin(T * 0.42) + 0.012 * sin(T * 0.19 + 2.1));
      lit = (lit - 0.62) * cyc + 0.62;
      col = mix(col, lit, uFlat);
    }
  }

  // THE CLOSE -> dark canopy (tree)
  if (uEnd > 0.0001) {
    if (uEnd >= 0.999) {
      col = texture2D(uG, coverPan(vUv, uResG, uPanPx + uPanG)).rgb;
    } else if (eDone) {
      float lag = exp(-abs(eEdge) / max(uDrag.y, 0.001));
      vec2  tuv = coverPan(vUv, uResG, uPanPx + uPanG);
      tuv.y -= lag * uDrag.x;
      tuv.x += lag * uDrag.x * 0.18;
      col = texture2D(uG, tuv).rgb;
    } else {
      float big = eBig, fine = eFine, ord = eOrd, rnd = eRnd;
      float edge  = eEdge;
      float aa    = eAa;
      float blend = smoothstep(-aa, aa, edge);

      float ease    = smoothstep(0.0, 0.07, uEnd);
      float charT   = clamp(-edge / uEndC.x, 0.0, 1.0)
                    * clamp(1.0 + edge / (uEndC.x * uEndC.y), 0.0, 1.0);
      float mottle  = clamp(0.5 + fine * 2.2 + big * 0.35, 0.0, 1.0);
      float covr    = smoothstep(0.0, 1.0, charT) * mix(0.55, 1.15, mottle);
      float stipple = step(0.5 + ord * 1.6 + rnd * 0.9, covr * 1.25);
      float charAmt = mix(covr, stipple, 0.72)
                    * step(edge, 0.0) * step(0.0005, charT) * uEndC.z * ease;
      vec3  tint    = mix(vec3(0.52, 0.45, 0.32), vec3(0.05, 0.05, 0.05),
                          charT * mix(0.65, 1.0, mottle));
      col = mix(col, col * tint + col * (mottle - 0.5) * 0.24 * charT,
                clamp(charAmt, 0.0, 1.0));

      float lag = exp(-abs(edge) / max(uDrag.y, 0.001));
      vec2  tuv = coverPan(vUv, uResG, uPanPx + uPanG);
      tuv.y -= lag * uDrag.x;
      tuv.x += lag * uDrag.x * 0.18;
      vec3  nxtG = texture2D(uG, tuv).rgb;
      col = mix(col, col * (1.0 - lag * uDrag.z * 0.45), step(edge, 0.0));
      col = mix(col, nxtG, blend);

      float glow = smoothstep(0.0, uEndC.w, abs(edge));
      col = mix(col, col * 1.12 + AUREATE * (1.0 - glow) * 0.35,
                (1.0 - glow) * ease);
    }
  }

  // Smooth nocturnal veil GPU transition from dark canopy (tree) -> constellation sky (flysky)
  if (uFly > 0.0001) {
    vec3 flyCol = texture2D(uP, coverFit(vUv, uResP, 0.0, 1.0)).rgb;
    if (uFly >= 0.999) {
      col = flyCol;
    } else {
      float asp = uRes.x / uRes.y;
      float rad = length((vUv - vec2(0.5, 0.52)) * vec2(asp, 1.0)) * 0.82;
      float field = mix(1.0 - vUv.y, rad, 0.55) + (fbmQ(vUv * 4.5 + vec2(0.0, uTime * 0.08)) - 0.5) * 0.24;
      float bth = (bayer4(floor(gl_FragCoord.xy / 3.0)) - 0.5) * 0.14;
      float edge = uFly * 1.45 - 0.20 - (field + bth);
      float mask = smoothstep(-0.08, 0.10, edge);
      float band = exp(-(edge * edge) / 0.012) * sin(3.14159265 * clamp(uFly, 0.0, 1.0));
      col = mix(col, flyCol, mask);
      if (band > 0.005) {
        vec3 ascEdge = asciiPass(col, gl_FragCoord.xy, 7.0, uTime);
        col = mix(col, ascEdge, band * 0.55) + AUREATE * band * 0.32;
      }
    }
  }

  // Dedicated GPU ASCII shader pass (full-frame transitions or stepped Digital Classicism split)
  if (uAscii > 0.001) {
    vec3 asc = asciiPass(col, gl_FragCoord.xy, 8.0, uTime);
    if (uAsciiSplit > 0.5) {
      float stepX = 0.52 + floor((vUv.y - 0.5) * 9.0) * 0.035;
      float splitMask = smoothstep(stepX - 0.012, stepX + 0.012, vUv.x);
      col = mix(col, asc, clamp(uAscii, 0.0, 1.0) * splitMask);
    } else {
      col = mix(col, asc, clamp(uAscii, 0.0, 1.0));
    }
  }

  col *= mix(vec3(1.0), vec3(0.68, 0.66, 0.63), uScrim);
  gl_FragColor = vec4(col, 1.0);
}
`;
}

export const FOOTER_VERT = `
attribute vec2 a;
varying vec2 vUv;
void main() {
  vUv = a * 0.5 + 0.5;
  gl_Position = vec4(a, 0.0, 1.0);
}
`;

export const FOOTER_FRAG = `
precision highp float;
uniform sampler2D t1, t2;
uniform float progress, grade, scaleB, mode, radius, width, intensity, time;
uniform vec2 res, img;
varying vec2 vUv;

vec2 cover(vec2 uv){
  float ca = res.x/res.y, ia = img.x/img.y;
  if (ca > ia) uv.y = (uv.y-0.5)*(ia/ca)+0.5;
  else         uv.x = (uv.x-0.5)*(ca/ia)+0.5;
  return uv;
}
vec3 lift(vec3 c){
  float l = dot(c, vec3(0.2126,0.7152,0.0722));
  return clamp(vec3(l) + (c-vec3(l))*grade, 0.0, 1.0);
}
float hash(vec2 p){ return fract(1e4*sin(17.*p.x + p.y*0.1)*(0.1+abs(sin(p.y*13.+p.x)))); }
float hnoise(vec2 x){
  vec2 i = floor(x), f = fract(x);
  float a=hash(i), b=hash(i+vec2(1,0)), c=hash(i+vec2(0,1)), d=hash(i+vec2(1,1));
  vec2 u = f*f*(3.-2.*f);
  return mix(a,b,u.x) + (c-a)*u.y*(1.-u.x) + (d-b)*u.x*u.y;
}
void main(){
  vec2 p  = cover(vUv);
  vec2 pB = (p-0.5)/scaleB + 0.5;
  vec3 A, B, outCol;
  if (mode < 0.5) {
    vec2 asp = vec2(res.y/res.x, 1.0);
    float n = hnoise(p*res/220.0 + time*0.06);
    float pr = progress*0.66 + n*0.04;
    float circ = 1.0 - smoothstep(-width, 0.0,
                   radius*distance(vec2(0.5,0.47)*asp, p*asp) - pr*(1.+width));
    float k = clamp(circ, 0.0, 1.0);
    A =      texture2D(t1, (p -0.5)*(1.0-k)+0.5).rgb;
    B = lift(texture2D(t2, (pB-0.5)*k     +0.5).rgb);
    outCol = mix(A, B, k);
  } else if (mode < 1.5) {
    float hn = hnoise(p*res/intensity);
    vec2 d = vec2(0.0, normalize(vec2(0.5,0.5) - p).y);
    A =      texture2D(t1, p  + d*progress      /5.0*(1.0+hn/2.0)).rgb;
    B = lift(texture2D(t2, pB - d*(1.0-progress)/5.0*(1.0+hn/2.0)).rgb);
    outCol = mix(A, B, progress);
  } else if (mode < 2.5) {
    float x = smoothstep(0.0, 1.0, progress*2.0 + p.y - 1.0);
    A =      texture2D(t1, (p -0.5)*(1.-x)+0.5).rgb;
    B = lift(texture2D(t2, (pB-0.5)*x     +0.5).rgb);
    outCol = mix(A, B, x);
  } else {
    A =      texture2D(t1, p ).rgb;
    B = lift(texture2D(t2, pB).rgb);
    outCol = mode < 3.5 ? mix(A, B, progress) : (progress < 0.5 ? A : B);
  }

  // Subtle ASCII dot/luminance matrix pulse mid-transition
  float pulse = sin(3.14159 * clamp(progress, 0.0, 1.0));
  if (pulse > 0.01) {
    vec2 cell = floor(gl_FragCoord.xy / 7.0);
    vec2 loc = abs(fract(gl_FragCoord.xy / 7.0) - 0.5);
    float lum = dot(outCol, vec3(0.299, 0.587, 0.114));
    float crossBar = step(max(loc.x, loc.y), 0.14 + 0.24 * lum);
    vec3 asciiTint = mix(vec3(0.047), mix(vec3(0.961, 0.949, 0.918), vec3(0.776, 0.671, 0.439), step(0.65, lum)), crossBar);
    outCol = mix(outCol, asciiTint, pulse * 0.35);
  }
  gl_FragColor = vec4(outCol, 1.0);
}
`;

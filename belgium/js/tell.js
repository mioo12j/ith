/* tell.js: ten stories on a loom. The loom stands still in the window; while you read, seven bobbins weave the picture that belongs to the story,
   row by row, over the ink drawing behind the threads. When a picture is finished the wool comes alive for a few seconds. The blue bird sews a red ring
   round the place a paragraph is talking about. What has been woven stays woven.
   The cloth is one long strip of rows (picks): picture k begins at row k*PP and is followed by a piece of plain cloth.
   Without scripts, without WebGL, or with less movement, every picture simply stands beside its story (css/tell.css). */
import {$, $$, calm} from './site.js'; import {CLOTH} from './cloth.js'; import {Guide} from './guide.js'; import {rope, measured} from './thread.js';
const WA = 240, PI = 720, GAP = 144, PP = PI + GAP, ART = 'art/cloth/', root = document.documentElement;
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;
const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D W0,W1,C0,C1,M,G,F;
uniform float H,N;   // height of the canvas; number of the first picture, so that no two pieces of cloth are dyed alike
uniform vec4 A;      // left edge of the cloth, one warp, one pick (all in pixels), one css pixel
uniform vec4 B;      // where the cloth leaves the upper beam, where the warp meets the lower one, row at the upper one, on
uniform vec2 K;      // how thick the two rolls are
uniform vec4 Q,S;    // the part that moves: x y w h in cells; where to find it in the sheet, in which of the two pictures, on
out vec4 o;
const float PI=3.14159265;const int PP=864;const vec3 INK=vec3(.105,.09,.08);
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
vec3 cell(int i,int j){
  i=clamp(i,0,239);int s=(j+PP)/PP-1,r=j-s*PP;
  if(r>=720||s<0||s>1)return texelFetch(G,ivec2(i,r%144),0).rgb;
  if(S.w>.5&&s==int(S.z)){ivec2 q=ivec2(i,r)-ivec2(Q.xy);if(q.x>=0&&q.y>=0&&q.x<int(Q.z)&&q.y<int(Q.w))return texelFetch(M,q+ivec2(S.xy),0).rgb;}
  return s==0?texelFetch(W0,ivec2(i,r),0).rgb:texelFetch(W1,ivec2(i,r),0).rgb;}
/* every pixel gets exactly the wool that lies under it, so nothing flickers at any size */
vec3 wool(float X,float row,float dx,float dy){
  float xa=X-dx*.5,xb=X+dx*.5;int i0=int(floor(xa)),i1=int(floor(xb));float wx=i1>i0?(xb-float(i1))/dx:0.;
  float ya=row-dy*.5,yb=row+dy*.5;int j0=int(floor(ya)),j1=min(int(floor(yb)),j0+4);vec3 s=vec3(0);float n=0.;
  for(int j=j0;j<=j1;j++){float w=min(yb,float(j+1))-max(ya,float(j));if(w<=0.)continue;vec3 c=cell(i0,j);c*=c;if(wx>0.){vec3 d=cell(i1,j);c=mix(c,d*d,wx);}s+=c*w;n+=w;}
  return s/max(n,1e-4);}
void main(){
  float x=gl_FragCoord.x,y=H-gl_FragCoord.y,pw=A.y,ph=A.z,u1=A.w,row,sh=1.,dy=1./ph;
  if(y<B.x){float q=(B.x-y)/K.x;if(q>=1.)discard;float a=asin(q);row=B.z-a*K.x/ph;dy/=max(.14,cos(a));sh=(.52+.62*cos(a-.8))*smoothstep(1.5708,1.18,a);}
  else if(y>B.y){float q=(y-B.y)/K.y;if(q>=1.)discard;float a=asin(q);row=B.z+(B.y-B.x+a*K.y)/ph;dy/=max(.14,cos(a));sh=(.52+.62*cos(a+.62))*smoothstep(1.5708,1.2,a);}
  else row=B.z+(y-B.x)/ph;
  float X=(x-A.x)/pw,dx=1./pw;
  /* the selvedge is never quite straight */
  float e=(vn(vec2(row*.21,3.))-.5)*1.1,g=(vn(vec2(row*.19,9.))-.5)*1.1,al=clamp((X-e)*pw+.5,0.,1.)*clamp((240.+g-X)*pw+.5,0.,1.);if(al<=0.)discard;
  int s=int(floor(row/float(PP)));float r=row-float(s*PP),i=floor(X),u=fract(X);
  float f=texelFetch(F,ivec2(clamp(int(i),0,239),0),0).r,cov=clamp((f-row)*ph+.5,0.,1.);vec3 c=vec3(0);
  if(cov>0.){
    /* wool: every pick makes a small round bump over every second warp */
    float a=smoothstep(2.,4.4,pw),v=fract((row+mod(i,2.))*.5),hx=sin(u*PI),hy=sin(v*PI);
    float g=mix(1.,.66+.47*pow(hx,.6)*pow(hy,.42),a)*(1.+a*(.11*cos(u*PI)+.07*cos(v*PI)));
    g*=.965+.10*(vn(vec2(X*.045+N*7.,row*.013+N*5.))-.5)+.10*(h1(vec2(floor(row*.5)+N*91.,floor(X/41.+h1(vec2(floor(row*.5),4.)))))-.5)+.05*(h1(floor(vec2(x,y)/max(1.,u1*.6)))-.5)*a;
    g*=1.-.16*exp(-(f-row)*ph/(2.4*u1));
    c=wool(X,row,dx,dy)*g*g;}
  if(cov<1.){
    /* bare warp in front of the ink drawing. The weavers trace the drawing on to the threads as well */
    float ink=1.;bool on=s==0||s==1;vec2 t=vec2((X-20.)/200.,(r-72.)/640.);float ld=max(0.,log2(3.2/pw)+.2);
    if(on&&t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.)ink=s==0?textureLod(C0,t,ld).r:textureLod(C1,t,ld).r;
    if(on&&r<720.){float l=min(min(abs(X-20.),abs(X-220.)),abs(r-72.)*.5);ink=min(ink,.5+.5*smoothstep(.25,.25+max(.5,dx),l));}
    vec3 pap=mix(INK,vec3(.90,.835,.69),ink);
    float d=abs(u-.44),b=max(.04,.42*dx),tc=1.-smoothstep(.31-b,.31+b,d),sd=1.-smoothstep(.3,.62,abs(u-.72));
    vec3 th=mix(INK,vec3(.985,.955,.875),1.-(1.-ink)*.66)*(.80+.21*cos((u-.32)*PI*1.25))*(.96+.08*h1(vec2(i,5.)));
    vec3 w=mix(pap*(1.-.30*sd),th,tc);w*=1.-.46*exp(-max(0.,row-f)*ph/(6.5*u1));c=mix(w*w,c,cov);}
  if(y>B.x)sh*=1.-.40*exp(-(y-B.x)/(10.*u1));if(y<B.y)sh*=1.-.22*exp(-(B.y-y)/(9.*u1));
  o=vec4(sqrt(max(c,0.))*sh,1.)*al;}`;

const loom = $('.loom'), work = $('.work'), box = $('.cl');
function weaver() {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2', {alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false}); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(P, 0, 'p'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ['H', 'N', 'A', 'B', 'K', 'Q', 'S']) U[n] = gl.getUniformLocation(P, n); ['W0', 'W1', 'C0', 'C1', 'M', 'G', 'F'].forEach((n, i) => gl.uniform1i(gl.getUniformLocation(P, n), i));
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const set = (t, f) => { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MAG_FILTER', f ? 'LINEAR' : 'NEAREST'], ['MIN_FILTER', f ? 'LINEAR_MIPMAP_LINEAR' : 'NEAREST']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + a], gl[b]); };
  const dot = (r, g, b) => { const t = gl.createTexture(); set(t, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, 255])); return t; };
  const NONE = dot(236, 222, 190), WHITE = dot(255, 255, 255), front = gl.createTexture(); set(front, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, WA, 1, 0, gl.RED, gl.FLOAT, null);
  const T = {};   /* name → {t, img, ok} */
  const load = (n, soft, then) => { if (T[n]) return T[n]; const e = T[n] = {t: null, ok: false}, i = new Image(); i.src = `${ART}${n}.webp`; i.decode().then(() => { if (T[n] !== e || gl.isContextLost()) return; e.t = gl.createTexture(); set(e.t, soft); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); if (soft) gl.generateMipmap(gl.TEXTURE_2D); e.img = i; e.ok = true; then && then(i); }).catch(() => { delete T[n]; }); return e; };
  const drop = n => { if (T[n]) { if (T[n].t) gl.deleteTexture(T[n].t); delete T[n]; } }, get = (n, d) => T[n] && T[n].ok ? T[n].t : d;
  return {c, gl, load, drop, T, draw(o) {
    [get(`w${o.k + 1}`, NONE), get(`w${o.k + 2}`, NONE), get(`c${o.k + 1}`, WHITE), get(`c${o.k + 2}`, WHITE), get(`m${o.live + 1}`, NONE), get('fill', NONE), front].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.activeTexture(gl.TEXTURE6); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, WA, 1, gl.RED, gl.FLOAT, o.front);
    gl.viewport(0, 0, c.width, c.height); gl.uniform1f(U.H, c.height); gl.uniform1f(U.N, o.k); gl.uniform4f(U.A, ...o.A); gl.uniform4f(U.B, ...o.B, 1); gl.uniform2f(U.K, ...o.K); gl.uniform4f(U.Q, ...o.Q); gl.uniform4f(U.S, ...o.S);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }};
}

function start(E) {
  const tales = $$('.tale'), n = tales.length, seats = tales.map(t => ({t, sheet: $('.told', t), true: $('.true', t), P: $$('.told>p:not(.tw):not(.vh):not(.go)', t)})), wheel = $('.wh', loom), count = $('.cnt b', loom);
  const cv = E.c, ov = document.createElement('canvas'), x = ov.getContext('2d'); ov.className = 'ov'; box.append(cv); loom.append(ov);
  const mq = matchMedia('(max-width:819px),(max-aspect-ratio:82/100)');
  let H = 1, X0 = 0, CW = 1, y0 = 0, y1 = 1, tall = false, s = 1, pw = 1, ph = .5, m = 0, OW = 1, od = 1, KEY = [], old = performance.now(), dirty = true, seen = '';
  /* ---- how it all stands: off = the row where the cloth leaves the upper beam, F = how far each warp has been woven */
  const F = new Float32Array(WA).fill(-GAP), R = new Float32Array(WA); let off = 0, T = 0, first = true, cur = 0, shown = 0, run = null, told = -1, birdY = 0;
  const PX = new Map();   /* the wool of a picture, for the bobbins */
  const lift = k => { if (k < 0 || k >= n) return; E.load(`w${k + 1}`, false, i => { const c = document.createElement('canvas'); c.width = WA; c.height = PI; const q = c.getContext('2d', {willReadFrequently: true}); q.drawImage(i, 0, 0); PX.set(k, q.getImageData(0, 0, WA, PI).data); dirty = true; }); E.load(`c${k + 1}`, true, () => { dirty = true; }); };
  E.load('fill', false, () => { dirty = true; });
  const lay = () => {
    tall = mq.matches; H = loom.offsetHeight; const b = box.getBoundingClientRect(), l = loom.getBoundingClientRect(); X0 = b.left - l.left; CW = b.width; y0 = b.top - l.top; y1 = b.bottom - l.top; const d = devicePixelRatio || 1;
    s = Math.min(d, 3, 5 * WA / CW); pw = CW / WA; ph = pw / 2; const free = y1 - y0 - PI * ph; m = (tall ? free * .4 : Math.max(0, (free - 34) * .5)) / ph;
    const w = Math.round((CW + 16) * s), h = Math.round((y1 - y0 + 72) * s); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } cv.style.width = `${w / s}px`; cv.style.height = `${h / s}px`;
    const g = seats[0].sheet.getBoundingClientRect(); OW = tall ? l.width : Math.min(l.width + 200, g.left - l.left + 30); od = Math.min(d, 2); ov.width = Math.round(OW * od); ov.height = Math.round(H * od); ov.style.width = `${OW}px`; ov.style.height = `${H}px`;
    /* when each picture is wound on (a to b) and woven (b to d), in pixels of scrolling */
    const Y = e => e.getBoundingClientRect(), top = scrollY; KEY = seats.map((q, k) => { const t = Y(q.sheet).top + top, p = k ? Y(seats[k - 1].sheet).bottom + top : 0; return tall ? {a: k ? Math.max(p - .5 * H, t - 2.05 * H) : 0, b: k ? t - 1.72 * H : Math.max(1, Y($('.tales')).top + top - .35 * H), d: t - 1.12 * H, t} : {a: k ? Math.max(p - .74 * H, t - 1.4 * H) : 0, b: k ? t - 1.0 * H : 0, d: t - .34 * H, t}; });
    for (const q of KEY) { q.b = Math.max(q.a + 1, q.b); q.d = Math.max(q.b + 60, q.d); } dirty = true; seen = ''; tint.clear();
  };
  const HERO = 306, DONE = PI + 7, rest = k => k * PP - m;

  /* ---- seven bobbins ---- */
  const bobs = Array.from({length: 7}, (_, i) => { const a = Math.round(i * WA / 7), b = Math.round((i + 1) * WA / 7) - 1; return {a, b, x: lerp(a, b, .3 + (i * 37 % 10) / 22), h: .24 + (i * 53 % 10) / 18, d: i % 2 ? 1 : -1, st: 2, th: 0, om: 0, L: 9 + (i * 29 % 13), hot: false, c: ''}; });
  const wood = new Image(); wood.src = 'art/cut/l-bob.webp'; const tint = new Map();
  const reel = c => { let q = tint.get(c); if (q) return q; const h = Math.round(CW * .205 * od), w = Math.round(h * 54 / 263); q = document.createElement('canvas'); q.width = w; q.height = h; const g = q.getContext('2d'); g.drawImage(wood, 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = c; g.fillRect(0, h * .2, w, h * .382); g.globalCompositeOperation = 'destination-in'; g.drawImage(wood, 0, 0, w, h); if (tint.size > 60) tint.clear(); tint.set(c, q); return q; };
  const dye = (i, row) => { const k = Math.floor(row / PP), r = row - k * PP, p = PX.get(k); if (!p || r < 0 || r >= PI) return '#f6cf74'; const j = (Math.floor(r) * WA + cl(i, 0, WA - 1)) * 4; return `rgb(${p[j] & 248},${p[j + 1] & 248},${p[j + 2] & 248})`; };
  /* the edge of the work is a row of hills: every bobbin has its own patch */
  const goal = i => { const r = T - Math.floor(T / PP) * PP, a = 9 * ss(0, 60, r) * (1 - ss(640, 716, r)); return T + a * (Math.sin(i * .055 + T * .009) + .7 * Math.sin(i * .021 - T * .006 + 2)); };
  const weave = dt => {
    let any = false;
    for (const b of bobs) {
      let gap = 0; for (let i = b.a; i <= b.b; i++) gap = Math.max(gap, goal(i) - F[i]);
      let v = 0;
      if (gap > .6) {
        any = true; if (!b.hot) { b.hot = true; b.st = Math.max(2, gap * .5); b.i = Math.round(b.x); } v = lerp(44, 175, cl(gap / 130)) * b.d; b.x = cl(b.x + v * dt, b.a, b.b);
        const to = Math.round(b.x); for (let i = b.i; b.d > 0 ? i <= to : i >= to; i += b.d) F[i] = Math.max(F[i], Math.min(goal(i), F[i] + b.st)); b.i = to + b.d;
        if (b.d > 0 ? b.x >= b.b : b.x <= b.a) { b.d = -b.d; b.i = b.d > 0 ? b.a : b.b; b.st = Math.max(2, gap * .5); }
      }
      else { b.hot = false; v = (lerp(b.a, b.b, b.h) - b.x) * 3; if (Math.abs(v) < .2) v = 0; b.x += v * dt; }
      b.om += ((cl(-v * .0042, -.62, .62) - b.th) * 64 - b.om * 5.5) * dt; b.th += b.om * dt; b.v = v;
    }
    return any;
  };
  /* everything up to this row at once: for readers who jump */
  const skip = r => { for (let i = 0; i < WA; i++) F[i] = Math.max(F[i], r); };

  /* ---- the ring that is sewn round the place a paragraph talks about ---- */
  let ring = null, want = null, gone = null; const inch = (X, Y) => [X0 + (20 + X / 5) * pw, y0 + (cur * PP + 72 + Y / 2.5 - off) * ph];
  const make = e => { const [X, Y, rx, ry] = e.dataset.at.split(',').map(Number), a = rx / 5 * pw, b = ry / 2.5 * ph, q = Math.PI * (3 * (a + b) - Math.sqrt((3 * a + b) * (a + 3 * b))), N = Math.max(12, Math.round(q / 17)); return {e, X, Y, a, b, N, u: 0, wait: 0, k: cur, sd: X * 7 + Y}; };
  const on = (r, u) => { const t = -u * Math.PI * 2, w = 1 + .018 * Math.sin(t * 3 + r.sd) + .012 * Math.sin(t * 5 + r.sd * 2), c = inch(r.X, r.Y); return [c[0] + Math.cos(t) * r.a * w, c[1] + Math.sin(t) * r.b * w]; };
  const peg = e => { const b = e.getBoundingClientRect(), l = loom.getBoundingClientRect(); return [b.left - l.left - parseFloat(getComputedStyle(root).fontSize) * 1.5 + 2, b.top - l.top + 10]; };
  const hang = (p, q, w) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), sag = Math.min(90, 6 + L * .16), Q = []; for (let i = 0; i <= 24; i++) { const t = i / 24; Q.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t) + 4 * sag * t * (1 - t)]); } rope(x, measured(Q), w); };
  const sew = (r, u, beak) => {
    const w = Math.max(2.8, CW * .0092), n = Math.floor(u * r.N + .001); x.lineCap = 'round';
    for (let i = 0; i < n; i++) { const P = []; for (let j = 0; j <= 4; j++) { const p = on(r, (i + .14 + j / 4 * .62) / r.N); P.push(p); } rope(x, measured(P), w); }
    if (r.e.isConnected && r === ring) { const p = peg(r.e); if (u > 0) hang(p, on(r, 0), w); else if (beak) hang(p, beak, w); } if (beak && u > 0 && u < 1) hang(on(r, n / r.N), beak, w);
  };

  /* ---- the blue bird ---- */
  let bird = null; new Guide({size: innerWidth < 700 ? 74 : Math.round(cl(CW * .23, 66, 118))}).start().then(g => { bird = g; g.hop(X0 + CW * 1.4, -120); g.c.addEventListener('webglcontextlost', () => { bird = null; }); }).catch(() => {});

  const frame = now => {
    requestAnimationFrame(frame); const dt = Math.min(.05, (now - old) / 1000 || .016); old = now; const L = loom.getBoundingClientRect(), y = scrollY; if (!L.width) return;   /* no loom on paper */
    if (L.bottom < -60 || L.top > innerHeight + 60) { if (bird) { if (bird.p[1] > -100) { bird.aim(innerWidth * .7, -160); bird.tick(dt); } else bird.c.style.visibility = 'hidden'; } return; }
    if (bird) bird.c.style.visibility = '';
    /* which picture, and how far */
    let k = 0; while (k < n - 1 && y >= KEY[k + 1].a) k++; const q = KEY[k], wind = k ? ss(q.a, q.b, y) : 1, go = k ? lerp(k * PP - GAP * (1 - wind), k * PP + DONE, cl((y - q.b) / (q.d - q.b))) : lerp(HERO, DONE, cl((y - q.b) / (q.d - q.b)));
    if (k !== cur || first) { for (const j of [k, k + 1, k - 1]) lift(j); E.load(`m${k + 1}`, false); for (let j = 0; j < n; j++) { if (Math.abs(j - k) > 1) E.drop(`m${j + 1}`); if (Math.abs(j - k) > 2) { E.drop(`w${j + 1}`); E.drop(`c${j + 1}`); PX.delete(j); } } if (first) { off = rest(k); skip(k * PP - GAP * .2); } if (cur !== k) { cur = k; run = null; want = null; } first = false; dirty = true; }
    const w = lerp(k ? rest(k - 1) : rest(0), rest(k), wind); if (Math.abs(w - off) > 1.5 * PP) off = w - Math.sign(w - off) * 1.15 * PP; const o0 = off; off += (w - off) * (1 - Math.exp(-dt * 7.5)); if (Math.abs(w - off) < .04) off = w; if (off !== o0) dirty = true;
    const ready = E.T[`w${k + 1}`] && E.T[`w${k + 1}`].ok; if (ready && go > T) T = go; if (T > k * PP && F[0] < k * PP - GAP) skip(k * PP - GAP); if (F[120] < off - 40) skip(off - 40); const busy = weave(dt); if (busy) dirty = true;

    /* the paragraph that is being read */
    const S = seats[k]; let e = null; if (!tall) { const line = H * .56; for (const p of S.P) { if (p.getBoundingClientRect().top < line) e = p; else break; } if (e && S.true.getBoundingClientRect().top < H * .5) e = null; if (wind < 1) e = null; }
    if (e !== told) { if (told && told.classList) told.classList.remove('on'); told = e; if (e) e.classList.add('on'); want = e && e.dataset.at ? e : null; if (e && !busy && Math.abs(w - off) < 3) play(1); }

    /* alive: as soon as it is finished */
    const whole = !busy && T >= k * PP + DONE - .5 && Math.abs(w - off) < 2 && E.T[`m${k + 1}`] && E.T[`m${k + 1}`].ok; if (whole && shown !== k + 1) { shown = k + 1; play(3); }
    let fr = 0; const C = CLOTH[k + 1]; if (run && run.k === k && whole) { run.t += dt; const j = Math.floor(run.t * C.fps), len = C.mode === 'pong' ? 2 * C.n - 2 : C.n; if (j >= len * (C.mode === 'once' ? 1 : run.n)) run = null; else { const i = j % len; fr = C.mode === 'pong' && i >= C.n ? len - i : C.mode === 'once' ? (i + 1) % C.n : i; } } if (fr !== frame.f) { frame.f = fr; dirty = true; }

    if (dirty) {
      dirty = false; const a = Math.max(0, Math.floor(off / PP)), b = a * PP; for (let i = 0; i < WA; i++) R[i] = F[i] - b;
      const f = CLOTH[k + 1], liveOn = fr > 0; E.draw({k: a, live: k, front: R, A: [8 * s, pw * s, ph * s, s], B: [36 * s, (36 + y1 - y0) * s, off - b], K: [(17 + off / PP * .95) * s, (27 - off / PP * .95) * s], Q: [f.x, f.y, f.w, f.h], S: [fr % f.cols * f.w, Math.floor(fr / f.cols) * f.h, k - a, liveOn ? 1 : 0]});
      wheel.style.rotate = `${(off * ph / 21).toFixed(3)}rad`; const c = Math.floor(Math.max(0, F[120]) / PP), t = Math.min(n * PI, c * PI + Math.min(PI, Math.max(0, Math.floor(F[120] - c * PP)))).toLocaleString('en-US'); if (count.textContent !== t) count.textContent = t;
    }

    /* the bird */
    let beak = null; const seat = () => { bird.aim(L.left + X0 + CW * .8, L.top + y0 - 15 - off / PP * .95, {sit: true, left: true}); };
    if (ring && (ring.e !== want || ring.k !== k)) { gone = {...ring}; ring = null; } if (gone) { gone.u -= dt * 3.4; if (gone.u <= 0) gone = null; }
    if (!ring && !gone && want && wind === 1 && Math.abs(w - off) < 30) ring = make(want);
    if (bird) {
      if (ring && ring.u < 1) { const p = on(ring, Math.min(1, ring.u + .05)), P = [L.left + p[0], L.top + p[1]]; bird.aim(...P); const b = bird.beak || bird.p, far = Math.hypot(b[0] - P[0], b[1] - P[1]); ring.wait += dt; if (far < 52 || ring.wait > 1.3 || ring.u > 0) ring.u = Math.min(1, ring.u + dt * cl(1.5 - far / 150, .25, 1) * 340 / (ring.N * 17 + 90)); }
      else if (tall) { const c = S.sheet.getBoundingClientRect(), ph0 = L.top + y0; if (c.top < ph0 + 60 && c.bottom > ph0 - 40) { if (c.top > 40) bird.aim(innerWidth * .8, c.top + 6, {sit: true, left: true}); else bird.aim(innerWidth * .8, -150); } else if (c.top < innerHeight * .8 && c.top > 0) bird.aim(innerWidth * .8, c.top + 6, {sit: true, left: true}); else seat(); }
      else seat();
      bird.tick(dt); if (bird.on && bird.beak) beak = [bird.beak[0] - L.left, bird.beak[1] - L.top];
    } else if (ring && ring.u < 1) ring.u = Math.min(1, ring.u + dt * .9);

    /* bobbins, ring and thread lie on one sheet of glass in front of the cloth */
    const sig = `${off.toFixed(1)}|${bobs.map(b => (b.th * 200 | 0) + '.' + (b.x * 4 | 0)).join()}|${T | 0}|${ring ? ring.u.toFixed(3) + ring.sd : ''}|${gone ? gone.u : ''}|${ring ? y | 0 : ''}|${ring && ring.u < 1 && beak ? beak.map(v => v | 0) : ''}|${wood.complete}|${busy}`;
    if (sig !== seen) {
      seen = sig; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, ov.width, ov.height); x.setTransform(od, 0, 0, od, 0, 0);
      if (wood.complete && wood.naturalWidth) for (const b of bobs) {
        const i = Math.round(b.x), yy = y0 + (F[i] - off) * ph; if (yy < y0 - 4 || yy > y1 + 6) continue; const xx = X0 + (b.x + .5) * pw; if (b.hot || !b.c) b.c = dye(i, F[i] - 1); const im = reel(b.c), h = im.height / od, g = im.width / od;
        x.save(); x.translate(xx, yy); x.rotate(b.th); x.strokeStyle = 'rgba(40,24,8,.28)'; x.lineWidth = 2.4; x.beginPath(); x.moveTo(3, 2); x.lineTo(4, b.L + 6); x.stroke(); x.strokeStyle = b.c; x.lineWidth = 1.9; x.beginPath(); x.moveTo(0, -1); x.lineTo(0, b.L + 4); x.stroke(); x.shadowColor = 'rgba(40,24,8,.42)'; x.shadowBlur = 5 * od; x.shadowOffsetX = 3 * od; x.shadowOffsetY = 5 * od; x.drawImage(im, -g / 2, b.L, g, h); x.restore();
      }
      if (gone) sew(gone, gone.u, null); if (ring) sew(ring, ring.u, beak);
    }
  };
  const play = c => { if (!run) run = {k: cur, t: 0, n: c}; };
  box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') play(2); }); box.addEventListener('click', () => play(2));
  lay(); addEventListener('resize', lay); addEventListener('load', lay); if (document.fonts) document.fonts.ready.then(lay); if ('ResizeObserver' in window) new ResizeObserver(lay).observe($('.tales')); mq.addEventListener('change', lay);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); root.classList.add('flat'); });
  requestAnimationFrame(frame); window.tell = {get off() { return off; }, get T() { return T; }, get k() { return cur; }, get KEY() { return KEY; }, get F() { return F; }, get ring() { return ring; }, play};
}

if (!calm) { let E = null; try { E = weaver(); } catch (e) { console.warn(e.message); } if (E) start(E); else root.classList.add('flat'); }

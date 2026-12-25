/* bird.js: the blue bird. Keulemans' painted roller (1893) bent into a 3D body, with some 230 separate feathers on two jointed wings.
   He changes material in every artwork: 0 oil · 1 wool · 2 lace · 3 engraving · 4 gouache · 5 painted wood · 6 chocolate · 7 stained glass · 8 daylight */
import {V, M, clamp, lerp, ease, step, LIGHT, NOISE} from './gl.js';
const AW = 2048, AH = 1536, K = 1 / 900, O = [900, 400], F = 12;
const X = x => (x - O[0]) * K, Y = y => (O[1] - y) * K;
/* outline of the painted bird, back and belly, from tail to beak (plate pixels) */
const TB = [[470, 522, 505, 575], [482, 505, 524, 568], [540, 452, 585, 546], [620, 385, 650, 556], [700, 325, 725, 570], [780, 272, 800, 572], [850, 232, 880, 556], [915, 210, 965, 522], [958, 200, 1040, 468], [988, 185, 1105, 406], [1012, 164, 1155, 338], [1045, 146, 1190, 287], [1085, 133, 1211, 245], [1130, 128, 1218, 232], [1175, 133, 1222, 230], [1212, 151, 1230, 228], [1232, 175, 1240, 225], [1262, 178, 1266, 219], [1292, 184, 1296, 213], [1320, 195, 1322, 210], [1341, 207, 1342, 209]];
const ST = TB.map(([a, b, c, d]) => { const t = [X(a), Y(b)], u = [X(c), Y(d)], h = Math.hypot(t[0] - u[0], t[1] - u[1]) / 2; return {c: [(t[0] + u[0]) / 2, (t[1] + u[1]) / 2], h, a: Math.atan2(t[1] - u[1], t[0] - u[0])}; });
ST[0].h *= .55;
const ROOT = 6, RING = 18, ROWS = 7;
const plateUV = (x, y) => { const px = x / K + O[0], py = O[1] - y / K; return [((px * 1.6 - 240) * .7772) / AW, ((py * 1.6 - 180) * .7772 + 660) / AH]; };
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

const VS = `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aT; layout(location=3) in vec4 aL;
uniform mat4 uVP,uM,uLVP; out vec3 vP,vN,vO; out vec2 vT; out vec4 vL,vS;
void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vO=aP;vN=mat3(uM)*aN;vT=aT;vL=aL;vS=uLVP*vec4(w.xyz+normalize(vN)*.01,1.);gl_Position=uVP*w;}`;
const FS = LIGHT + NOISE + `
in vec3 vP,vN,vO; in vec2 vT; in vec4 vL,vS; uniform sampler2D uTex; uniform float uA,uB,uSweep,uOp,uTime; out vec4 o;
/* vL: across the vane -1..1, along it 0..1, kind (10 = body, 11 = cut-out), chance */
void main(){
  vec4 c=texture(uTex,vT); bool body=vL.z>9.5; bool cut=vL.z>10.5; float q=abs(vL.x), s=vL.y; int m=int(vO.x>uSweep?uB+.5:uA+.5);
  float beta=s-.16*q; vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 V=normalize(uEye-vP); float a=body&&!cut?1.:c.a;
  vec3 al=c.rgb*c.rgb; float lum=dot(c.rgb,vec3(.3,.59,.11)); float gloss=24., shin=.10, glow=0., metal=0.;
  vec2 px=vT*vec2(2048.,1536.);
  if(m==1){ vec2 g=vec2(px.x/7.,px.y/11.); if(body) g=vec2(px.x/11.,px.y/6.); float ro=floor(g.y); vec2 f=vec2(fract(g.x+.5*mod(ro,2.)),fract(g.y)); vec4 t=textureLod(uTex,vT,2.6); vec3 b=floor(t.rgb*7.+.5)/7.; al=b*b*(.55+.75*sin(f.x*3.1416)*sin(f.y*3.1416))*(.9+.3*(hash(vec2(ro,floor(g.x)))-.5)); shin=0.; a=body&&!cut?1.:smoothstep(.2,.5,t.a); }
  else if(m==2){ float w=fwidth(s)*1.2; float edge=smoothstep(.70,.80,q), shaft=1.-smoothstep(.05,.10,q); float rib=smoothstep(.62,.80,sin(beta*78.)*.5+.5); vec2 h=vec2(vL.x*6.,s*(body?30.:44.)); h.x+=.5*mod(floor(h.y),2.); float net=smoothstep(.62,.86,max(abs(fract(h.x)*2.-1.),abs(fract(h.y)*2.-1.))); float solid=smoothstep(.45,.62,noise(vec2(vL.w*40.+vL.x*3.,s*7.)));
    float th=max(max(edge,shaft),max(net*.85,rib*solid)); if(body){ vec2 b=px/10.; b.x+=.5*mod(floor(b.y),2.); float r=length(fract(b)-.5); th=max(1.-smoothstep(.10,.17,abs(r-.36)),smoothstep(.52,.30,lum)*.9); th=max(th,.25); } a*=smoothstep(.22,.5,th); al=vec3(.93,.89,.80)*(.62+.38*th); shin=.03; }
  else if(m==3){ float d=1.-lum; float l=body?sin((px.x*.55+px.y)*1.05):sin(beta*2.*3.1416*46.); float l2=body?sin((px.x-px.y*.55)*1.05):sin((s+.2*q)*2.*3.1416*40.); float w=body?fwidth(px.x)*.8:fwidth(beta)*200.; float ink=smoothstep(-.25,.25,d*1.9-1.05-l*.62+.0); ink=max(ink,smoothstep(-.2,.3,d*2.1-1.72-l2*.5)); if(!body){ ink=max(ink,smoothstep(.86,.93,q)); ink=max(ink,1.-smoothstep(.025,.05,q)); }
    vec3 wash=mix(vec3(.93,.88,.76),c.rgb*1.15,.55); al=mix(wash*wash,vec3(.03,.028,.035),ink*.93); shin=0.; }
  else if(m==4){ vec3 b=textureLod(uTex,vT,1.8).rgb; b=mix(b,floor(b*4.+.5)/4.,.75); float g=max(b.r,max(b.g,b.b)); b=mix(vec3(g),b,1.35); al=max(b,0.)*max(b,0.)*(.92+.16*noise(px*.06)); if(!body){ float ln=max(smoothstep(.84,.92,q),1.-smoothstep(.03,.06,q)); al=mix(al,vec3(.02,.015,.02),ln*.9); float dot_=smoothstep(.5,.3,length(vec2(fract(s*16.)-.5,(q-.72)*5.))); al=mix(al,vec3(.86,.82,.70),dot_*.75*step(.12,s)*step(s,.9)); } shin=0.; }
  else if(m==5){ vec3 b=textureLod(uTex,vT,3.2).rgb; b=floor(b*5.+.5)/5.; float gr=fbm(vec2(vL.x*5.+vL.w*9.,s*3.)*vec2(3.,1.)); if(body) gr=fbm(px*vec2(.012,.09)); al=b*b*(.72+.6*gr); al=mix(al,vec3(.23,.12,.05),smoothstep(.62,.75,gr)*.45); if(!body) al=mix(al,vec3(.60,.38,.10),smoothstep(.88,.93,q)*.8); shin=.5; gloss=44.; }
  else if(m==6){ float h=body?lum:.5+.5*sin(beta*2.*3.1416*22.)*(1.-q); al=mix(vec3(.055,.018,.006),vec3(.20,.075,.026),h*.7+.15*lum); al=mix(al,vec3(.78,.62,.42),step(3.5,vL.z)*step(vL.z,5.5)*.75); N=bumpN(N,vP,h*.05,.4); shin=.95; gloss=46.; }
  else if(m==7){ vec3 b=textureLod(uTex,vT,2.).rgb; float ld=max(smoothstep(.76,.84,q),1.-smoothstep(.05,.09,q)); if(body){ vec2 g=px/vec2(70.,54.); g.x+=.5*mod(floor(g.y),2.); vec2 f=abs(fract(g)-.5); ld=smoothstep(.40,.45,max(f.x,f.y)); } al=b*b*1.2; glow=1.7*(1.-ld)*(.75+.5*noise(px*.03)); al=mix(al,vec3(.012),ld); shin=.35; }
  if(cut&&m==0) shin=0.;
  if(a<.12) discard;
  if(m==0&&!body) N=bumpN(N,vP,lum*.035,.5);
  float nl=dot(N,uL); float sh=shade(vS); float df=(.18+.82*max(nl,0.))*mix(.45,1.,sh); if(cut) df=.95; vec3 amb=mix(uAg,uAs,N.y*.5+.5);
  vec3 H=normalize(uL+V); float sp=pow(max(dot(N,H),0.),gloss)*shin*sh; float fr=pow(1.-max(dot(N,V),0.),4.);
  vec3 col=al*(amb+uLc*df)+uLc*sp+env(reflect(-V,N))*shin*(.05+.35*fr)+al*glow;
  if(m==0||m==8) col+=al*fr*.6;
  o=vec4(sqrt(max(col,0.)),a*uOp);
}`;

export class Bird {
  constructor(E) {
    this.E = E; const gl = E.gl; this.P = E.program('bird', VS, FS);
    this.data = new Float32Array(9000 * F); this.count = 0; const idx = []; this.idx = idx;
    this.r = Array.from({length: 400}, rnd);
    this.build({}); this.a = gl.createVertexArray(); this.b = gl.createBuffer(); gl.bindVertexArray(this.a); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferData(gl.ARRAY_BUFFER, this.count * F * 4 + 4096, gl.DYNAMIC_DRAW);
    [[3, 0], [3, 12], [2, 24], [4, 32]].forEach(([n, o], k) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, F * 4, o); });
    const i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(this.idx), gl.STATIC_DRAW); gl.bindVertexArray(null); this.n = this.idx.length; this.idx = null;
  }
  put(p, n, u, v, a, b, c, d) { const o = this.data, k = this.count++ * F; o[k] = p[0]; o[k + 1] = p[1]; o[k + 2] = p[2]; o[k + 3] = n[0]; o[k + 4] = n[1]; o[k + 5] = n[2]; o[k + 6] = u; o[k + 7] = v; o[k + 8] = a; o[k + 9] = b; o[k + 10] = c; o[k + 11] = d; }
  strip(s, cols) { if (!this.idx) return; const w = cols + 1, rows = (this.count - s) / w - 1; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = s + j * w + i; this.idx.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); } }
  card(b, d, n, len, hw, kind, bend, roll, z, id) {
    const s0 = this.count, w0 = V.cross(d, n), c = Math.cos(roll), s = Math.sin(roll), w = [w0[0] * c + n[0] * s, w0[1] * c + n[1] * s, w0[2] * c + n[2] * s], N = [n[0] * c - w0[0] * s, n[1] * c - w0[1] * s, n[2] * c - w0[2] * s], r = this.r[id % 400], u0 = (kind * 160 + 3) / AW, u1 = (kind * 160 + 157) / AW;
    for (let i = 0; i < ROWS; i++) { const t = i / (ROWS - 1), k = bend * t * t * len - .10 * len * t * (1 - t), p = [b[0] + d[0] * len * t + n[0] * (k + z), b[1] + d[1] * len * t + n[1] * (k + z), b[2] + d[2] * len * t + n[2] * (k + z)], tl = 2 * bend * t - .10 * (1 - 2 * t), nn = V.norm(V.mad(N, d, -tl)), v = 640 * (1 - t) / AH;
      this.put(V.mad(p, w, -hw), V.norm(V.mad(nn, w, -.35)), u0, v, -1, t, kind, r); this.put(V.mad(p, w, hw), V.norm(V.mad(nn, w, .35)), u1, v, 1, t, kind, r); }
    this.strip(s0, 1);
  }
  /* pose: fly 0..1 (0 = perched, exactly as painted), open 0..1 wings, phase, amp, glide, spread, look (head turn), time */
  build(o) {
    const fly = o.fly ?? 1, open = o.open ?? 1, ph = o.phase || 0, amp = (o.amp ?? .85), spread = o.spread ?? .5; this.count = 0;
    const pitch = -.50 * fly, nk = (.47 + (o.nod || 0)) * fly, C = [], A = [];
    /* bend the spine */
    const del = ST.map((s, i) => pitch + nk * clamp((i - 6) / 6)); const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    C[ROOT] = [0, 0]; const S0 = ST[ROOT].c; for (let i = ROOT + 1; i < ST.length; i++) { const d = rot(ST[i].c[0] - ST[i - 1].c[0], ST[i].c[1] - ST[i - 1].c[1], (del[i] + del[i - 1]) / 2); C[i] = [C[i - 1][0] + d[0], C[i - 1][1] + d[1]]; }
    for (let i = ROOT - 1; i >= 0; i--) { const d = rot(ST[i].c[0] - ST[i + 1].c[0], ST[i].c[1] - ST[i + 1].c[1], (del[i] + del[i + 1]) / 2); C[i] = [C[i + 1][0] + d[0], C[i + 1][1] + d[1]]; }
    for (let i = 0; i < ST.length; i++) { C[i][0] += S0[0]; C[i][1] += S0[1]; A[i] = ST[i].a + del[i]; }
    const turn = o.look || 0, s0 = this.count;
    for (let i = 0; i < ST.length; i++) { const s = ST[i], w = s.h * (i < 3 ? .95 : i > 15 ? .72 : i > 9 ? .84 : .86), ty = turn * clamp((i - 8) / 5), pv = C[8];
      for (let j = 0; j <= RING; j++) { const th = j / RING * Math.PI * 2, cy = Math.cos(th), sz = Math.sin(th); let p = [C[i][0] + Math.cos(A[i]) * s.h * cy, C[i][1] + Math.sin(A[i]) * s.h * cy, w * sz], n = V.norm([Math.cos(A[i]) * cy / s.h, Math.sin(A[i]) * cy / s.h, sz / w]);
        if (ty) { const c = Math.cos(ty), q = Math.sin(ty), dx = p[0] - pv[0]; p = [pv[0] + dx * c + p[2] * q, p[1], -dx * q + p[2] * c]; n = [n[0] * c + n[2] * q, n[1], -n[0] * q + n[2] * c]; }
        const k = s.h * cy * .93, uv = plateUV(s.c[0] + Math.cos(s.a) * k, s.c[1] + Math.sin(s.a) * k); this.put(p, n, uv[0], uv[1], sz, i / (ST.length - 1), 10, .5); } }
    this.strip(s0, RING); this.head = [C[14][0], C[14][1], 0]; this.beak = [C[20][0], C[20][1], 0];
    /* tail: twelve feathers from the rump */
    { const a = A[1] - Math.PI / 2, dir = [-Math.cos(a), -Math.sin(a)], up = [-Math.sin(a), Math.cos(a)], tl = o.tail || 0; const t0 = [C[1][0] + dir[0] * -.05, C[1][1] + dir[1] * -.05, 0];
      for (let i = 0; i < 12; i++) { const k = (i - 5.5) / 5.5, an = k * lerp(.07, .40, spread), c = Math.cos(an), s = Math.sin(an), d = V.norm([dir[0] * c - up[0] * tl, dir[1] * c - up[1] * tl, s]), n = V.norm(V.cross([0, 0, 1], d)); const nn = n[1] < 0 ? V.mul(n, -1) : n; this.card(V.add(t0, [0, 0, k * .035]), d, nn, .47 - .03 * Math.abs(k), .043, Math.abs(k) < .2 ? 8 : 7, .03, k * -.12, .010 * (1 - Math.abs(k)), 300 + i); } }
    /* wings */
    const f0 = Math.sin(ph) * amp, f1 = Math.sin(ph - .55) * amp, f2 = Math.sin(ph - 1.15) * amp, rise = clamp(Math.cos(ph)) * Math.min(1, amp * 1.4), k = open * (1 - .30 * rise), gl = o.glide ?? .12;
    const a6 = A[7] - Math.PI / 2, FW = [Math.cos(a6), Math.sin(a6), 0], UP = [-Math.sin(a6), Math.cos(a6), 0], s6 = ST[7], SH = V.add([C[7][0] - .02, C[7][1], 0], V.add(V.mul(UP, s6.h * .52), [0, 0, s6.h * .56]));
    const lo = step(open, 0, .25);
    for (const side of [1, -1]) {
      const s1 = this.count; const fr = (fl, tw) => { const Oo = V.add(V.mul([0, 0, 1], Math.cos(fl)), V.mul(UP, Math.sin(fl))), nn = V.add(V.mul([0, 0, 1], -Math.sin(fl)), V.mul(UP, Math.cos(fl))); return {o: Oo, f: V.add(V.mul(FW, Math.cos(tw)), V.mul(nn, Math.sin(tw))), n: V.add(V.mul(nn, Math.cos(tw)), V.mul(FW, -Math.sin(tw)))}; };
      const tw = -.28 * Math.cos(ph) * amp + .06, p1 = gl + f0 * .72, p2 = p1 + f1 * .30 - .05 * (1 - k), p3 = p2 + f2 * .42 - .04, A1 = fr(p1, tw * .4), A2 = fr(p2, tw * .8), A3 = fr(p3, tw * 1.2);
      const at = (B, a) => V.add(V.mul(B.o, Math.cos(a)), V.mul(B.f, Math.sin(a)));
      const h = lerp(-1.42, -.42, k), g = lerp(1.32, .50, k), m = lerp(-1.50, -.10, k); const d1 = at(A1, h), d2 = at(A2, g), d3 = at(A3, m), E = V.mad(SH, d1, .17), W = V.mad(E, d2, .34), H = V.mad(W, d3, .22); let id = side > 0 ? 0 : 140;
      const bd = -f1 * .16 * Math.cos(ph) + .16 * clamp(-Math.cos(ph)) * amp, along = (P, Q, t) => V.lerp(P, Q, t);
      /* primaries */
      for (let i = 0; i < 10; i++) { const t = i / 9, a = lerp(-1.55, lerp(-1.50, -.16, Math.pow(t, .86)), k), d = at(A3, a), L = lerp(.46, .50 + .30 * Math.sin(Math.min(1, t * 1.12) * 1.62), k); this.card(along(W, H, t), d, A3.n, L * lo, .050, t > .55 ? 1 : 0, bd * 1.5, -.16, -.004 - .0016 * i, id++); }
      /* secondaries, tertials */
      for (let i = 0; i < 12; i++) { const t = i / 11, a = lerp(-1.50, -1.50 - .24 * (t - .3), k), d = V.norm(V.lerp(at(A3, lerp(-1.55, -1.50, k)), at(A2, a - (g - .0) * .0 - .02), Math.min(1, .35 + t * 1.2))); this.card(along(W, E, t), d, A2.n, lerp(.42, .405, t) * lo, .049, 2, bd * .7, -.13, -.002 + .0012 * i, id++); }
      for (let i = 0; i < 5; i++) { const t = i / 4, d = V.norm(V.lerp(at(A2, -1.6), V.mad(V.mul(FW, -1), [0, 0, 1], .12 - .2 * t), .4 + .6 * t)); this.card(along(E, SH, t * .92), d, V.norm(V.lerp(A2.n, A1.n, .5 + t * .5)), (.36 - .03 * t) * lo, .056, i > 1 ? 3 : 9, .02, -.10, .014 + .003 * i, id++); }
      /* coverts, row by row: turquoise, pale, then the ultramarine front edge */
      const row = (n, off, len, hw, kinds, z, sweep, tilt) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), hand = t < .42; const B = hand ? A3 : A2, P0 = hand ? along(H, W, t / .42) : along(W, E, (t - .42) / .58), b = V.mad(V.mad(P0, B.f, off * (hand ? .8 + .2 * t : 1)), B.n, 0); const a = hand ? lerp(-1.55, lerp(-.30, -1.45, Math.pow(t / .42, .8)), k) : -1.52 + sweep; this.card(b, at(B, a), B.n, len * (hand ? 1.12 : 1) * lo, hw, kinds(t), bd * .3, tilt, z + .0006 * i, id++); } };
      row(20, .012, .205, .041, t => t < .42 ? 5 : 4, .012, 0, -.12); row(18, .026, .135, .036, t => t < .3 ? 5 : 4, .021, 0, -.10); row(17, .036, .092, .031, () => 6, .028, .05, -.10); row(16, .044, .062, .027, () => 6, .034, .1, -.08);
      if (side < 0) for (let v = s1; v < this.count; v++) { this.data[v * F + 2] *= -1; this.data[v * F + 5] *= -1; }
      this.tip = V.mad(H, at(A3, -.16), .7);
    }
    /* the painted cut-out and its feet, used only while he sits still */
    { const q = (x0, y0, x1, y1, u, v, w, h, z, id) => { const s = this.count; for (const [i, j] of [[0, 1], [1, 1], [0, 0], [1, 0]]) this.put([X(lerp(x0, x1, i)), Y(lerp(y0, y1, j)), z], [0, 0, 1], (u + i * w) / AW, (v + j * h) / AH, i * 2 - 1, j, 11, id); this.strip(s, 1); };
      this.bodyEnd = this.idx ? this.idx.length : this.bodyEnd; q(656, 556, 894, 706, 1620, 0, 380, 240, .10, 0); q(150, 112.5, 1356.25, 800, 0, 660, 1500, 855, .16, 0); }
  }
  set(pose) { const gl = this.E.gl; this.pose = pose; this.build(pose); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data.subarray(0, this.count * F)); }
  cast(m) { const E = this.E, gl = E.gl, sit = (this.pose.sit || 0) > .5; E.use(E.sh, {uVP: E.LVP, uM: m, uTex: sit ? E.tex('bird') : E.white, uUv: [0, 0, 1, 1], uCut: sit ? .4 : 0, uMk: 0}); gl.bindVertexArray(this.a); const f = sit ? this.bodyEnd : 0; gl.drawElements(gl.TRIANGLES, sit ? this.n - f : this.bodyEnd, gl.UNSIGNED_SHORT, f * 2); }
  /* m: where he is; look: {a, b, sweep, op}. Call set(pose) first */
  draw(m, pose, look = {}) {
    const E = this.E, gl = E.gl; if (pose) this.set(pose); pose = this.pose;
    const sit = pose.sit ?? 0, vals = {uM: m, uTex: E.tex('bird'), uA: look.a || 0, uB: look.b ?? look.a ?? 0, uSweep: look.sweep ?? 9, uTime: pose.time || 0}, op = look.op ?? 1; gl.bindVertexArray(this.a);
    const go = (from, n, o) => { if (o <= .01) return; if (o < .995) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); } else { gl.disable(gl.BLEND); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); } gl.enable(gl.DEPTH_TEST); gl.depthMask(true); E.use(this.P, {...E.common(), ...vals, uOp: o}); gl.bindVertexArray(this.a); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, from * 2); };
    go(0, this.bodyEnd, op * (1 - sit)); go(this.bodyEnd, this.n - this.bodyEnd, op * sit); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  }
}

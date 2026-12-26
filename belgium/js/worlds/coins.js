/* coins.js: the prizes. A painted herd walks by on indigo cloth, and in front of it coins come down on red threads.
   Their faces are height maps (art/cotton/coins.webp, four by two), so the relief catches the light when a coin turns. */
import {V, M, clamp, lerp, prog, ease, step, out, hump, NOISE, LIGHT} from '../gl.js';
import {Kit} from '../kit.js';

const FOV = .62, D = 5.2, TF = Math.tan(FOV / 2), HH = D * TF, ZC = -1.15;
export const AT = {herd: [0, .15], cash: [.15, .30], medals: [.30, .45], gifts: [.45, .60], proof: [.60, .73], wall: [.73, .86], all: [.86, 1]};
const GOLD = [1, .67, .20], SILVER = [.90, .93, .95], BRONZE = [.95, .47, .22];
/* g: the place in the row · face on the sheet · f: offset while it hangs in front · r: size · s: offset in the row */
const COINS = [
  {id: 'cash', g: 0, face: 0, met: GOLD, f: [0, 0], r: .84, s: 0},
  {id: 'medals', g: 1, face: 1, met: GOLD, f: [0, .30], r: .66, s: 0, d: 0}, {id: 'medals', g: 1, face: 2, met: SILVER, f: [-.70, -.50], r: .52, s: -.5, d: .012}, {id: 'medals', g: 1, face: 3, met: BRONZE, f: [.68, -.58], r: .48, s: .5, d: .022},
  {id: 'gifts', g: 2, face: 5, met: GOLD, f: [0, 0], r: .84, s: 0, choc: 1}, {id: 'proof', g: 3, face: 4, met: SILVER, f: [0, 0], r: .80, s: 0}, {id: 'wall', g: 4, face: 6, met: GOLD, f: [0, 0], r: .82, s: 0}
].map((c, i) => ({...c, i, th: 0, w: 0, sp: 0, sv: 0}));

/* ---- the cloth with the herd ---- */
const WAVE = `float hz(vec2 q,float t){ return .11*sin(q.x*1.15+t*.45)+.060*sin(q.x*2.9-q.y*.6+t*.75)+.026*sin(q.x*6.3+q.y*1.1-t*1.05)+.018*sin(q.y*3.1+t*.6); }`;
const CL_V = WAVE + `layout(location=2) in vec2 aT; uniform mat4 uVP,uLVP; uniform vec4 uB; uniform float uTime; out vec3 vP,vN; out vec2 vT; out vec4 vS;
void main(){ vec2 q=(aT-.5)*vec2(uB.x,-uB.y); float e=.01, z=hz(q,uTime); vN=normalize(vec3((z-hz(q+vec2(e,0.),uTime))/e,(z-hz(q+vec2(0.,e),uTime))/e,1.)); vP=vec3(q.x+uB.w,q.y,uB.z+z); vT=aT; vS=uLVP*vec4(vP+vN*.012,1.); gl_Position=uVP*vec4(vP,1.); }`;
/* every cow has her own patch of ground (herd-map: where she stands, how far the edge of the patch is), so each can walk by herself */
const CL_F = LIGHT + NOISE + `in vec3 vP,vN; in vec2 vT; in vec4 vS; uniform sampler2D uTex,uMap; uniform vec4 uB,uCalm,uWalk; /* tile w,h · drift · pace */ uniform vec2 uPt; uniform float uTime; out vec4 o;
void main(){ vec2 s=vT*uB.xy, tl=uWalk.xy, u=vec2((s.x-uB.x*.5)/tl.x+uWalk.z,(s.y-uB.y*.5)/tl.y+.5); ivec2 ms=textureSize(uMap,0); vec3 mp=vec3(texelFetch(uMap,clamp(ivec2(fract(u)*vec2(ms)),ivec2(0),ms-1),0).rg,texture(uMap,u).b); vec2 ce=vec2(floor(u.x)+mp.r*2.-.5,mp.g); float rd=hash(floor(ce*61.)), near=exp(-dot(vP.xy-uPt-(u-ce)*tl*vec2(1.,-1.),vP.xy-uPt-(u-ce)*tl*vec2(1.,-1.))*3.2), ph=uTime*(1.7+rd)+rd*31.+uWalk.w*(4.+3.*rd), am=1.+2.6*near;
  float a=sin(ph)*.030*am, hop=abs(cos(ph))*.010*am; vec2 q=(u-ce)*tl; q=mat2(cos(a),-sin(a),sin(a),cos(a))*q; q=q/tl+ce+vec2(sin(ph*.5)*.003,hop); u=mix(u,q,smoothstep(0.,.85,mp.b));
  vec3 al=texture(uTex,u).rgb; al=al*al*vec3(.90,.80,.90); al*=mix(vec3(1.),vec3(.50,.68,.90),smoothstep(.02,.22,al.b-al.r)); float m=fbm(s*1.3), st=fbm(s*vec2(6.,.5)); vec3 dye=vec3(.010,.022,.115)*(.7+.7*m+.25*(st-.5));
  vec2 c=abs(vP.xy-uCalm.xy)/max(uCalm.zw,1e-3); float k0=uCalm.z>0.?1.-smoothstep(.62,1.04,pow(c.x*c.x*c.x+c.y*c.y*c.y,1./3.)+.16*(noise(s*5.)-.5)):0.; al=mix(al*(.82+.36*m),dye,k0);
  vec2 t=s*300.; float w=fwidth(t.x)+fwidth(t.y), k=1.-smoothstep(.55,1.9,w), ov=mod(floor(t.x)+floor(t.y),2.), sx=1.-pow(abs(fract(t.x)*2.-1.),2.), sy=1.-pow(abs(fract(t.y)*2.-1.),2.); al*=1.+k*(mix(sx,sy,ov)-.62)*.45; al*=1.+.13*(noise(vec2(s.x*4.,floor(t.y)*.37))+noise(vec2(floor(t.x)*.37,s.y*4.))-1.);
  vec3 N=normalize(vN); float d=max(dot(N,uL),0.)*shade(vS); vec3 col=al*(mix(uAg,uAs,N.y*.5+.5)*.95+uLc*d*.82); o=vec4(sqrt(max(col,0.)),1.); }`;

/* ---- a coin ---- */
const CO_V = `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aT; uniform mat4 uVP,uM; out vec3 vP,vO; out vec2 vT; void main(){ vec4 w=uM*vec4(aP,1.); vP=w.xyz; vO=aN; vT=aT; gl_Position=uVP*w; }`;
const CO_F = LIGHT + NOISE + `in vec3 vP,vO; in vec2 vT; uniform mat4 uM; uniform sampler2D uTex; uniform vec4 uCell; uniform vec3 uMet; uniform vec4 uPeel; /* how far, direction x y, foil */ out vec4 o;
vec3 room(vec3 r){ vec3 c=mix(vec3(.17,.075,.045),vec3(.60,.62,.74),smoothstep(-.55,.75,r.y)); c+=vec3(1.75,1.55,1.2)*smoothstep(.80,.965,dot(r,normalize(vec3(-.52,.62,.58)))); c+=vec3(.95,.20,.42)*.55*smoothstep(.35,.95,r.x)*smoothstep(-.6,.2,r.y); c+=vec3(.12,.34,1.)*.50*smoothstep(.35,.95,-r.x); c+=vec3(1.,.86,.6)*.6*smoothstep(.10,.0,abs(r.y+.10)); c+=vec3(1.,.95,.85)*pow(max(dot(r,uL),0.),120.)*3.2; return c; }
float at(vec2 t,vec2 c,float b){ return textureLod(uTex,(c+clamp(t,.004,.996))/vec2(4.,2.),b).r; }
void main(){ mat3 R=mat3(uM[0].xyz/length(uM[0].xyz),uM[1].xyz/length(uM[1].xyz),uM[2].xyz/length(uM[2].xyz)); vec3 Ve=normalize(uEye-vP), n; float cav=1., cho=0., ed=0.;
  if(abs(vO.z)>.5){ float s=sign(vO.z); vec2 t=s>0.?vT:vec2(1.-vT.x,vT.y), c=s>0.?uCell.xy:uCell.zw; float px=clamp(log2(max(fwidth(vT.x),fwidth(vT.y))*640.+1e-4),0.,5.), e=exp2(px)/640.; float h=at(t,c,px), a=at(t+vec2(-e,-e),c,px), b=at(t+vec2(0.,-e),c,px), g=at(t+vec2(e,-e),c,px), l0=at(t+vec2(-e,0.),c,px), r0=at(t+vec2(e,0.),c,px), a2=at(t+vec2(-e,e),c,px), b2=at(t+vec2(0.,e),c,px), g2=at(t+vec2(e,e),c,px), dx=(g+g2-a-a2+2.*(r0-l0))*.25, dy=(a2+g2-a-g+2.*(b2-b))*.25; float k=.050/e; dx-=(t.x-.5)*.17/k; dy-=(t.y-.5)*.17/k;
    if(uPeel.w>.5&&s>0.){ vec2 q=vT*2.-1.; float l=dot(q,uPeel.yz)+.10*(fbm(q*5.)-.5)+.035*sin(atan(q.y,q.x)*17.+q.x*9.), b=1.35-2.0*uPeel.x; cho=smoothstep(b-.006,b+.006,l); ed=smoothstep(.075,.0,abs(l-b+.035))*step(.001,uPeel.x)*(1.-cho); vec2 wr=q*9.; dx+=(noise(wr+.3)-noise(wr))*.10*(1.-cho)/k*3.; dy+=(noise(wr+vec2(0.,.3))-noise(wr))*.10*(1.-cho)/k*3.; dx+=ed*uPeel.y*.5*(noise(q*22.)-.1)/k*2.; dy-=ed*uPeel.z*.5*(noise(q*22.+4.)-.1)/k*2.; }
    n=normalize(vec3(-dx*s*k,dy*k,s)); float lo=at(t,c,px+3.6); cav=clamp(1.-(lo-h)*2.1,.30,1.12); }
  else { float a=atan(vO.y,vO.x)*150.; vec3 tg=vec3(-vO.y,vO.x,0.); n=normalize(vO+tg*sin(a)*.45*(1.-smoothstep(.5,2.,fwidth(a)))); cav=.8; if(uPeel.w>.5) cho=smoothstep(1.35-2.0*uPeel.x,1.36-2.0*uPeel.x,dot(vO.xy,uPeel.yz)); }
  vec3 N=normalize(R*n); if(dot(N,Ve)<.02) N=normalize(N+Ve*(.05-dot(N,Ve))); vec3 r=reflect(-Ve,N); float fr=pow(1.-max(dot(N,Ve),0.),5.), nl=max(dot(N,uL),0.); vec3 c=room(r)*mix(uMet,vec3(1.),fr*.6)*(.32+.68*cav)+uMet*(.10+.42*nl)*cav; c*=1.+ed*.9;
  vec3 br=vec3(.150,.052,.020)*(.85+.3*fbm(vT*9.)); vec3 ch=br*(mix(uAg,uAs,N.y*.5+.5)*1.5+uLc*nl*1.15)*cav+vec3(.95,.86,.76)*(.045+.35*fr)*room(r)*.75+vec3(1.,.9,.8)*pow(max(dot(N,normalize(uL+Ve)),0.),38.)*.20; c=mix(c,ch,cho); o=vec4(sqrt(max(c,0.)),1.); }`;

let P1, P2, coinM, ringM, clothM, K, KA = 0;
const half = S => ({hh: HH, hw: HH * S.asp});
/* where a coin hangs: in front, in the queue at the top, and in the row at the end */
function places(c, S) { const {hw} = half(S), p = S.port, g = c.g - 2, z = c.g === 1 && !c.s ? .16 : 0; if (p) { const k = Math.min(hw * .82 / 1.05, .62); return {F: [c.f[0] * k * .92, HH * .40 + c.f[1] * k, 0, c.r * k], W: [hw * .37 * g + c.s * hw * .13, HH * .77, -.35 + z, hw * .125], E: [[-.60, 0, .60, -.34, .34][c.g] * hw + c.s * hw * .22, HH * [.60, .66, .58, .12, .14][c.g], z, hw * (c.g === 1 ? .165 : .235)]}; }
  const k = Math.min(1, hw * .46 / 1.02); return {F: [hw * .47 + c.f[0] * k, -.10 + c.f[1] * k, 0, c.r * k], W: [hw * (.47 + .20 * g) + c.s * .17, HH * .74, -.35 + z, .118], E: [hw * .37 * g + c.s * .50, HH * .42 + [.05, -.06, .08, -.04, .04][c.g], z, c.g === 1 ? .235 : .335]}; }
function pose(c, t, S) { const [a, b] = AT[c.id], d = c.d || 0, P = places(c, S), i = prog(t, a - .012 + d, a + .040 + d), o = ease(prog(t, b - .012, b + .024)), e = ease(prog(t, AT.all[0] - .004 + c.g * .006, AT.all[0] + .034 + c.g * .006)); let p = P.F.map((v, k) => lerp(v, P.W[k], o)); p = p.map((v, k) => lerp(v, P.E[k], e)); const k = 1 - out(i); p[1] += k * (HH * 2.3); return {p, i, o, e, k}; }

function coinMesh(E) { const v = [], ix = [], n = 72, z = .075; for (const s of [1, -1]) { const c = v.length / 8; v.push(0, 0, z * s, 0, 0, s, .5, .5); for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a); v.push(x, y, z * s, 0, 0, s, x * .5 + .5, .5 - y * .5); } for (let i = 0; i < n; i++) s > 0 ? ix.push(c, c + 1 + i, c + 2 + i) : ix.push(c, c + 2 + i, c + 1 + i); }
  const c = v.length / 8; for (let i = 0; i <= n; i++) { const a = i / n * 2 * Math.PI, x = Math.cos(a), y = Math.sin(a); v.push(x, y, z, x, y, 0, .5, .5, x, y, -z, x, y, 0, .5, .5); } for (let i = 0; i < n; i++) { const q = c + i * 2; ix.push(q, q + 1, q + 3, q, q + 3, q + 2); } return E.mesh(v, ix); }

export default {
  own: 9, thread: 0, need: [['cotton/herd', {repeat: true}], ['cotton/herd-map', {repeat: true, same: true}], 'cotton/coins'], AT,
  fly: [{t: -.02, x: -1.3, y: .4, s: .06, d: 4, amp: 1, hz: 2}, {t: .855, x: 1.35, y: .75, s: .10, d: 4, yaw: -.7, amp: 1, hz: 2.1}, {t: .945, at: 'coin:4', size: .42, sit: 1, yaw: -.4, p: {size: .20}}, {t: 1.1, at: 'coin:4', size: .42, sit: 1, yaw: -.4, p: {size: .20}}],
  build(E, S) { P1 = E.program('herd', CL_V, CL_F); P2 = E.program('coin', CO_V, CO_F); coinM = coinMesh(E); clothM = E.plane(1, 1, S.small ? 60 : 110, S.small ? 40 : 60); ringM = E.grid((u, v) => { const a = u * 2 * Math.PI, b = -v * 2 * Math.PI, r = 1 + .22 * Math.cos(b); return [r * Math.cos(a), r * Math.sin(a), .22 * Math.sin(b)]; }, 28, 10); K = new Kit(E); },
  resize() { KA = 0; },
  light: () => ({dir: V.norm([-.46, .60, .66]), col: [1.42, 1.24, .98], sky: [.60, .62, .74], ground: [.40, .30, .26], soft: 11}),
  camera(t, S) { const w = half(S).hw; return {fov: FOV, near: .3, far: 30, eye: [S.px * .16, S.py * .08, D], at: [0, 0, 0], shadow: {c: [0, 0, -.5], r: Math.max(2.4, Math.min(w, 3.6) * 1.25)}}; },
  anchor(n, S, t) { const [k, g] = n.split(':'); if (k === 'coin' || k === 'low') { const c = COINS.find(c => c.g === +g), q = pose(c, t, S); return [q.p[0], q.p[1] + (k === 'coin' ? q.p[3] * 1.26 : -q.p[3] * (c.g === 1 ? 1.75 : 1.32)), q.p[2]]; } return null; },
  /* which coin is under the finger? it gets a push and says so */
  flick(x, y, S, t) { const hw = half(S).hw; let b = null, m = 1; for (const c of COINS) { const q = pose(c, t, S); if (q.k > .3) continue; const d = Math.hypot(q.p[0] - x * hw, q.p[1] - y * HH) / (q.p[3] * 1.08); if (d < m) { m = d; b = c; } } if (b) { b.sv += (x * hw > pose(b, t, S).p[0] ? -1 : 1) * 15; b.w += .5; } return b; },
  draw(E, t, S, bird) { const {hw} = half(S), vis = (D - ZC) * TF * 2, cw = vis * S.asp + .9, ch = vis + .9, tw = S.port ? 3.9 : 5.0, a1 = 1 - step(t, .855, .885), dt = S.dt || 0;
    const z = -ZC / D + 1, calm = S.port ? [0, -HH * z * .60, hw * z * 1.25, HH * z * .62 * lerp(.9, 1, a1)] : a1 > .5 ? [-hw * z * .56, 0, hw * z * .65 * step(a1, .5, 1), HH * z * .84] : [0, -HH * z * .50, hw * z * .98 * step(1 - a1, .5, 1), HH * z * .60];
    E.add({fn: () => E.pass(P1, {uTex: E.tex('cotton/herd'), uMap: E.tex('cotton/herd-map'), uB: [cw, ch, ZC, 0], uWalk: [tw, tw * 1770 / 1453, S.time * .006 + t * .55, t * 11], uPt: S.port ? [99, 0] : [S.px * hw * z, S.py * HH * z], uCalm: calm, uTime: S.time}, clothM, {depth: true})});
    for (const c of COINS) { const q = pose(c, t, S); if (dt) { c.w += (-9.5 * Math.sin(c.th) - 1.15 * c.w - clamp(S.v || 0, -1, 1) * 5.5 * (c.g % 2 ? .8 : 1)) * dt; c.th += c.w * dt; c.sv *= Math.exp(-dt * .9); c.sp += c.sv * dt; const r = Math.round(c.sp / (2 * Math.PI)) * 2 * Math.PI; if (Math.abs(c.sv) < 2.2) c.sp += (r - c.sp) * (1 - Math.exp(-dt * 2.2)); }
      if (q.p[1] - q.p[3] > HH * 1.3) continue; const [x, y, zz, r] = q.p, top = HH * 1.55, L = top - y, th = c.th * (1 - q.o * .4) + .012 * Math.sin(S.time * 1.1 + c.i * 1.9), px = x, cx = px + Math.sin(th) * L, cy = top - Math.cos(th) * L, fi = q.k * 11 + 2 * Math.PI * (q.o + q.e) + c.sp + (.20 * Math.sin(S.time * .8 + c.i * 2.1) + S.px * .30) * (1 - .4 * q.o), R = M.chain(M.T(cx, cy, zz), M.Z(th), M.Y(fi)), m = M.chain(R, M.S(r)), ring = M.pt(M.chain(M.T(cx, cy, zz), M.Z(th)), [0, r * 1.17, 0]);
      const f = c.face, cell = [f % 4, f >> 2, 3, 1], peel = c.choc ? [out(prog(t, AT.gifts[0] + .045, AT.gifts[0] + .105)) * .62, .80, .60, 1] : [0, 0, 0, 0];
      E.add({cast: true, m, mesh: coinM, tex: E.white, fn: () => E.pass(P2, {uM: m, uTex: E.tex('cotton/coins'), uCell: cell, uMet: c.met, uPeel: peel}, coinM, {depth: true})}); E.add({cast: true, mesh: ringM, m: M.chain(R, M.T(0, r * 1.07, 0), M.S(r * .10)), tex: E.white, tint: [...c.met.map(Math.sqrt), 1], mat: [0, 1, 60, 1]});
      const n = 12, pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([lerp(px, ring[0], u), lerp(top, ring[1], u), zz]); } K.rope('coin' + c.i, pts, .011 + .006 * r); }
    bird(); }
};

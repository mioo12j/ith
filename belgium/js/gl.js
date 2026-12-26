/* gl.js: a small WebGL2 toolbox for the Belgium pages.
   Lit meshes with real textures, one soft shadow map, alpha-to-coverage cut-outs. No dependencies. */
export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], mad: (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
};
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const prog = (x, a, b) => clamp((x - a) / (b - a));                       // 0..1 between a and b
export const ease = t => t * t * (3 - 2 * t);
export const step = (x, a, b) => ease(prog(x, a, b));
export const out = t => 1 - Math.pow(1 - t, 3);
export const back = t => { const c = 1.35, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
export const hump = (x, a, b, c, d) => step(x, a, b) * (1 - step(x, c, d));       // up between a and b, down between c and d
/* column-major 4x4 matrices */
export const M = {
  I: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  chain: (...m) => m.reduce((a, b) => M.mul(a, b)),
  T: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
  S: (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
  X(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
  Y(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
  Z(a) { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
  basis: (x, y, z, p) => [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, p[0], p[1], p[2], 1],
  persp(f, asp, n, fr) { const t = 1 / Math.tan(f / 2), k = 1 / (n - fr); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (n + fr) * k, -1, 0, 0, 2 * n * fr * k, 0]; },
  ortho(l, r, b, t, n, f) { return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, -2 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1]; },
  look(e, c, u) { const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(u, z)), y = V.cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]; },
  pt(m, p) { const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w, (m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]) / w, w]; }
};

const HEAD = '#version 300 es\nprecision highp float; precision highp int; precision highp sampler2DShadow;\n';
export const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}
`;
const LIT_V = `
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec2 aT;
uniform mat4 uVP,uM,uLVP; uniform vec4 uUv; out vec3 vP,vN; out vec2 vT,vR; out vec4 vS;
void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=mat3(uM)*aN;vR=aT;vT=uUv.xy+aT*uUv.zw;vS=uLVP*vec4(w.xyz+normalize(vN+1e-5)*.012,1.);gl_Position=uVP*w;}`;
export const LIGHT = `
uniform vec3 uEye,uL,uLc,uAs,uAg; uniform highp sampler2DShadow uSh; uniform float uShOn,uSoft;
float shade(vec4 s){ if(uShOn<.5) return 1.; vec3 p=s.xyz/s.w*.5+.5; if(any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.)))) return 1.;
  float t=1./float(textureSize(uSh,0).x), a=0., h=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2832; vec2 r=vec2(cos(h),sin(h))*t*uSoft;
  for(int i=0;i<12;i++){ float f=float(i)+.5, d=sqrt(f/12.), k=f*2.39996; vec2 q=vec2(cos(k),sin(k))*d; a+=texture(uSh,vec3(p.xy+vec2(q.x*r.x-q.y*r.y,q.x*r.y+q.y*r.x),p.z-.0022)); } return a/12.;}
vec3 env(vec3 r){ vec3 c=mix(uAg,uAs,smoothstep(-.6,.7,r.y)); c+=uLc*pow(max(dot(r,uL),0.),18.)*1.4; c+=vec3(1.,.95,.86)*smoothstep(.72,.95,sin(r.x*2.6+r.z*1.7+.6)*.5+.5)*smoothstep(-.1,.6,r.y)*.5; return c;}
vec3 bumpN(vec3 N,vec3 P,float h,float k){vec3 dx=dFdx(P),dy=dFdy(P);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,N),r2=cross(N,dx);float d=dot(dx,r1);return normalize(abs(d)*N-k*sign(d)*(hx*r1+hy*r2)+1e-9*N);}
`;
const LIT_F = LIGHT + NOISE + `
in vec3 vP,vN; in vec2 vT,vR; in vec4 vS; uniform sampler2D uTex; uniform vec4 uTint,uMat,uFx,uWv,uMul; out vec4 o;
/* uMat: relief, sheen, gloss, metal · uFx: alpha cut, glow, opacity, translucency · uWv: threads per uv x, y, strength, reveal */
void main(){
  vec4 c=texture(uTex,vT); float a=c.a; vec3 al=c.rgb*c.rgb*uMul.rgb; al=mix(al,uTint.rgb*uTint.rgb,uTint.a);
  if(uWv.w<1.){ float row=floor(vR.y*uWv.y), r=hash(vec2(row,3.)); float e=uWv.w*1.16-.08+(r-.5)*.07; float d=e-vR.y; if(d<0.) a*=step(-d,.035*r)*step(.5,fract(vR.x*uWv.x*.5+r)); }
  if(a<uFx.x) discard;
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 V=normalize(uEye-vP);
  float h=dot(c.rgb,vec3(.3,.59,.11))*uMat.x, th=0.;
  if(uWv.z>0.){ vec2 q=vR*uWv.xy; float w=fwidth(q.x)+fwidth(q.y); float k=uWv.z*(1.-smoothstep(.25,.95,w)); float ro=floor(q.y); float rib=abs(fract(q.x*.5+.5*mod(ro,2.))*2.-1.); float ln=abs(fract(q.y)*2.-1.);
    th=k*((1.-ln*ln)*.7+(1.-rib*rib)*.5); al*=1.+k*(.5*(1.-ln*ln)-.38+.22*(hash(vec2(ro,floor(q.x*.13)))-.5)); h+=th*.22; }
  if(uMat.x+uWv.z>0.) N=bumpN(N,vP,h,.10);
  float nl=dot(N,uL), s=nl>0.?shade(vS):0.; float df=max(nl,0.)*s; float tr=uFx.w*max(-nl,0.)*.7;
  vec3 amb=mix(uAg,uAs,N.y*.5+.5); vec3 H=normalize(uL+V); float sp=pow(max(dot(N,H),0.),uMat.z)*uMat.y*(s*.9+.1);
  float fr=pow(1.-max(dot(N,V),0.),5.);
  vec3 di=al*(amb+uLc*(df+tr)); vec3 me=env(reflect(-V,N)); vec3 col=mix(di+uLc*sp+me*uMat.y*(.04+.5*fr), al*1.6*me*(.55+.6*s)+al*uLc*sp*3., uMat.w);
  col+=al*uFx.y; o=vec4(sqrt(max(col,0.)),a*uFx.z);
}`;
const SH_V = `layout(location=0) in vec3 aP; layout(location=2) in vec2 aT; uniform mat4 uVP,uM; uniform vec4 uUv; out vec2 vT; void main(){vT=uUv.xy+aT*uUv.zw;gl_Position=uVP*uM*vec4(aP,1.);}`;
const SH_F = `in vec2 vT; uniform sampler2D uTex; uniform float uCut,uMk; void main(){ vec4 t=texture(uTex,vT); if(mix(t.a,t.r,uMk)<uCut) discard; }`;

export class Engine {
  constructor(canvas, opt = {}) {
    const gl = this.gl = canvas.getContext('webgl2', {antialias: true, alpha: !!opt.alpha, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep});
    if (!gl) throw new Error('no webgl2');
    this.canvas = canvas; this.small = !!opt.small; this.base = opt.base || 'art/'; this.tx = {}; this.progs = {}; this.list = [];
    this.aniso = gl.getExtension('EXT_texture_filter_anisotropic');
    this.white = this.fromPixels(new Uint8Array([255, 255, 255, 255]), 1, 1);
    this.lit = this.program('lit', LIT_V, LIT_F); this.sh = this.program('sh', SH_V, SH_F);
    this.shSize = opt.shadow || (this.small ? 1024 : 2048);
    const t = this.shTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.shSize, this.shSize);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.shF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.shF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.light = {dir: V.norm([-.5, .8, .7]), col: [1.6, 1.5, 1.3], sky: [.35, .36, .4], ground: [.14, .11, .09]}; this.LVP = M.I(); this.shOn = 0;
    this.quad = this.plane(1, 1); this.full = this.mesh([-1, -1, 0, 0, 0, 1, 0, 0, 3, -1, 0, 0, 0, 1, 2, 0, -1, 3, 0, 0, 0, 1, 0, 2], [0, 1, 2]);
  }
  program(name, vs, fs) {
    if (this.progs[name]) return this.progs[name]; const gl = this.gl;
    const mk = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, HEAD + s); gl.compileShader(o); return o; };
    const p = gl.createProgram(), a = mk(gl.VERTEX_SHADER, vs), b = mk(gl.FRAGMENT_SHADER, fs); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(name + ': ' + (gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + (gl.getProgramInfoLog(p) || ''));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const f = gl.getActiveUniform(p, i), k = f.name.replace('[0]', ''); u[k] = {loc: gl.getUniformLocation(p, f.name), type: f.type, size: f.size}; }
    return this.progs[name] = {p, u, name};
  }
  use(P, vals) { const gl = this.gl; if (this.cur !== P) { gl.useProgram(P.p); this.cur = P; } let unit = 0; for (const k in vals) { const f = P.u[k]; if (!f) continue; const v = vals[k];
      switch (f.type) { case gl.FLOAT: f.size > 1 ? gl.uniform1fv(f.loc, v) : gl.uniform1f(f.loc, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(f.loc, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(f.loc, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(f.loc, v); break;
        case gl.FLOAT_MAT4: gl.uniformMatrix4fv(f.loc, false, v); break; case gl.FLOAT_MAT3: gl.uniformMatrix3fv(f.loc, false, v); break; case gl.INT: gl.uniform1i(f.loc, v); break; case gl.SAMPLER_2D: gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, (v && v.t) || this.white.t); gl.uniform1i(f.loc, unit++); break;
        case gl.SAMPLER_2D_SHADOW: gl.activeTexture(gl.TEXTURE0 + 7); gl.bindTexture(gl.TEXTURE_2D, v); gl.uniform1i(f.loc, 7); break; } } }
  /* ---- textures ---- */
  setup(t, w, h, o = {}) { const gl = this.gl; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, o.repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (o.nomip) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); else { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (this.aniso) gl.texParameterf(gl.TEXTURE_2D, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, this.small ? 2 : 8); } return {t, w, h}; }
  fromPixels(px, w, h, o) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); return this.setup(t, w, h, {nomip: w < 2, ...o}); }
  fromCanvas(c, o, old) { const gl = this.gl, t = old ? old.t : gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); return this.setup(t, c.width, c.height, o); }
  load(name, o = {}) {
    if (this.tx[name]) return this.tx[name].ready; const e = this.tx[name] = {t: null, w: 1, h: 1};
    return e.ready = (async () => { const url = this.base + (this.small && !o.same ? 'm/' : '') + name + '.webp'; for (let k = 0; ; k++) try { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); const b = await r.blob(), im = await createImageBitmap(b, {premultiplyAlpha: 'none', colorSpaceConversion: 'none'}); Object.assign(e, this.fromCanvas(im, o)); im.close && im.close(); return e; } catch (x) { if (k > 1) throw x; await new Promise(r => setTimeout(r, 600)); } })();
  }
  tex(name) { return this.tx[name] || this.white; }
  /* ---- geometry: x y z · nx ny nz · u v ---- */
  mesh(v, idx, dyn) { const gl = this.gl, a = gl.createVertexArray(), b = gl.createBuffer(), i = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, v instanceof Float32Array ? v : new Float32Array(v), dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    [[3, 0], [3, 12], [2, 24]].forEach(([n, o], k) => { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, n, gl.FLOAT, false, 32, o); }); const big = v.length / 8 > 65535; gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, big ? new Uint32Array(idx) : new Uint16Array(idx), gl.STATIC_DRAW); gl.bindVertexArray(null); return {a, b, n: idx.length, ty: big ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT}; }
  update(m, v) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, v); }
  /* grid(f, nu, nv): any surface p = f(u,v); normals by differences; v runs up the picture */
  grid(f, nu, nv, dyn) { const v = this.gridData(f, nu, nv), idx = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); } const m = this.mesh(v, idx, dyn); m.nu = nu; m.nv = nv; return m; }
  gridData(f, nu, nv, o) { const W = nu + 1; o = o || new Float32Array(W * (nv + 1) * 8); const e = 1e-3; let k = 0; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, w = j / nv, p = f(u, w), a = V.sub(f(Math.min(1, u + e), w), f(Math.max(0, u - e), w)), b = V.sub(f(u, Math.min(1, w + e)), f(u, Math.max(0, w - e))), n = V.norm(V.cross(a, b)); o[k++] = p[0]; o[k++] = p[1]; o[k++] = p[2]; o[k++] = n[0]; o[k++] = n[1]; o[k++] = n[2]; o[k++] = u; o[k++] = 1 - w; } return o; }
  plane(w, h, nu = 1, nv = 1) { return this.grid((u, v) => [(u - .5) * w, (v - .5) * h, 0], nu, nv); }
  box(w, h, d, uvs) { const v = [], idx = [], f = [[[0, 0, 1], [1, 0, 0], [0, 1, 0], w, h, d], [[0, 0, -1], [-1, 0, 0], [0, 1, 0], w, h, d], [[1, 0, 0], [0, 0, -1], [0, 1, 0], d, h, w], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], d, h, w], [[0, 1, 0], [1, 0, 0], [0, 0, -1], w, d, h], [[0, -1, 0], [1, 0, 0], [0, 0, 1], w, d, h]];
    f.forEach(([n, a, b, sa, sb, sn], q) => { const s = v.length / 8, r = uvs && uvs[q] || [0, 0, 1, 1]; for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const p = V.add(V.add(V.mul(n, sn / 2), V.mul(a, (x - .5) * sa)), V.mul(b, (y - .5) * sb)); v.push(...p, ...n, r[0] + x * r[2], r[1] + (1 - y) * r[3]); } idx.push(s, s + 1, s + 2, s, s + 2, s + 3); }); return this.mesh(v, idx); }
  /* lathe: profile [[r,y],…] turned round the y axis */
  lathe(pr, n = 48, a0 = 0, a1 = Math.PI * 2) { const L = [0]; for (let i = 1; i < pr.length; i++) L.push(L[i - 1] + Math.hypot(pr[i][0] - pr[i - 1][0], pr[i][1] - pr[i - 1][1])); const T = L[L.length - 1], v = [], idx = [];
    for (let j = 0; j < pr.length; j++) { const p = pr[Math.max(0, j - 1)], q = pr[Math.min(pr.length - 1, j + 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), c = Math.cos(a), s = Math.sin(a); v.push(pr[j][0] * s, pr[j][1], pr[j][0] * c, dy / l * s, -dx / l, dy / l * c, i / n, 1 - L[j] / T); } }
    for (let j = 0; j < pr.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1; idx.push(a, b, c + 1, a, c + 1, c); } return this.mesh(v, idx); }
  /* ---- a frame ---- */
  begin(cam, light, sh) { this.list.length = 0; this.cam = cam; Object.assign(this.light, light || {}); this.shBox = sh || null; }
  add(c) { this.list.push(c); return c; }
  common() { const L = this.light; return {uVP: this.VP, uEye: this.cam.eye, uL: L.dir, uLc: L.col, uAs: L.sky, uAg: L.ground, uLVP: this.LVP, uSh: this.shTex, uShOn: this.shOn, uSoft: (L.soft ?? 5) * this.shSize / 2048}; }
  view(w, h) { const c = this.cam; this.asp = w / h; this.VP = M.mul(M.persp(c.fov, w / h, c.near || .05, c.far || 60), M.look(c.eye, c.at, c.up || [0, 1, 0])); return this.VP; }
  flush() {
    const gl = this.gl, B = this.shBox; this.shOn = B ? 1 : 0;
    if (B) { const e = V.mad(B.c, this.light.dir, B.r * 2.2), up = Math.abs(this.light.dir[1]) > .95 ? [0, 0, 1] : [0, 1, 0]; this.LVP = M.mul(M.ortho(-B.r, B.r, -B.r, B.r, .1, B.r * 4.6), M.look(e, B.c, up));
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.shF); gl.viewport(0, 0, this.shSize, this.shSize); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
      this.use(this.sh, {uVP: this.LVP}); for (const c of this.list) if (c.cast) { if (c.shadow) { c.shadow(this); this.use(this.sh, {uVP: this.LVP}); continue; } this.use(this.sh, {uM: c.m, uTex: c.tex, uUv: c.uv || [0, 0, 1, 1], uCut: c.cut || 0, uMk: 0}); gl.bindVertexArray(c.mesh.a); gl.drawElements(gl.TRIANGLES, c.mesh.n, c.mesh.ty, 0); }
      gl.disable(gl.POLYGON_OFFSET_FILL); this.bind(); }
    this.use(this.lit, this.common());
    for (const c of this.list) { if (c.fn) { c.fn(this); this.use(this.lit, this.common()); continue; } this.drawLit(c); }
    gl.depthMask(true); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); this.list.length = 0;
  }
  drawLit(c) { const gl = this.gl, k = c.op === undefined ? 1 : c.op; if (k <= .003) return; const blend = c.blend || k < 1; if (blend) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, c.glow2 ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); } else { gl.disable(gl.BLEND); c.cut ? gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE) : gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); }
    c.nodepth ? gl.disable(gl.DEPTH_TEST) : gl.enable(gl.DEPTH_TEST); gl.depthMask(!c.nowrite && !c.nodepth);
    this.use(this.lit, {uM: c.m || M.I(), uTex: c.tex, uUv: c.uv || [0, 0, 1, 1], uTint: c.tint || [0, 0, 0, 0], uMul: c.mul || [1, 1, 1, 1], uMat: c.mat || [0, 0, 20, 0], uFx: [c.cut ? c.cut * .25 : 0, c.glow || 0, k, c.thin || 0], uWv: c.weave || [1, 1, 0, 1], uShOn: c.noshade ? 0 : this.shOn});
    gl.bindVertexArray(c.mesh.a); gl.drawElements(gl.TRIANGLES, c.mesh.n, c.mesh.ty, 0); }
  /* a full-screen pass or any mesh with its own program */
  pass(P, vals, mesh, st = {}) { const gl = this.gl; if (st.mul) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.DST_COLOR, gl.ZERO, gl.ZERO, gl.ONE); } else if (st.blend) { gl.enable(gl.BLEND); gl.blendFuncSeparate(st.add ? gl.ONE : gl.SRC_ALPHA, st.add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); } else gl.disable(gl.BLEND); st.a2c ? gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE) : gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    st.depth ? gl.enable(gl.DEPTH_TEST) : gl.disable(gl.DEPTH_TEST); gl.depthMask(!!st.depth && !st.nowrite); this.use(P, {...this.common(), ...vals}); mesh = mesh || this.full; gl.bindVertexArray(mesh.a); if (st.inst) gl.drawElementsInstanced(gl.TRIANGLES, mesh.n, mesh.ty, 0, st.inst); else gl.drawElements(gl.TRIANGLES, mesh.n, mesh.ty, 0); }
  bind(t) { if (t !== undefined) this.target = t; const gl = this.gl, g = this.target; gl.bindFramebuffer(gl.FRAMEBUFFER, g ? g.f : null); gl.viewport(0, 0, g ? g.w : this.canvas.width, g ? g.h : this.canvas.height); }
  /* an off-screen canvas with smooth edges; resolve() turns it into a texture */
  makeTarget(w, h, old) { const gl = this.gl; if (old && old.w === w && old.h === h) return old; if (old) { gl.deleteTexture(old.t); gl.deleteRenderbuffer(old.c); gl.deleteRenderbuffer(old.d); gl.deleteFramebuffer(old.f); gl.deleteFramebuffer(old.r); }
    const s = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), o = {w, h, f: gl.createFramebuffer(), r: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer(), t: gl.createTexture()};
    gl.bindRenderbuffer(gl.RENDERBUFFER, o.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.RGBA8, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, o.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, o.c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, o.d);
    gl.bindTexture(gl.TEXTURE_2D, o.t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, o.r); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return o; }
  resolve(o) { const gl = this.gl; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, o.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, o.r); gl.blitFramebuffer(0, 0, o.w, o.h, 0, 0, o.w, o.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  /* mitred moulding round a rectangle; profile [[out, up], ...]; u runs along the wood in units, v across it */
  frame(w, h, pr) { const v = [], idx = [], L = [0]; for (let i = 1; i < pr.length; i++) L.push(L[i - 1] + Math.hypot(pr[i][0] - pr[i - 1][0], pr[i][1] - pr[i - 1][1])); const T = L[L.length - 1], S = [[[1, 0], [0, -1], w, h], [[0, 1], [1, 0], h, w], [[-1, 0], [0, 1], w, h], [[0, -1], [-1, 0], h, w]];
    for (const [d, o, l, g] of S) { const s = v.length / 8; for (let j = 0; j < pr.length; j++) { const p = pr[Math.max(0, j - 1)], q = pr[Math.min(pr.length - 1, j + 1)], dx = q[0] - p[0], dy = q[1] - p[1], k = Math.hypot(dx, dy) || 1, n = [o[0] * -dy / k, o[1] * -dy / k, dx / k], e = l / 2 + pr[j][0]; for (const a of [-1, 1]) v.push(d[0] * a * e + o[0] * (g / 2 + pr[j][0]), d[1] * a * e + o[1] * (g / 2 + pr[j][0]), pr[j][1], n[0], n[1], n[2], a * e, L[j] / T); }
      for (let j = 0; j < pr.length - 1; j++) { const a = s + j * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); } } return this.mesh(v, idx); }
  clear(r = 0, g = 0, b = 0) { const gl = this.gl; gl.depthMask(true); gl.clearColor(r, g, b, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
}

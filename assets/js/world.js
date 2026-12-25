/* Inspire Talent Hub: the block world.
   A small WebGL2 renderer written for this site. No libraries.
   Faces are instanced quads with light baked in; the sun and its shadows are live. */
const DIRS = [[0,0,-1, 0,1,0, 1,0,0],[0,0,1, 0,1,0, -1,0,0],[1,0,0, 0,0,-1, 0,1,0],[1,0,0, 0,0,1, 0,-1,0],[1,0,0, 0,1,0, 0,0,1],[-1,0,0, 0,1,0, 0,0,-1],[1,0,1, 0,1,0, 0,1,0],[-1,0,1, 0,1,0, 0,1,0]];
const v3 = k => 'vec3[8](' + DIRS.map(d => `vec3(${d.slice(k, k + 3).map(n => n + '.').join()})`).join() + ')';
export const lin = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); };
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const mix3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/* ---- 4x4 matrices, column major ---- */
export const M = {
  id: () => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1],
  mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c*4+r] = a[r]*b[c*4] + a[4+r]*b[c*4+1] + a[8+r]*b[c*4+2] + a[12+r]*b[c*4+3]; return o; },
  t: (x, y, z) => [1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1],
  s: (x, y = x, z = x) => [x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1],
  rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; },
  ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; },
  rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]; },
  chain: (...m) => m.reduce(M.mul),
  about(p, m) { return M.chain(M.t(...p), m, M.t(-p[0], -p[1], -p[2])); },
  persp(fy, asp, n, f) { const k = 1 / Math.tan(fy / 2); return [k/asp,0,0,0, 0,k,0,0, 0,0,(f+n)/(n-f),-1, 0,0,2*f*n/(n-f),0]; },
  ortho(r, n, f) { return [1/r,0,0,0, 0,1/r,0,0, 0,0,2/(n-f),0, 0,0,(f+n)/(n-f),1]; },
  look(e, t, roll = 0) { let f = nrm(sub(t, e)), u = [Math.sin(roll), Math.cos(roll), 0], r = nrm(crs(f, u)); u = crs(r, f); return [r[0],u[0],-f[0],0, r[1],u[1],-f[1],0, r[2],u[2],-f[2],0, -dot(r,e),-dot(u,e),dot(f,e),1]; },
  basis(x, y, z, p) { return [...x, 0, ...y, 0, ...z, 0, ...p, 1]; },
  pt: (m, p) => [0, 1, 2].map(i => m[i]*p[0] + m[4+i]*p[1] + m[8+i]*p[2] + m[12+i]),
};
export const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], add = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]], mul = (a, k) => [a[0]*k, a[1]*k, a[2]*k];
export const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2], crs = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], nrm = a => { const l = Math.hypot(...a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };

/* ---- shaders ---- */
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray; precision highp sampler2DShadow;
#define saturate(x) clamp(x,0.,1.)
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
vec3 h13(float p){vec3 q=fract(vec3(p)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xxy+q.yzz)*q.zyx);}`;
const VCOM = `uniform mat4 uVP,uM; uniform vec4 uBuild; uniform float uT; uniform vec3 uWind; uniform sampler2D uPal;
flat out uint vF; flat out float vLay,vG; flat out vec3 vTint,vN,vNl,vCb,vCg; flat out vec4 vSk,vBn,vGl; flat out vec2 vSz; flat out vec4 vUr; out vec2 vUv,vQ; centroid out vec3 vP; out vec3 vW;
vec3 c565(uint c){return vec3(float(c>>11)/31.,float((c>>5)&63u)/63.,float(c&31u)/31.);}
float back(float x){float c=1.35;return 1.+(c+1.)*pow(x-1.,3.)+c*pow(x-1.,2.);}
// blocks fly in and settle: uBuild = progress, wave origin x/z, ground height
vec3 build(vec3 p,vec3 c){ if(uBuild.x>=1.)return p; float h=h31(floor(c)+7.),d=length((c-vec3(uBuild.y,uBuild.w,uBuild.z))*vec3(1.,.55,1.))/90.; float t=saturate((uBuild.x*1.75-d-h*.16)/.42); if(t<=0.)return vec3(0.,-999.,0.);
  float e=back(t),u=1.-e; float up=c.y>uBuild.w?1.:-1.; vec3 q=(p-c)*smoothstep(0.,.5,t); float a=u*(h-.5)*7.,s=sin(a),k=cos(a); q=vec3(k*q.x-s*q.y,s*q.x+k*q.y,q.z); s=sin(a*.7);k=cos(a*.7);q=vec3(k*q.x-s*q.z,q.y,s*q.x+k*q.z); return c+q+vec3((h-.5)*10.*u,up*(9.+h*16.)*u,(h31(c.zxy)-.5)*8.*u); }`;
const VFACE = VCOM + `
layout(location=0) in ivec3 aP; layout(location=1) in uvec2 aD; layout(location=2) in uvec4 aS; layout(location=3) in uvec4 aL; layout(location=4) in vec4 aSk; layout(location=5) in vec4 aBn; layout(location=6) in vec4 aGl; layout(location=7) in uvec2 aC;
const vec3 U[8]=${v3(0)},V[8]=${v3(3)},N[8]=${v3(6)};
void main(){ int d=int(aD.x); vF=aD.y; vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vSz=vec2(aS.xy); vec2 sz=vSz/16.; vec3 o=vec3(aP)/16.; vec3 p=o+U[d]*q.x*sz.x+V[d]*q.y*sz.y; vNl=N[d];
  vec3 mid=o+U[d]*sz.x*.5+V[d]*sz.y*.5; vec3 c=floor(mid-vNl*.03)+.5; vP=p; vQ=q; vec3 b=build(p,c);
  if((vF&4u)>0u){ float w=d<6||(vF&32u)>0u?.55:q.y*q.y; vec3 s=vec3(sin(uT*1.7+c.x*.7+c.z*.4),0.,cos(uT*1.3+c.z*.8))*.055+uWind*.05*(1.+sin(uT*.9+c.x*.21+c.z*.17)); if((vF&32u)>0u)s=s*.8+vec3(0.,sin(uT*1.9+c.x*1.7+c.y)*.035,0.); b+=s*w; }
  vec2 t=vec2(float(aS.z)+q.x*vSz.x,float(aS.w)+(1.-q.y)*vSz.y)/16.; vUr=vec4(vec2(aS.zw),vec2(aS.zw)+vSz)/16.; if((vF&64u)>0u){t=t.yx;vUr=vUr.yxwz;} vUv=t; vLay=float(aL.x); vG=float(aL.z); vTint=texelFetch(uPal,ivec2(int(aL.y),0),0).rgb; vSk=aSk*4.0476;vBn=aBn*4.0476;vGl=aGl*4.0476; vCb=c565(aC.x);vCg=c565(aC.y);
  vN=normalize(mat3(uM)*vNl); vec4 w=uM*vec4(b,1.); vW=w.xyz; gl_Position=uVP*w; }`;
const VQUAD = VCOM + `
layout(location=0) in vec3 aO; layout(location=1) in vec3 aU; layout(location=2) in vec3 aV; layout(location=3) in uvec4 aL; layout(location=4) in vec4 aSk; layout(location=5) in vec4 aBn; layout(location=6) in vec4 aGl; layout(location=7) in uvec2 aC; layout(location=8) in uvec4 aT;
void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vec3 o=aO/128.,eu=aU/1024.,ev=aV/1024.; vec3 p=o+eu*q.x+ev*q.y; vF=aL.z; vNl=normalize(cross(eu,ev)); vec3 c=o+(eu+ev)*.5; vP=p; vQ=q; vSz=vec2(aT.zw); vec3 b=build(p,floor(c)+.5);
  if((vF&4u)>0u) b+=(vec3(sin(uT*2.1+p.x*1.3+p.z),sin(uT*2.7+p.x*2.1)*.6,cos(uT*1.8+p.z*1.7))*.07+uWind*.08)*((vF&32u)>0u?1.:1.-q.y);
  vUr=vec4(vec2(aT.xy),vec2(aT.xy)+vSz)/16.; vUv=(vec2(aT.xy)+vec2(q.x,1.-q.y)*vSz)/16.; vLay=float(aL.x); vG=float(aL.w); vTint=texelFetch(uPal,ivec2(int(aL.y),0),0).rgb; vSk=aSk*4.0476;vBn=aBn*4.0476;vGl=aGl*4.0476; vCb=c565(aC.x);vCg=c565(aC.y); vN=normalize(mat3(uM)*vNl); vec4 w=uM*vec4(b,1.); vW=w.xyz; gl_Position=uVP*w; }`;
const SKYF = `uniform vec3 uSun,uSunC,uZen,uMid,uHor,uLow,uGlowC; uniform vec4 uSky; // stars, disc, glow, moon
vec3 sky(vec3 d){ float y=d.y; vec3 c=y>0.?mix(mix(uHor,uMid,smoothstep(-.03,.09,y)),uZen,smoothstep(.05,.42,y)):mix(uHor,uLow,smoothstep(-.02,-.26,y)); float s=max(dot(d,uSun),0.); c+=uGlowC*(pow(s,6.)*.38+pow(s,48.)*.55)*uSky.z; return c; }`;
const FLIT = SKYF + `
flat in uint vF; flat in float vLay,vG; flat in vec3 vTint,vN,vNl,vCb,vCg; flat in vec4 vSk,vBn,vGl; flat in vec2 vSz; flat in vec4 vUr; in vec2 vUv,vQ; centroid in vec3 vP; in vec3 vW;
uniform mat4 uM,uLight; uniform sampler2DArray uTex; uniform sampler2DShadow uSh; uniform vec3 uEye,uAmbT,uAmbH,uAmbB; uniform vec4 uK; uniform vec4 uFog,uFocus; uniform float uT,uFr,uDirt,uShOn; uniform vec4 uPL[4]; uniform vec3 uPC[4]; uniform vec4 uMood; uniform vec2 uFade; uniform float uPaint;
out vec4 o;
vec4 tex(vec2 uv,float l,vec2 gx,vec2 gy){ vec2 p=fract(uv)*16.; vec2 w=clamp((abs(gx)+abs(gy))*16.,1e-4,1.); vec2 s=floor(p+.5); p=s+clamp((p-s)/w,-.5,.5); return textureGrad(uTex,vec3(p/16.,l),gx,gy); }
float leafy(float s){return (vF&32u)>0u?.46+.54*s:.09+.91*s;}
float lerp4(vec4 c,vec2 q){return mix(mix(c.x,c.y,q.x),mix(c.z,c.w,q.x),q.y);}
void main(){ bool cut=vG==0.; vec2 gx=dFdx(vUv),gy=dFdy(vUv); vec2 uv=clamp(vUv,vUr.xy+5e-4,vUr.zw-5e-4),uf=uv; vec3 cell=floor(vP-vNl*.03); float h=h31(cell+3.);
  bool liq=(vF&8u)>0u,fall=(vF&16u)>0u; if((vF&1u)>0u){ vec2 f=fract(uv); if(abs(vNl.y)>.5&&h>.5)f=f.yx; if(fract(h*7.)>.5)f.x=1.-f.x; if(abs(vNl.y)>.5&&fract(h*13.)>.5)f.y=1.-f.y; uv=f; }
  if(fall)uv.y-=floor(uT*22.)/16.; if(liq)uv+=floor(vec2(sin(uT*.35+cell.z*.3)*3.,uT*1.6+sin(uT*.6+cell.x*.4)*2.))/16.;
  vec4 t=tex(uv,vLay,gx,gy); vec3 al; if((vF&2u)>0u){ vec4 d=tex(uv,uDirt,gx,gy),f=tex(uf,uFr,gx,gy); al=mix(d.rgb,f.rgb*vTint,f.a); } else { if(t.a<.5)discard; al=t.rgb*vTint; }
  al*=1.+(h-.5)*.075;
  vec2 lq=(floor(vQ*vSz+1e-3)+.5)/vSz; lq=clamp(lq,0.,1.); float sk=lerp4(vSk,lq),bn=lerp4(vBn,lq),gl=lerp4(vGl,lq); sk*=sk*1.05; sk=leafy(sk); bn*=bn*1.6; gl*=gl*4.;
  vec3 N=vN; vec3 sp=mix((floor(vP*16.+vNl*.01)+.5)/16.,vP,min(vec3(1.),abs(vNl)*(max(abs(vNl.x),max(abs(vNl.y),abs(vNl.z)))>.99?1.:9.))); vec3 wp=(uM*vec4(sp,1.)).xyz;
  float ndl=dot(N,uSun); bool leaf=(vF&32u)>0u; float lam=leaf?saturate(ndl*.62+.38):max(ndl,0.); float sh=1.;
  if(uShOn>.5&&lam>0.){ vec4 s=uLight*vec4(wp+N*(leaf?.16:.045),1.); vec3 c=s.xyz*.5+.5; if(all(greaterThan(c,vec3(.002)))&&all(lessThan(c,vec3(.998)))){ float e=1.2/float(textureSize(uSh,0).x); c.z-=.0006; sh=.25*(texture(uSh,c+vec3(-e,-e,0.))+texture(uSh,c+vec3(e,-e,0.))+texture(uSh,c+vec3(-e,e,0.))+texture(uSh,c+vec3(e,e,0.))); vec2 g=smoothstep(.96,1.,abs(s.xy)); sh=mix(sh,1.,max(g.x,g.y)); } else sh=smoothstep(.2,.7,sk); }
  vec3 amb=N.y>0.?mix(uAmbH,uAmbT,N.y):mix(uAmbH,uAmbB,-N.y); vec3 L=uSunC*lam*sh+amb*sk*uK.x+vCb*bn*uK.y+vCg*gl*uK.z;
  for(int i=0;i<4;i++){ vec3 d=uPL[i].xyz-wp; float dd=dot(d,d),R=uPL[i].w; if(dd<R*R*6.){ float a=max(0.,1.-dd/(R*R*6.)); L+=uPC[i]*(.3+.7*saturate(dot(N,normalize(d))))*a*a/(1.+dd/(R*R)*3.); } }
  vec3 c=al*L; vec3 V=vW-uEye; float dist=length(V); V/=dist; float a=1.;
  if(vG>0.){ float l=max(al.r,max(al.g,al.b)); float p=vG==2.?.55+.45*sin(uT*3.-(vP.x+vP.z)*.9-vP.y*1.3):1.; c+=al*smoothstep(.32,.9,l)*uK.w*(vG==1.?.8:vG==2.?2.6*p:2.4); }
  if(liq&&vG==0.){ float fr=pow(1.-saturate(dot(-V,N)),3.); vec3 r=reflect(V,vec3(0.,1.,0.)); vec2 sc=floor(vP.xz*16.); float tw=step(.985,h31(vec3(sc,floor(uT*3.+h31(vec3(sc,1.))*4.)))); c=mix(c,sky(normalize(vec3(r.x,abs(r.y)+.05,r.z))),(.18+.62*fr)*(N.y>.5?1.:.25)*(vLay==uPaint?.45:1.)); c+=uSunC*tw*sh*(N.y>.5?.9:0.); a=N.y>.5?.86:.8; }
  if(fall){ c+=al*uAmbT*.35; a=vLay==uPaint+1.?.985:.9; }
  if(leaf)c+=al*uSunC*sh*.10*pow(saturate(dot(V,uSun)),2.);
  c=mix(c,vec3(dot(c,vec3(.3,.6,.1))),uMood.x);
  float f=1.-exp(-pow(max(0.,dist-uFog.y)*uFog.x,1.35)); f=max(f,uFog.z*smoothstep(uFog.w,uFog.w-26.,vW.y)); vec3 fc=sky(V); c=mix(c,fc,saturate(f));
  float coc=saturate(abs(dist-uFocus.x)/uFocus.y-uFocus.z); if(dist>uFocus.x)coc*=uFocus.w;
  c*=uFade.x; o=vec4(c,a<1.?a:max(coc,uFade.y)); }`;
const FSHAD = `flat in uint vF; flat in float vLay,vG; flat in vec3 vTint,vN,vNl,vCb,vCg; flat in vec4 vSk,vBn,vGl; flat in vec2 vSz; flat in vec4 vUr; in vec2 vUv,vQ; centroid in vec3 vP; in vec3 vW; uniform sampler2DArray uTex; void main(){ if((vF&2u)==0u&&texture(uTex,vec3(fract(vUv),vLay)).a<.5)discard; }`;
const VTRI = `out vec2 vUv; void main(){ vUv=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(vUv*2.-1.,1.,1.); }`;
const FSKY = SKYF + `in vec2 vUv; uniform mat4 uInv; uniform vec3 uEye; uniform float uT; uniform vec2 uFade; out vec4 o;
void main(){ vec4 q=uInv*vec4(vUv*2.-1.,1.,1.); vec3 d=normalize(q.xyz/q.w-uEye); vec3 c=sky(d); vec3 r=normalize(cross(vec3(0.,1.,0.),uSun)),u=cross(uSun,r); float w=dot(d,uSun); vec2 s=vec2(dot(d,r),dot(d,u))/max(w,1e-3); float m=max(abs(s.x),abs(s.y));
  if(w>0.&&m<uSky.y){ vec2 k=floor((s/uSky.y*.5+.5)*8.); vec3 dc=uSky.w>.5?vec3(1.5,1.6,1.9)*(((k.x==2.&&k.y==5.)||(k.x==5.&&k.y==2.)||(k.x==5.&&k.y==5.)||(k.x==3.&&k.y==3.))?.72:1.):uSunC*1.1+vec3(1.2,.9,.5)+(m<uSky.y*.72?vec3(1.):vec3(0.)); c=mix(c,dc,smoothstep(-.12,.02,d.y)); }
  if(uSky.x>0.&&d.y>0.){ vec3 a=abs(d); vec3 g=d/max(a.x,max(a.y,a.z))*70.; vec3 i=floor(g); float n=h31(i+11.); if(n>.985){ vec3 f=abs(fract(g)-.5); float sz=.10+.22*fract(n*913.); if(max(f.x,max(f.y,f.z)*0.+max(f.y,0.))<9.){ vec3 e=abs(g-(i+.5)); float mm=max(e.x,max(e.y,e.z)); vec3 ax=step(vec3(.999),a/max(a.x,max(a.y,a.z))); vec3 e2=e*(1.-ax); if(max(e2.x,max(e2.y,e2.z))<sz) c+=uSky.x*(.5+.45*sin(uT*1.5+n*4000.))*mix(vec3(.75,.85,1.),vec3(1.,.85,.8),fract(n*371.))*smoothstep(.02,.35,d.y)*1.2; } } }
  o=vec4(c*uFade.x,uSky.w<0.?0.:.55); }`;
/* loose cubes: lettering, steam, sparks, confetti, fireflies */
const VCUBE = `layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; layout(location=2) in vec4 aR; layout(location=3) in vec4 aS; uniform mat4 uVP; out vec3 vN,vW,vL; out vec4 vC; flat out float vE,vK;
const vec3 F[6]=vec3[6](vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1));
void main(){ int f=gl_VertexID/6,k=gl_VertexID%6; vec3 n=F[f],u=n.yzx,v=cross(n,u); vec2 q=vec2(k==1||k==2||k==4?1.:-1.,k==2||k==4||k==5?1.:-1.); vec3 p=(n+u*q.x+v*q.y)*.5; float a=aR.x,b=aR.y; mat3 A=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a)),B=mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b)); vL=p; p=A*B*(p*aS.xyz); vN=A*B*n; vW=aP.xyz+p*aP.w; vC=aC; vE=aR.z; vK=aS.w+fract(aP.x*7.13+aP.y*3.7)*.5; gl_Position=uVP*vec4(vW,1.); }`;
const FCUBE = SKYF + `in vec3 vN,vW,vL; in vec4 vC; flat in float vE,vK; uniform vec3 uEye,uAmbT,uAmbH,uAmbB; uniform vec4 uFog,uK; uniform vec2 uFade; out vec4 o; void main(){ vec3 N=normalize(vN); vec3 amb=N.y>0.?mix(uAmbH,uAmbT,N.y):mix(uAmbH,uAmbB,-N.y); vec3 al=vC.rgb; if(vK>=1.){ vec3 g=floor((vL+.5)*7.999); al*=1.+(h31(g+vK*91.)-.5)*.10; vec3 e=abs(vL); vec3 m=step(e,vec3(.4999)); vec3 q=vec3(e.x*m.x,e.y*m.y,e.z*m.z); if(max(q.x,max(q.y,q.z))>.44)al*=1.08; }
 vec3 c=al*(uSunC*max(dot(N,uSun)*.62+.38,0.)*.8+amb*uK.x); c=mix(c,vC.rgb*3.2,vE); vec3 V=vW-uEye; float d=length(V); float f=(1.-exp(-pow(max(0.,d-uFog.y)*uFog.x,1.35)))*(1.-vE*.7); c=mix(c,sky(V/d),saturate(f)); o=vec4(c*uFade.x,vC.a); }`;
const FNONE = `void main(){}`;
/* the same colour finish as the last pass below, done per surface: used when the scene is drawn straight to the screen */
const DIRECT = `
uniform float uDirect; uniform vec3 uFin,uLiftD; vec3 toneD(vec3 c){ float x=min(c.r,min(c.g,c.b)); float off=x<.08?x-6.25*x*x:.04; c-=off; float p=max(c.r,max(c.g,c.b)); const float s=.74; if(p<s)return c; float d=1.-s; float n=1.-d*d/(p+d-s); c*=n/p; float g=1.-1./(.13*(p-n)+1.); return mix(c,vec3(n),g); }
void main(){ scene(); if(uDirect>.5){ vec3 c=pow(toneD(max(o.rgb*uFin.x,0.)),vec3(1./2.2)); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uFin.y); c=(c-.5)*uFin.z+.5; o.rgb=clamp(c+uLiftD*(1.-l)*(1.-l),0.,1.); } }`;
const direct = f => f.replace('void main()', 'void scene()') + DIRECT;
/* petals: an endless drift that travels with the camera. The same trick, stretched and hurried, makes rain (a negative size asks for it) */
const VPETAL = `uniform mat4 uVP; uniform vec3 uEye,uBox,uFwd; uniform float uT; uniform vec4 uP; out vec2 vQ; flat out float vH; out float vD;
void main(){ float i=float(gl_InstanceID); vec3 r=h13(i+1.),r2=h13(i+77.); vH=r2.x; vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vQ=q;
 if(uP.w<0.){ vec3 v=vec3(uP.x,-uP.y,uP.z)*(.86+.28*r2.y),c=uEye+uFwd*uBox.z*.5,p=mod(r*uBox+v*uT-c,uBox)-uBox*.5+c,d=normalize(v),s=normalize(cross(d,uEye-p)); vD=length(p-uEye); vH=-1.-r2.x; vec2 k=(q-.5)*vec2(.055,1.7)*-uP.w; gl_Position=uVP*vec4(p+s*k.x*max(1.,vD*.022)+d*k.y,1.); return; }
 float sp=.55+.9*r2.y; vec3 v=vec3(uP.x,-uP.y,uP.z)*sp; vec3 p=r*uBox+v*uT+vec3(sin(uT*.9*sp+i)*1.1,sin(uT*1.3+i*2.)*.35,cos(uT*.7*sp+i*1.7)*1.1); vec3 c=uEye+uFwd*uBox.z*.46; p=mod(p-c,uBox)-uBox*.5+c; vD=length(p-uEye); float a=uT*(1.2+2.2*r2.z)+i,b=uT*(.8+1.6*r.x)+i*3.; vec2 k=(q-.5)*uP.w*(.65+.7*r.z); vec3 X=vec3(cos(a),sin(b)*.5,sin(a)),Y=normalize(vec3(-sin(a)*sin(b),cos(b),cos(a)*sin(b))); gl_Position=uVP*vec4(p+X*k.x+Y*k.y,1.); }`;
const FPETAL = `in vec2 vQ; flat in float vH; in float vD; uniform vec3 uA,uB,uL; uniform vec4 uFocus; uniform vec2 uFade; out vec4 o; void main(){ if(vH<0.){ o=vec4(mix(uA,uB,-1.-vH)*uL*uFade.x,(.28+.34*vQ.y)*saturate((vD-4.)*.1)); return; } vec2 c=floor(vQ*5.); float m=1.; if((c.x==0.||c.x==4.)&&(c.y==0.||c.y==4.))m=0.; if(c.y==4.&&c.x==2.)m=0.; if(c.y==0.&&c.x!=2.)m=0.; if(m<.5)discard; vec3 k=mix(uA,uB,fract(vH*7.)); k*=1.-.16*step(c.x+c.y,3.); o=vec4(k*uL*uFade.x,saturate((vD-1.5)*.7)); }`;
const FDOWN = `in vec2 vUv; uniform sampler2D uS; uniform vec2 uPx; uniform float uFirst; out vec4 o; vec4 s(float x,float y){return min(texture(uS,vUv+uPx*vec2(x,y)),vec4(14.));} void main(){ vec4 a=s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.),b=s(-2.,-2.)+s(2.,-2.)+s(-2.,2.)+s(2.,2.),c=s(-2.,0.)+s(2.,0.)+s(0.,-2.)+s(0.,2.); o=a*.125+b*.03125+c*.0625+s(0.,0.)*.125; }`;
const FUP = `in vec2 vUv; uniform sampler2D uS,uB; uniform vec2 uPx; uniform float uW; out vec4 o; vec4 s(float x,float y){return texture(uS,vUv+uPx*vec2(x,y));} void main(){ vec4 a=(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))+2.*(s(-1.,0.)+s(1.,0.)+s(0.,-1.)+s(0.,1.))+4.*s(0.,0.); o=mix(texture(uB,vUv),a/16.,uW); }`;
const FCOMP = `in vec2 vUv; uniform sampler2D uS,uB,uD; uniform vec4 uC; uniform vec4 uG; uniform vec2 uSp; uniform vec3 uSunC,uLift; uniform float uT,uAlpha; out vec4 o;
vec3 tone(vec3 c){ float x=min(c.r,min(c.g,c.b)); float off=x<.08?x-6.25*x*x:.04; c-=off; float p=max(c.r,max(c.g,c.b)); const float s=.74; if(p<s)return c; float d=1.-s; float n=1.-d*d/(p+d-s); c*=n/p; float g=1.-1./(.13*(p-n)+1.); return mix(c,vec3(n),g); }
void main(){ vec4 a=texture(uS,vUv); vec3 c=a.rgb; if(uAlpha>.5)c/=max(a.a,.002); if(uC.y>0.&&uAlpha<.5){ float k=a.a; vec4 d=texture(uD,vUv); k=max(k,d.a*.75)*uC.y; c=mix(c,d.rgb,smoothstep(.08,.75,k)); }
  vec3 b=texture(uB,vUv).rgb; c=mix(c,b,uC.x); if(uG.w>0.){ vec2 q=vUv; vec2 st=(uSp-vUv)/18.; float r=0.; for(int i=0;i<18;i++){ q+=st; vec3 e=texture(uD,q).rgb; r+=smoothstep(1.1,3.,e.r+e.g*.5)*(1.-float(i)/18.); } c+=uSunC*r*uG.w*.012; }
  c*=uC.z; vec2 v=vUv-.5; c*=1.-uC.w*dot(v,v)*1.25; c=tone(max(c,0.)); c=pow(c,vec3(1./2.2)); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,uG.x); c=(c-.5)*uG.y+.5; c+=uLift*(1.-l)*(1.-l); c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
  o=uAlpha>.5?vec4(clamp(c,0.,1.)*a.a,a.a):vec4(clamp(c,0.,1.),1.); }`;

/* ---- files ---- */
async function unpack(url) {
  const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status);
  const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), n = new DataView(b).getUint32(0, true);
  return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), u8: new Uint8Array(b, 4 + n) };
}
function reader(u) { let k = 0; return { b(n) { const o = new Uint8Array(n); let p = 0; for (let i = 0; i < n; i++) o[i] = p = (p + u[k++]) & 255; return o; }, s(n) { const o = new Int16Array(n); let p = 0; for (let i = 0; i < n; i++) o[i] = p = (p + (u[k + i] | u[k + n + i] << 8)) << 16 >> 16; k += 2 * n; return o; } }; }

export class World {
  constructor(canvas, opt = {}) {
    this.c = canvas; this.opt = opt; const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: !!opt.alpha, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep });
    if (!gl) throw Error('no webgl2');
    this.half = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
    this.q = Object.assign({ dpr: 2, shadow: 2048, msaa: 4, post: true, petals: 520 }, opt.quality); if (!this.half) this.q.post = false;
    this.scenes = []; this.cubes = []; this.lights = [0, 1, 2, 3].map(() => ({ p: [0, -999, 0], r: 1, c: [0, 0, 0] })); this.progs = {}; this.w = this.h = 0; this.stats = {};
    this.cube = { n: 0, max: this.q.cubes || 3600 }; this.cube.d = new Float32Array(16 * this.cube.max);
    const P = (n, v, f, def = '') => this.progs[n] = this.prog(def + v, f);
    P('face', VFACE, direct(FLIT)); P('quad', VQUAD, direct(FLIT)); P('sface', VFACE, FSHAD); P('squad', VQUAD, FSHAD); P('sky', VTRI, direct(FSKY)); P('cube', VCUBE, direct(FCUBE)); P('scube', VCUBE, FNONE); P('petal', VPETAL, direct(FPETAL)); P('down', VTRI, FDOWN); P('up', VTRI, FUP); P('comp', VTRI, FCOMP);
    this.nil = gl.createVertexArray(); this.cbuf = gl.createBuffer(); this.cvao = gl.createVertexArray(); gl.bindVertexArray(this.cvao); gl.bindBuffer(gl.ARRAY_BUFFER, this.cbuf); gl.bufferData(gl.ARRAY_BUFFER, this.cube.d.byteLength, gl.DYNAMIC_DRAW); for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null);
    this.shadowMap();
  }
  prog(v, f) {
    const gl = this.gl, sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, HEAD + '\n' + s); gl.compileShader(o); return o; }, p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, v), b = sh(gl.FRAGMENT_SHADER, f);
    gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error((gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const x = gl.getActiveUniform(p, i), k = x.name.replace('[0]', ''); u[k] = { l: gl.getUniformLocation(p, x.name), t: x.type }; } return { p, u };
  }
  use(n, vals) { const gl = this.gl, P = this.progs[n]; gl.useProgram(P.p); this.P = P; if (vals) this.set(vals); return P; }
  set(v) { const gl = this.gl; for (const k in v) { const u = this.P.u[k]; if (!u) continue; const x = v[k]; switch (u.t) { case gl.FLOAT: gl.uniform1f(u.l, x); break; case gl.FLOAT_VEC2: gl.uniform2fv(u.l, x); break; case gl.FLOAT_VEC3: gl.uniform3fv(u.l, x); break; case gl.FLOAT_VEC4: gl.uniform4fv(u.l, x); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(u.l, false, x); break; default: gl.uniform1i(u.l, x); } } }
  shadowMap() { const gl = this.gl, n = this.q.shadow; if (this.sh) { gl.deleteTexture(this.sh.t); gl.deleteFramebuffer(this.sh.f); } const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.sh = { t, f, n }; }
  async init(base) {
    this.base = base; const { head, u8 } = await unpack(base + 'blocks.bin'), gl = this.gl; this.names = head.names; const t = this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 5, gl.SRGB8_ALPHA8, 16, 16, head.n); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, 0, 16, 16, head.n, gl.RGBA, gl.UNSIGNED_BYTE, u8); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const p = new Float32Array(1024); head.pal.forEach((h, i) => p.set([...lin(h), 1], i * 4)); this.pal = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.pal); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 256, 1, 0, gl.RGBA, gl.FLOAT, p); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); return this;
  }
  async load(name, opt = {}) { const f = await unpack(this.base + name + '.bin'); return this.scene(f, Object.assign({ name }, opt)); }
  scene({ head, u8 }, opt) {
    const gl = this.gl, R = reader(u8), n = head.nf, B = new ArrayBuffer(n * 32), S = new Int16Array(B), U = new Uint8Array(B), H = new Uint16Array(B);
    for (let k = 0; k < 3; k++) { const a = R.s(n); for (let i = 0; i < n; i++) S[i * 16 + k] = a[i]; }
    const put = (a, o) => { for (let i = 0; i < n; i++) U[i * 32 + o] = a[i]; };
    for (const o of [8, 9, 10, 11, 12, 13, 7, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27]) put(R.b(n), o);
    for (const o of [14, 15]) { const a = R.s(n); for (let i = 0; i < n; i++) H[i * 16 + o] = a[i]; }
    for (const ob of head.objs) for (const r of ob.r) for (let i = r[2]; i < r[2] + r[3]; i++) U[i * 32 + 6] = r[1];
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, B, gl.STATIC_DRAW);
    const s = Object.assign({ at: [0, 0, 0], build: [1, 0, 0, 0], on: true, objs: {}, list: [], head }, opt);
    /* the island's outline seen from above, for placing it beside words */
    if (opt && opt.outline) { const st = head.objs.find(o => o.n === 'still'), K = 40, best = new Float64Array(K).fill(-1e9), P = Array(K), cs = Array.from({ length: K }, (_, k) => [Math.cos(k / K * 6.28319), Math.sin(k / K * 6.28319)]); if (st) for (const r of st.r) for (let i = r[2]; i < r[2] + r[3]; i += 2) { const x = S[i * 16] / 16, z = S[i * 16 + 2] / 16; for (let k = 0; k < K; k++) { const v = x * cs[k][0] + z * cs[k][1]; if (v > best[k]) { best[k] = v; P[k] = [x, z]; } } } s.outline = P.filter(Boolean); }
    const vao = off => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, buf); const I = (i, c, t, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribIPointer(i, c, t, 32, off * 32 + o); gl.vertexAttribDivisor(i, 1); }, F = (i, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.UNSIGNED_BYTE, true, 32, off * 32 + o); gl.vertexAttribDivisor(i, 1); }; I(0, 3, gl.SHORT, 0); I(1, 2, gl.UNSIGNED_BYTE, 6); I(2, 4, gl.UNSIGNED_BYTE, 8); I(3, 4, gl.UNSIGNED_BYTE, 12); F(4, 16); F(5, 20); F(6, 24); I(7, 2, gl.UNSIGNED_SHORT, 28); return a; };
    let qv = null; const nq = head.nq; let qb;
    if (nq) {
      const C = new ArrayBuffer(nq * 44), s16 = new Int16Array(C), c8 = new Uint8Array(C), h16 = new Uint16Array(C); for (let k = 0; k < 9; k++) { const a = R.s(nq); for (let i = 0; i < nq; i++) s16[i * 22 + k] = a[i]; }
      const pt = o => { const a = R.b(nq); for (let i = 0; i < nq; i++) c8[i * 44 + o] = a[i]; }; for (const o of [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39]) pt(o); for (const o of [20, 21]) { const a = R.s(nq); for (let i = 0; i < nq; i++) h16[i * 22 + o] = a[i]; }
      qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, C, gl.STATIC_DRAW);
      qv = off => { const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, qb); const F = (i, c, t, nz, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, t, nz, 44, off * 44 + o); gl.vertexAttribDivisor(i, 1); }, I = (i, c, t, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribIPointer(i, c, t, 44, off * 44 + o); gl.vertexAttribDivisor(i, 1); }; F(0, 3, gl.SHORT, false, 0); F(1, 3, gl.SHORT, false, 6); F(2, 3, gl.SHORT, false, 12); I(3, 4, gl.UNSIGNED_BYTE, 20); F(4, 4, gl.UNSIGNED_BYTE, true, 28); F(5, 4, gl.UNSIGNED_BYTE, true, 32); F(6, 4, gl.UNSIGNED_BYTE, true, 36); I(7, 2, gl.UNSIGNED_SHORT, 40); I(8, 4, gl.UNSIGNED_BYTE, 24); return a; };
    }
    for (const ob of head.objs) { const o = { n: ob.n, p: ob.p, m: null, on: true, r: ob.r.map(r => ({ ps: r[0], d: r[1], n: r[3], a: r.slice(4, 7), b: r.slice(7, 10), v: vao(r[2]) })), q: ob.q[1] ? { v: qv(ob.q[0]), n: ob.q[1] } : null }; s.list.push(o); s.objs[ob.n] = o; }
    gl.bindVertexArray(null); this.scenes.push(s); return s;
  }
  /* the lighter version, for machines that struggle: no glow or smoothing, smaller shadows, fewer petals */
  lean() { const q = this.q; if (q.lean) return; q.lean = true; q.post = false; q.shadow = 1024; q.petals = Math.round(q.petals * .45); this.shadowMap(); }
  drop(s) { const i = this.scenes.indexOf(s); if (i >= 0) this.scenes.splice(i, 1); }
  size(w, h, dpr) {
    const gl = this.gl; w = Math.max(2, Math.round(w * dpr)); h = Math.max(2, Math.round(h * dpr)); if (w === this.w && h === this.h && this.post === this.q.post) return; this.w = this.c.width = w; this.h = this.c.height = h; this.post = this.q.post;
    for (const t of this.tg || []) { t.t && gl.deleteTexture(t.t); t.r && gl.deleteRenderbuffer(t.r); t.z && gl.deleteRenderbuffer(t.z); gl.deleteFramebuffer(t.f); } this.tg = []; if (!this.q.post) return;
    const F = gl.RGBA16F, mk = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, F, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
    const m = { f: gl.createFramebuffer(), r: gl.createRenderbuffer(), z: gl.createRenderbuffer(), w, h }, ms = Math.min(this.q.msaa, gl.getInternalformatParameter(gl.RENDERBUFFER, F, gl.SAMPLES)[0] || 0); gl.bindRenderbuffer(gl.RENDERBUFFER, m.r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, F, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, m.z); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, gl.DEPTH_COMPONENT24, w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, m.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, m.r); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, m.z);
    this.tg = [m, mk(w, h)]; let a = w, b = h; this.dn = []; this.up = []; for (let i = 0; i < 6 && a > 8 && b > 8; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); const d = mk(a, b); this.dn.push(d); this.tg.push(d); } for (let i = 0; i < this.dn.length - 1; i++) { const u = mk(this.dn[i].w, this.dn[i].h); this.up.push(u); this.tg.push(u); }
  }
  /* one loose cube. sx, sy, sz stretch it; kind 1 gives it the look of a carved block */
  addCube(x, y, z, s, r, g, b, a = 1, yaw = 0, pit = 0, em = 0, sy = 1, sx = 1, sz = 1, kind = 0) { const k = this.cube; if (k.n >= k.max) return; const d = k.d, i = k.n++ * 16; d[i] = x; d[i+1] = y; d[i+2] = z; d[i+3] = s; d[i+4] = r; d[i+5] = g; d[i+6] = b; d[i+7] = a; d[i+8] = yaw; d[i+9] = pit; d[i+10] = em; d[i+11] = 0; d[i+12] = sx; d[i+13] = sy; d[i+14] = sz; d[i+15] = kind; }
  bind(P) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.tex); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.pal); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.shBound ? this.sh.t : null); this.set({ uTex: 0, uPal: 1, uSh: 2 }); }
  draw(kind, pass, eye, pl) {
    const gl = this.gl, face = kind === 's' ? 'sface' : 'face', quad = kind === 's' ? 'squad' : 'quad'; let n = 0;
    for (const prog of [face, quad]) {
      if (prog === quad && pass) continue; this.use(prog, this.uni); this.bind(); if (kind === 's') this.set({ uVP: this.LM });
      for (const s of this.scenes) { if (!s.on) continue; const T = M.t(...s.at); for (const o of s.list) { if (!o.on) continue; for (const om of o.ms || [o.m]) { const mat = om ? M.mul(T, om) : T, still = !om; this.set({ uM: mat, uBuild: o.build || s.build });
        if (prog === quad) { if (o.q) { gl.disable(gl.CULL_FACE); gl.bindVertexArray(o.q.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, o.q.n); n += o.q.n; } continue; }
        const e = still ? sub(eye, s.at) : null, bu = (o.build || s.build)[0] < 1;
        for (const r of o.r) { if (pass === 2 ? r.ps !== 2 : r.ps === 2) continue; if (kind === 's' && (r.ps === 2 || r.d === 3)) continue;
          if (still && !bu) { const d = r.d; if (kind !== 's' && d < 6) { const ax = d >> 1; if (d & 1 ? e[ax] > r.b[ax] : e[ax] < r.a[ax]) continue; } if (pl && !boxIn(pl, r, s.at)) continue; }
          if (r.d >= 6) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE); gl.bindVertexArray(r.v); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, r.n); n += r.n; } } } }
    }
    return n;
  }
  render(t, cam, env) {
    const gl = this.gl, { w, h } = this, asp = w / h; if (!w) return; const sun = nrm(env.sun), eye = cam.eye, V = M.look(eye, cam.at, cam.roll || 0), Pm = M.persp(cam.fov, asp, cam.near || .3, cam.far || 900), VP = M.mul(Pm, V), F = nrm(sub(cam.at, eye));
    if (cam.shift) { const S = M.id(); S[12] = cam.shift[0]; S[13] = cam.shift[1]; VP.splice(0, 16, ...M.mul(S, VP)); }
    // shadow box follows what the camera is looking at, locked to whole texels
    const R = env.shR || 60, f = cam.focus || cam.at, L = M.look(add(f, mul(sun, 160)), f), c = M.pt(L, f), tx = 2 * R / this.sh.n; const ax = [L[0], L[4], L[8]], ay = [L[1], L[5], L[9]], u = dot(ax, f), v = dot(ay, f), du = Math.round(u / tx) * tx - u, dv = Math.round(v / tx) * tx - v, f2 = add(f, add(mul(ax, du), mul(ay, dv))); const LM = this.LM = M.mul(M.ortho(R, 1, 400), M.look(add(f2, mul(sun, 200)), f2));
    const fr = env.frame || {}; const foc = cam.focal || Math.hypot(...sub(cam.at, eye));
    const U = this.uni = { uVP: VP, uT: t, uWind: env.wind || [.4, 0, .1], uEye: eye, uSun: sun, uSunC: env.sunC, uZen: env.zen, uMid: env.mid, uHor: env.hor, uLow: env.low, uGlowC: env.glowC, uSky: [env.stars || 0, env.disc ?? .05, env.glow ?? 1, env.moon ? 1 : 0], uAmbT: env.ambT, uAmbH: env.ambH, uAmbB: env.ambB, uK: [env.sky ?? 1, env.bnc ?? 1, env.lamp ?? 1, env.em ?? 1], uFog: [env.fog ?? .004, env.fogStart ?? 20, env.sea ?? 0, env.seaY ?? -30], uFocus: [foc, cam.dof ? cam.dof : 1e5, cam.sharp ?? .35, cam.far0 ?? .8], uLight: LM, uFr: this.names.grass_fringe, uDirt: this.names.dirt, uPaint: this.names.paint ?? -1, uShOn: env.shadows === false ? 0 : 1, uMood: [env.grey || 0, 0, 0, 0], uFade: [env.fade ?? 1, this.opt.alpha ? 1 : 0], uDirect: this.q.post ? 0 : 1, uFin: [env.exp ?? 1, env.sat ?? 1.06, env.con ?? 1.03], uLiftD: env.lift || [.012, .008, .03] };
    const pl = planes(VP); this.shBound = false; const nc = this.cube.n; if (nc) { gl.bindBuffer(gl.ARRAY_BUFFER, this.cbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.cube.d, 0, nc * 16); } gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL);
    if (env.shadows !== false) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.sh.f); gl.viewport(0, 0, this.sh.n, this.sh.n); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); this.draw('s', 0, eye, planes(LM)); if (nc && this.cubeShadows) { gl.enable(gl.CULL_FACE); this.use('scube', { uVP: LM }); gl.bindVertexArray(this.cvao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, this.cubeShadows === true ? nc : Math.min(nc, this.cubeShadows)); } gl.disable(gl.POLYGON_OFFSET_FILL); }
    this.shBound = true; const post = this.q.post; gl.bindFramebuffer(gl.FRAMEBUFFER, post ? this.tg[0].f : null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const pls = new Float32Array(16), plc = new Float32Array(12); this.lights.forEach((l, i) => { pls.set([...l.p, l.r], i * 4); plc.set(l.c, i * 3); }); U.uPL = pls; U.uPC = plc;
    this.stats.faces = this.draw('m', 0, eye, pl);
    if (!this.opt.alpha) { gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.bindVertexArray(this.nil); this.use('sky', U); this.set({ uInv: inv(VP) }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true); }
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, this.opt.alpha ? gl.ONE : gl.ZERO, this.opt.alpha ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE); this.draw('m', 2, eye, pl);
    if (nc) { gl.enable(gl.CULL_FACE); this.use('cube', U); gl.bindVertexArray(this.cvao); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, nc); this.cube.n = 0; }
    for (const pt of [env.petals, env.rain]) if (pt && pt.n > 0) { gl.disable(gl.CULL_FACE); gl.depthMask(false); this.use('petal', U); this.set({ uBox: pt.box || [60, 34, 60], uFwd: F, uP: [pt.vx ?? 1.6, pt.vy ?? 1.1, pt.vz ?? .5, pt.s ?? .22], uA: pt.a || [1, .55, .72], uB: pt.b || [1, .82, .89], uL: pt.l || [1, 1, 1] }); gl.bindVertexArray(this.nil); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.round(pt.n * this.q.petals)); gl.depthMask(true); }
    gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); if (post) this.finish(t, env, cam, VP, sun); gl.bindVertexArray(null);
  }
  finish(t, env, cam, VP, sun) {
    const gl = this.gl, [ms, full] = this.tg, { w, h } = this; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, full.f); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer && gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(this.nil); const T = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }, go = f => { gl.bindFramebuffer(gl.FRAMEBUFFER, f ? f.f : null); gl.viewport(0, 0, f ? f.w : w, f ? f.h : h); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    let s = full; this.use('down'); for (const d of this.dn) { T(0, s.t); this.set({ uS: 0, uPx: [1 / s.w, 1 / s.h] }); go(d); s = d; }
    this.use('up'); s = this.dn[this.dn.length - 1]; for (let i = this.up.length - 1; i >= 0; i--) { T(0, s.t); T(1, this.dn[i].t); this.set({ uS: 0, uB: 1, uPx: [1 / s.w, 1 / s.h], uW: .62 }); go(this.up[i]); s = this.up[i]; }
    const p = M.pt(VP, [0, 0, 0]); const e = cam.eye, q = [e[0] + sun[0] * 500, e[1] + sun[1] * 500, e[2] + sun[2] * 500], W = VP[3]*q[0] + VP[7]*q[1] + VP[11]*q[2] + VP[15], sp = M.pt(VP, q).map(v => v / W), rays = W > 0 && Math.abs(sp[0]) < 1.6 && Math.abs(sp[1]) < 1.6 ? (env.rays ?? 0) : 0;
    this.use('comp'); T(0, full.t); T(1, this.up[0].t); T(2, this.up[1] ? this.dn[1].t : this.dn[0].t); this.set({ uS: 0, uB: 1, uD: 2, uC: [env.bloom ?? .07, cam.dof ? 1 : 0, env.exp ?? 1, env.vig ?? .18], uG: [env.sat ?? 1.06, env.con ?? 1.03, 0, rays], uSp: [sp[0] * .5 + .5, sp[1] * .5 + .5], uSunC: env.sunC, uLift: env.lift || [.012, .008, .03], uT: t, uAlpha: this.opt.alpha ? 1 : 0 }); go(null);
  }
}
function planes(m) { const r = i => [m[i], m[4+i], m[8+i], m[12+i]], w = r(3), o = []; for (let i = 0; i < 3; i++) { const a = r(i); o.push(w.map((v, k) => v + a[k]), w.map((v, k) => v - a[k])); } return o; }
function boxIn(pl, r, at) { for (const p of pl) { const x = at[0] + (p[0] > 0 ? r.b[0] : r.a[0]), y = at[1] + (p[1] > 0 ? r.b[1] : r.a[1]), z = at[2] + (p[2] > 0 ? r.b[2] : r.a[2]); if (p[0]*x + p[1]*y + p[2]*z + p[3] < 0) return false; } return true; }
export function inv(m) { const [a,b,c,d,e,f,g,h,i,j,k,l,n,o,p,q] = m, A=a*f-b*e,B=a*g-c*e,C=a*h-d*e,D=b*g-c*f,E=b*h-d*f,F=c*h-d*g,G=i*o-j*n,H=i*p-k*n,I=i*q-l*n,J=j*p-k*o,K=j*q-l*o,L=k*q-l*p,z=1/(A*L-B*K+C*J+D*I-E*H+F*G); return [(f*L-g*K+h*J)*z,(c*K-b*L-d*J)*z,(o*F-p*E+q*D)*z,(k*E-j*F-l*D)*z,(g*I-e*L-h*H)*z,(a*L-c*I+d*H)*z,(p*C-n*F-q*B)*z,(i*F-k*C+l*B)*z,(e*K-f*I+h*G)*z,(b*I-a*K-d*G)*z,(n*E-o*C+q*A)*z,(j*C-i*E-l*A)*z,(f*H-e*J-g*G)*z,(a*J-b*H+c*G)*z,(o*B-n*D-p*A)*z,(i*D-j*B+k*A)*z]; }

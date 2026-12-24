// Offline light for the block world: sky, two bounces of sun, and coloured lamps, gathered at each face corner.
#include <math.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <omp.h>
typedef struct{float x,y,z;}V;
static int W,H,D; static const uint64_t*O; static const uint8_t*Q; static const float*A;
#define IX(x,y,z) (((size_t)(x)*H+(y))*D+(z))
static inline uint32_t hs(uint32_t a){a^=a>>16;a*=0x7feb352du;a^=a>>15;a*=0x846ca68bu;a^=a>>16;return a;}
// two-level march: blocks, then 4x4x4 sub-blocks. returns 1 on hit, with cell + face
static int march(float px,float py,float pz,float dx,float dy,float dz,float tmax,uint32_t seed,float*th,int*cell,int*face){
  int x=floorf(px),y=floorf(py),z=floorf(pz); float ix=1/(fabsf(dx)<1e-7f?1e-7f:dx),iy=1/(fabsf(dy)<1e-7f?1e-7f:dy),iz=1/(fabsf(dz)<1e-7f?1e-7f:dz);
  int sx=dx>0?1:-1,sy=dy>0?1:-1,sz=dz>0?1:-1; float tx=((x+(sx>0))-px)*ix,ty=((y+(sy>0))-py)*iy,tz=((z+(sz>0))-pz)*iz; float ax=fabsf(ix),ay=fabsf(iy),az=fabsf(iz); float t=0; int f=-1;
  int s0x=(int)floorf(px*4),s0y=(int)floorf(py*4),s0z=(int)floorf(pz*4);
  for(int n=0;n<512;n++){
    if(x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<D){ size_t i=IX(x,y,z); uint64_t m=O[i];
      if(m){ int pass=0; if(Q[i]<255){ if((hs((uint32_t)(i*2654435761u)^seed*7919u)&255)>=Q[i])pass=1; }
        if(!pass){ if(m==~0ull){ if(!(x*4<=s0x&&s0x<x*4+4&&y*4<=s0y&&s0y<y*4+4&&z*4<=s0z&&s0z<z*4+4)){*th=t;cell[0]=x;cell[1]=y;cell[2]=z;*face=f;return 1;} }
          else{ // sub-march
            float e=t+1e-4f; float qx=(px+dx*e-x)*4,qy=(py+dy*e-y)*4,qz=(pz+dz*e-z)*4; int a=(int)floorf(qx),b=(int)floorf(qy),c=(int)floorf(qz); if(a<0)a=0;if(a>3)a=3;if(b<0)b=0;if(b>3)b=3;if(c<0)c=0;if(c>3)c=3;
            float ux=((a+(sx>0))-qx)*ix*.25f,uy=((b+(sy>0))-qy)*iy*.25f,uz=((c+(sz>0))-qz)*iz*.25f; int g=f; float tt=e;
            for(int k=0;k<12;k++){ if(((m>>(a*16+b*4+c))&1)&&!(x*4+a==s0x&&y*4+b==s0y&&z*4+c==s0z)&&tt>.03f){*th=tt;cell[0]=x;cell[1]=y;cell[2]=z;*face=g;return 1;}
              if(ux<uy&&ux<uz){tt=e+ux;ux+=ax*.25f;a+=sx;g=sx>0?1:0;if(a<0||a>3)break;}else if(uy<uz){tt=e+uy;uy+=ay*.25f;b+=sy;g=sy>0?3:2;if(b<0||b>3)break;}else{tt=e+uz;uz+=az*.25f;c+=sz;g=sz>0?5:4;if(c<0||c>3)break;} } } } } }
    else if((x<0&&sx<0)||(x>=W&&sx>0)||(y<0&&sy<0)||(y>=H&&sy>0)||(z<0&&sz<0)||(z>=D&&sz>0)) return 0;
    if(tx<ty&&tx<tz){t=tx;tx+=ax;x+=sx;f=sx>0?1:0;}else if(ty<tz){t=ty;ty+=ay;y+=sy;f=sy>0?3:2;}else{t=tz;tz+=az;z+=sz;f=sz>0?5:4;}
    if(t>tmax)return 0; }
  return 0; }
static int solidAt(float x,float y,float z){int a=floorf(x),b=floorf(y),c=floorf(z); if(a<0||b<0||c<0||a>=W||b>=H||c>=D)return 0; uint64_t m=O[IX(a,b,c)]; if(!m)return 0; int i=(int)((x-a)*4),j=(int)((y-b)*4),k=(int)((z-c)*4); return (m>>(i*16+j*4+k))&1;}
static float skyL(float dy){return dy>0?.86f+.14f*dy:.80f+.42f*dy;}
#define MR 256
static float DR[MR][3]; static int NR;
static void dirs(int n){NR=n;for(int i=0;i<n;i++){float u=(i+.5f)/n,ph=2.39996323f*i;float r=sqrtf(u);DR[i][0]=r*cosf(ph);DR[i][1]=r*sinf(ph);DR[i][2]=sqrtf(1-u);}}
static void frame(const float*n,float*t,float*b){ if(fabsf(n[1])>.7f){t[0]=1;t[1]=0;t[2]=0;}else{t[0]=n[2];t[1]=0;t[2]=-n[0];float l=sqrtf(t[0]*t[0]+t[2]*t[2]);t[0]/=l;t[2]/=l;} float d=t[0]*n[0]+t[1]*n[1]+t[2]*n[2];for(int i=0;i<3;i++)t[i]-=n[i]*d;float l=sqrtf(t[0]*t[0]+t[1]*t[1]+t[2]*t[2]);for(int i=0;i<3;i++)t[i]/=l; b[0]=n[1]*t[2]-n[2]*t[1];b[1]=n[2]*t[0]-n[0]*t[2];b[2]=n[0]*t[1]-n[1]*t[0];}
static const float FN[6][3]={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};
static float*E0=0; // irradiance at whole faces, rgb
static float SUN[3],SC[3],KT[3];
static void gather(const float*p,const float*n,int stride,uint32_t seed,float*sky,float*bnc){
  float t[3],b[3];frame(n,t,b); float s=0,r=0,g=0,l=0; int c=0; float ox=p[0]+n[0]*.012f,oy=p[1]+n[1]*.012f,oz=p[2]+n[2]*.012f;
  for(int i=(seed&3)%stride;i<NR;i+=stride){ float*d=DR[i]; float dx=t[0]*d[0]+b[0]*d[1]+n[0]*d[2],dy=t[1]*d[0]+b[1]*d[1]+n[1]*d[2],dz=t[2]*d[0]+b[2]*d[1]+n[2]*d[2]; float th;int cell[3],f; c++;
    if(march(ox,oy,oz,dx,dy,dz,160,i*31+seed,&th,cell,&f)){ if(E0&&f>=0){size_t q=IX(cell[0],cell[1],cell[2]);const float*a=A+q*3;const float*e=E0+(q*6+f)*3;r+=a[0]*e[0];g+=a[1]*e[1];l+=a[2]*e[2];} }
    else s+=skyL(dy); }
  *sky=s/c;bnc[0]=r/c;bnc[1]=g/c;bnc[2]=l/c; }
static float sunvis(const float*p,const float*n){float d=n[0]*SUN[0]+n[1]*SUN[1]+n[2]*SUN[2];if(d<=0)return 0;float th;int c[3],f;return march(p[0]+n[0]*.02f,p[1]+n[1]*.02f,p[2]+n[2]*.02f,SUN[0],SUN[1],SUN[2],200,1,&th,c,&f)?0:d;}
void bake(int w,int h,int d,const uint64_t*occ,const uint8_t*opac,const float*alb,const float*sun,const float*suncol,const float*skycol,int nem,const float*em,int np,const float*P,const float*N,const float*off,int rays,float*out){
  W=w;H=h;D=d;O=occ;Q=opac;A=alb;memcpy(SUN,sun,12);memcpy(SC,suncol,12);memcpy(KT,skycol,12);dirs(rays>MR?MR:rays);
  size_t nc=(size_t)W*H*D; float*E1=calloc(nc*18,4); E0=0; float*E=calloc(nc*18,4);
  for(int pass=0;pass<2;pass++){
    #pragma omp parallel for schedule(dynamic,64) collapse(2)
    for(int x=0;x<W;x++)for(int y=0;y<H;y++)for(int z=0;z<D;z++){ size_t q=IX(x,y,z); if(!O[q])continue;
      for(int f=0;f<6;f++){ int a=x+(int)FN[f][0],b=y+(int)FN[f][1],c=z+(int)FN[f][2]; if(a>=0&&b>=0&&c>=0&&a<W&&b<H&&c<D&&O[IX(a,b,c)]==~0ull&&Q[IX(a,b,c)]==255)continue;
        float p[3]={x+.5f+FN[f][0]*.5f,y+.5f+FN[f][1]*.5f,z+.5f+FN[f][2]*.5f}; float s,bn[3]; gather(p,FN[f],2,(uint32_t)q*3+f,&s,bn); float v=sunvis(p,FN[f]); float*e=E+(q*6+f)*3; for(int k=0;k<3;k++)e[k]=SC[k]*v+KT[k]*s+bn[k]; } }
    memcpy(E1,E,nc*72); E0=E1; }
  #pragma omp parallel for schedule(dynamic,256)
  for(int i=0;i<np;i++){ const float*p=P+i*3,*n=N+i*3; float t[3],b[3];frame(n,t,b); float o=off[i]; float sk=0,bn[3]={0,0,0},gl[3]={0,0,0};
    for(int k=0;k<4;k++){ float u=(k&1?o:-o),v=(k&2?o:-o); float q[3]={p[0]+t[0]*u+b[0]*v,p[1]+t[1]*u+b[1]*v,p[2]+t[2]*u+b[2]*v}; float fr[3]={q[0]+n[0]*.06f,q[1]+n[1]*.06f,q[2]+n[2]*.06f}; if(o>.2f&&solidAt(fr[0],fr[1],fr[2]))continue;
      float s,c[3]; gather(q,n,o>.2f?2:1,k,&s,c); sk+=s;for(int j=0;j<3;j++)bn[j]+=c[j];
      for(int e=0;e<nem;e++){ const float*L=em+e*7; float dx=L[0]-q[0],dy=L[1]-q[1],dz=L[2]-q[2],dd=dx*dx+dy*dy+dz*dz; float R=L[6]; if(dd>R*R*9)continue; float dl=sqrtf(dd)+1e-4f; float cs=(dx*n[0]+dy*n[1]+dz*n[2])/dl; if(cs<-.15f)continue; float th;int cc[3],ff; float vis=1; if(dl>1.3f&&march(q[0]+n[0]*.03f,q[1]+n[1]*.03f,q[2]+n[2]*.03f,dx/dl,dy/dl,dz/dl,dl-.95f,e*13+k,&th,cc,&ff))vis=.0f;
        float w=(.25f+.75f*(cs>0?cs:0))*vis/(1+dd/(R*R)*5)*(1-sqrtf(dd)/(R*3)); if(w<0)w=0; gl[0]+=L[3]*w;gl[1]+=L[4]*w;gl[2]+=L[5]*w; } }
    float*r=out+i*7; r[0]=sk/4;r[1]=bn[0]/4;r[2]=bn[1]/4;r[3]=bn[2]/4;r[4]=gl[0]/4;r[5]=gl[1]/4;r[6]=gl[2]/4; }
  free(E1);free(E);E0=0; }

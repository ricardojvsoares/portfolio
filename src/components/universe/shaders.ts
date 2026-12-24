/** GLSL for the galaxy. Every fragment writes display-ready colour. */

/** Half the width of the density map, in galaxy units. */
export const MAP_HALF = 20;

export const noise = /* glsl */ `
// Integer hash (PCG). A sine-based one gives a different galaxy on every GPU.
vec3 hash33(vec3 p){
  uvec3 v=uvec3(ivec3(p))*1664525u+1013904223u;
  v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y;
  v^=v>>16u;
  v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y;
  return vec3(v)*(2./4294967295.)-1.;
}
float gnoise(vec3 p){
  vec3 i=floor(p), f=fract(p), u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(mix(dot(hash33(i),f), dot(hash33(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),
                 mix(dot(hash33(i+vec3(0,1,0)),f-vec3(0,1,0)), dot(hash33(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
             mix(mix(dot(hash33(i+vec3(0,0,1)),f-vec3(0,0,1)), dot(hash33(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),
                 mix(dot(hash33(i+vec3(0,1,1)),f-vec3(0,1,1)), dot(hash33(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);
}
// Always 0, but the compiler cannot know. Direct3D would unroll the loops below and take 8 seconds over it.
uniform int uZero;
const mat3 TURN = mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fbm(vec3 p, int octaves){
  float sum=0., amp=.5;
  for(int i=0;i<octaves+uZero;i++){ sum+=amp*gnoise(p); p=TURN*p*2.03; amp*=.5; }
  return sum;
}
float ridged(vec3 p, int octaves){
  float sum=0., amp=.5;
  for(int i=0;i<octaves+uZero;i++){ sum+=amp*(1.-2.*abs(gnoise(p))); p=TURN*p*2.03; amp*=.5; }
  return sum;
}`;

export const fullscreenVertex = /* glsl */ `
varying vec2 vUv;
void main(){ vUv=uv; gl_Position=vec4(position.xy,1.,1.); }`;

// Top-down density of the disc: r old stars, g young blue arms, b dust, a pink nebulae. Rendered once.
export const mapFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
${noise}
const float PI=3.14159265;
const float PITCH=.272;
const float SEED=80.3; // Picks one galaxy out of many. Chosen by eye for its long, unbroken arms.
float wrapAngle(float a, float period){ return a-period*floor(a/period+.5); }
void main(){
  vec2 p=(vUv*2.-1.)*${MAP_HALF.toFixed(1)};
  float r=length(p), th=atan(p.y,p.x);
  float along=log(max(r,.15)/3.1);
  float bend=fbm(vec3(p*.17,3.1+SEED),4);
  float phi=th+along/tan(PITCH)+bend*(.35+.055*r);
  float across=r*sin(PITCH);
  float major=wrapAngle(phi,PI)*across;
  float minor=wrapAngle(phi-PI*.5+.18,PI)*across;
  float width=.44+.05*r;
  float edge=smoothstep(2.1,4.2,r)*(1.-smoothstep(11.5,17.5,r+bend*3.));
  // Noise stretched along the arms, so gas and dust read as sheared filaments.
  vec3 sheared=vec3(cos(phi),sin(phi),0.)*3.6+vec3(0.,0.,along*2.1);
  float streak=fbm(sheared*1.6+vec3(4.+SEED),6);
  float clump=fbm(vec3(p*.95,7.7+SEED)+streak*.8,6);
  float fine=fbm(vec3(p*2.6,1.3)+streak,5);
  float armMajor=exp(-major*major/(width*width));
  float armMinor=exp(-minor*minor/(width*width*.62));
  float arms=(armMajor+.5*armMinor)*edge;

  float old=exp(-r/4.6)*(.72+.5*arms)*(1.+.5*streak+.25*fine);
  old*=1.-smoothstep(13.,18.5,r+bend*4.);
  float young=arms*exp(-r/15.)*clamp(.52+1.5*clump+.9*streak+.5*fine,0.,1.6);
  young+=.1*edge*clamp(.4+1.7*streak+.8*clump,0.,1.)*exp(-r/9.);

  float laneMajor=exp(-pow((major+.3+.018*r)/(.17+.016*r),2.));
  float laneMinor=exp(-pow((minor+.26+.015*r)/(.14+.012*r),2.));
  float filaments=ridged(sheared*1.35+vec3(9.,2.,1.)+clump*.6,6);
  float web=ridged(vec3(p*.62,5.5)+streak*1.3,6);
  float dust=(laneMajor+.6*laneMinor)*smoothstep(-.1,.5,filaments+.35*web)*1.15;
  dust+=.62*smoothstep(.22,.72,filaments*.62+web*.5)*exp(-pow((r-6.8)/5.2,2.));
  dust*=smoothstep(1.1,2.9,r)*(1.-smoothstep(12.,16.,r));
  // Two narrow lanes along the bar.
  vec2 bar=mat2(cos(.32),-sin(.32),sin(.32),cos(.32))*p;
  dust+=.75*exp(-pow((abs(bar.y)-.3-.06*abs(bar.x))/.12,2.))*smoothstep(.9,2.1,abs(bar.x))*(1.-smoothstep(2.6,3.5,abs(bar.x)))*smoothstep(0.,.6,bar.x*bar.y);

  float knots=smoothstep(.2,.46,fbm(vec3(p*1.35,2.2),5)+.3*fine)*(armMajor+.6*armMinor)*edge*exp(-r/16.);
  gl_FragColor=sqrt(clamp(vec4(old,young*.62,dust*.72,knots),0.,1.));
}`;

// Tiling cloud noise, rendered once slice by slice into a 3D texture.
export const cloudFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uSlice;
${noise}
float tiled(vec3 p, float period){
  vec3 i=floor(p), f=fract(p), u=f*f*f*(f*(f*6.-15.)+10.);
  float v=0.;
  for(int k=0;k<8;k++){
    vec3 o=vec3(float(k&1),float((k>>1)&1),float((k>>2)&1));
    vec3 w=mix(1.-u,u,o);
    v+=dot(hash33(mod(i+o,period)+period*16.),f-o)*w.x*w.y*w.z;
  }
  return v;
}
void main(){
  vec3 p=vec3(vUv,uSlice);
  float v=0., ridge=0., amp=.5, period=4.;
  for(int i=0;i<4;i++){ float n=tiled(p*period,period); v+=amp*n; ridge+=amp*(1.-2.2*abs(n)); amp*=.55; period*=2.; }
  gl_FragColor=vec4(clamp(.5+v*.95,0.,1.),clamp(ridge*.95,0.,1.),0.,1.);
}`;

// Light and dust integrated along each view ray. Rendered at reduced resolution.
export const gasFragment = (steps: number) => /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uMap;
uniform highp sampler3D uCloud;
uniform mat4 uInvProjection, uCameraWorld;
uniform vec3 uCamera;
uniform float uExposure;
const float R=17.5, H=2.4;
float jitter(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){
  vec4 view=uInvProjection*vec4(vUv*2.-1.,1.,1.);
  vec3 rd=normalize((uCameraWorld*vec4(normalize(view.xyz/view.w),0.)).xyz);
  vec3 ro=uCamera;
  // Clip the ray to the slab and cylinder that hold the galaxy.
  float iy=1./(abs(rd.y)<1e-4?1e-4:rd.y);
  float ta=(-H-ro.y)*iy, tb=(H-ro.y)*iy;
  float t0=max(min(ta,tb),0.), t1=max(ta,tb);
  float a=dot(rd.xz,rd.xz), b=dot(ro.xz,rd.xz), c=dot(ro.xz,ro.xz)-R*R, disc=b*b-a*c;
  vec3 light=vec3(0.), through=vec3(1.);
  if(disc>0.){
    float q=sqrt(disc);
    t0=max(t0,(-b-q)/a); t1=min(t1,(-b+q)/a);
    if(t1>t0){
      // Samples crowd around the mid-plane, where the dust is.
      float tm=clamp(-ro.y*iy,t0,t1);
      float before=pow(tm-t0,.6), after=pow(t1-tm,.6);
      float n=jitter(gl_FragCoord.xy), last=t0;
      for(int i=0;i<${steps};i++){
        float v=mix(-before,after,(float(i)+n)/float(${steps}));
        float t=tm+sign(v)*pow(abs(v),1./.6);
        float v2=mix(-before,after,(float(i)+n+1.)/float(${steps}));
        float ds=tm+sign(v2)*pow(abs(v2),1./.6)-t;
        t=min(t,t1);
        vec3 p=ro+rd*t;
        float r=length(p.xz), h=abs(p.y);
        vec4 m=textureLod(uMap,p.xz/${(MAP_HALF * 2).toFixed(1)}+.5,clamp(log2(t*.034+.3),0.,5.)); m*=m;
        float near=smoothstep(.4,4.2,t);
        float soft=clamp(log2(t*.16+.6),0.,4.);
        vec2 cloud=textureLod(uCloud,p*vec3(.21,.42,.21),soft).rg;
        vec2 wisp=textureLod(uCloud,p*vec3(.63,.95,.63)+.37,soft+.6).rg;
        float close=1.-smoothstep(3.,9.,t);
        vec2 fine=close>0.?textureLod(uCloud,p*vec3(2.1,2.6,2.1)+.71,max(soft-.4,0.)).rg:vec2(.5);
        wisp=mix(wisp,wisp*.55+fine*.45,close);
        float billow=cloud.r*.62+wisp.r*.38;
        float thin=exp(-h/((.1+.0065*r)*(.7+.6*billow))), thick=exp(-h/(.26+.015*r));
        vec2 bar=mat2(cos(.32),-sin(.32),sin(.32),cos(.32))*p.xz;
        float body=length(vec3(bar.x*.42,p.y*1.25,bar.y*.98));
        float bulge=1.9*exp(-body*2.3)+3.4*exp(-length(p*vec3(1.,1.25,1.))*4.8);
        vec3 glow=vec3(1.,.80,.57)*bulge
          +vec3(1.,.90,.80)*m.r*thick*.62
          +vec3(.5,.7,1.)*m.g*thin*4.4*(.25+1.5*billow)
          +vec3(1.,.4,.5)*m.a*thin*2.1*(.3+1.4*wisp.r);
        float haze=.012*exp(-length(p*vec3(1.,1.6,1.))/4.2)*smoothstep(H,H*.35,h);
        glow+=vec3(.9,.84,.8)*haze;
        float ridge=smoothstep(.3,.74,cloud.g*.55+wisp.g*.45);
        float layer=(.05+.005*r)*(.45+2.3*cloud.r);
        float grain=(m.b*.55+1.5*m.b*ridge)*exp(-pow((p.y-(cloud.r-.5)*.09)/layer,2.));
        vec3 absorb=vec3(2.5,3.4,4.7)*grain*2.1*near;
        light+=through*glow*near*ds;
        through*=exp(-absorb*ds);
      }
    }
  }
  gl_FragColor=vec4(1.-exp(-light*uExposure),dot(through,vec3(.3333)));
}`;

export const shadeChunk = /* glsl */ `
uniform vec3 uShade;
float shade(vec2 ndc){
  float s=smoothstep(-.95,.55,dot(ndc,uShade.xy));
  return mix(1.,mix(.16,1.,s),uShade.z);
}`;

export const gasCompositeFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D uGas;
uniform vec2 uTexel;
${shadeChunk}
float jitter(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){
  // Small tent filter hides the ray-step dither of the low-resolution pass.
  vec3 c=texture2D(uGas,vUv).rgb*.28;
  for(int i=0;i<4;i++){
    vec2 o=vec2(i<2?float(i*2-1):0.,i<2?0.:float(i*2-5))*uTexel;
    c+=texture2D(uGas,vUv+o).rgb*.12;
    vec2 d=vec2(i%2==0?-1.:1.,i<2?-1.:1.)*uTexel;
    c+=texture2D(uGas,vUv+d).rgb*.06;
  }
  c*=shade(vUv*2.-1.);
  vec3 space=vec3(.0196,.0196,.0275);
  vec3 color=space+c*(1.-space);
  color+=(jitter(gl_FragCoord.xy)-.5)/255.;
  gl_FragColor=vec4(color,1.);
}`;

// Stars orbit through fixed arms and brighten inside them, so the pattern never winds up.
export const starVertex = /* glsl */ `
attribute vec4 aOrbit; // radius, angle, height, luminosity
attribute float aTemperature;
uniform sampler2D uMap;
uniform float uTime, uPixel, uGain;
varying vec3 vColor;
${shadeChunk}
void main(){
  float r=aOrbit.x, angle=aOrbit.y+uTime*.02/(r+1.2);
  vec3 p=vec3(cos(angle)*r,aOrbit.z*(.16+.014*r),sin(angle)*r);
  vec4 m=textureLod(uMap,p.xz/${(MAP_HALF * 2).toFixed(1)}+.5,0.); m*=m;
  float lum=aOrbit.w*(.12*m.r+.1*exp(-r/6.)+1.5*m.g+.6*m.a);
  // A few dust samples between the star and the camera.
  vec3 toCam=cameraPosition-p; float dist=length(toCam); vec3 dir=toCam/dist;
  float tau=0.;
  for(int i=0;i<4;i++){
    float t=.09*pow(2.4,float(i));
    if(t<dist){ vec3 q=p+dir*t; vec4 n=textureLod(uMap,q.xz/${(MAP_HALF * 2).toFixed(1)}+.5,1.); tau+=n.b*n.b*exp(-pow(q.y/(.09+.007*r),2.))*t*3.4; }
  }
  lum*=exp(-min(tau,3.));
  vec4 mv=viewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  float flux=lum*uGain/pow(max(dist,.35),1.15);
  flux*=smoothstep(.12,.7,dist);
  float size=clamp(1.15+sqrt(flux)*1.25,1.35,5.2);
  gl_PointSize=size*uPixel;
  float alpha=min(1.,flux*2.2/(size*size)*1.5);
  vec3 warm=vec3(1.,.80,.60), white=vec3(1.,.965,.92), blue=vec3(.70,.82,1.);
  float temp=clamp(aTemperature+.55*m.g-.35*exp(-r/3.),0.,1.);
  vec3 tint=temp<.5?mix(warm,white,temp*2.):mix(white,blue,temp*2.-1.);
  vColor=tint*alpha*shade(gl_Position.xy/gl_Position.w);
  if(alpha<.012) gl_Position=vec4(2.,2.,2.,1.);
}`;

export const bulgeVertex = /* glsl */ `
attribute vec2 aLook; // luminosity, temperature
uniform float uPixel, uGain;
varying vec3 vColor;
${shadeChunk}
void main(){
  vec4 mv=viewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mv;
  float dist=-mv.z;
  float flux=aLook.x*uGain/pow(max(dist,.4),1.15)*.5;
  float size=clamp(1.1+sqrt(flux)*1.1,1.3,3.6);
  gl_PointSize=size*uPixel;
  vColor=mix(vec3(1.,.78,.56),vec3(1.,.93,.83),aLook.y)*min(1.,flux*2.2/(size*size))*shade(gl_Position.xy/gl_Position.w);
}`;

export const skyVertex = /* glsl */ `
attribute vec2 aLook; // brightness, temperature
uniform float uPixel;
varying vec3 vColor;
${shadeChunk}
void main(){
  vec4 mv=viewMatrix*vec4(position+cameraPosition,1.);
  gl_Position=projectionMatrix*mv;
  gl_Position.z=gl_Position.w*.99999;
  gl_PointSize=(1.2+1.7*aLook.x*aLook.x)*uPixel;
  vColor=mix(vec3(1.,.86,.72),vec3(.78,.87,1.),aLook.y)*(.16+.95*aLook.x*aLook.x)*mix(.55,1.,shade(gl_Position.xy/gl_Position.w));
}`;

export const starFragment = /* glsl */ `
precision highp float;
varying vec3 vColor;
void main(){
  float d=length(gl_PointCoord-.5)*2.;
  float a=smoothstep(1.,.0,d); a*=a*(1.4-.4*a);
  gl_FragColor=vec4(vColor*a,1.);
}`;

// Planet surfaces are baked once: rgb colour, a height.
export const surfaceFragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform vec3 uDeep, uMid, uPale;
uniform float uBands, uSeed;
${noise}
void main(){
  float lon=(vUv.x-.5)*6.28318531, lat=(vUv.y-.5)*3.14159265;
  vec3 q=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon)), o=vec3(uSeed,uSeed*.37,-uSeed);
  float warp=fbm(q*1.7+o,5);
  // Gas giant: latitude bands sheared by turbulence.
  float shear=fbm(vec3(q.x*2.4,q.y*9.,q.z*2.4)+o+warp*1.5,6);
  float bands=fbm(vec3(q.y*4.6+warp*.5+shear*.35,uSeed,1.7),5)*1.7+shear*.55;
  // Rock and ice: warped continents with ridges.
  float land=fbm(q*1.9+o+warp*1.1,7)*1.35;
  float ridge=ridged(q*3.4+o+land,6);
  float rock=land+.32*(ridge-.45);
  float v=mix(rock,bands,uBands);
  vec3 c=mix(uDeep,uMid,smoothstep(-.42,.02,v));
  c=mix(c,uPale,smoothstep(.04,.46,v));
  c*=.86+.28*mix(ridge,shear+.5,uBands);
  gl_FragColor=vec4(clamp(c,0.,1.),clamp(.5+.5*mix(rock*.9+.2*fbm(q*14.+o,4),bands*.18,uBands),0.,1.));
}`;

export const planetVertex = /* glsl */ `
varying vec3 vLocal, vNormalW, vWorld;
varying mat3 vTurn;
void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  vLocal=position; vWorld=w.xyz;
  vTurn=mat3(normalize(modelMatrix[0].xyz),normalize(modelMatrix[1].xyz),normalize(modelMatrix[2].xyz));
  vNormalW=vTurn*normal;
  gl_Position=projectionMatrix*viewMatrix*w;
}`;

export const planetFragment = /* glsl */ `
precision highp float;
uniform vec2 uResolution;
${shadeChunk}
varying vec3 vLocal, vNormalW, vWorld;
varying mat3 vTurn;
uniform sampler2D uSurface;
uniform vec3 uLight, uAir, uCenter, uRingNormal;
uniform vec2 uRing; // inner and outer radius, zero when there is none
uniform float uRelief, uWidth, uFade, uUnit;
void main(){
  vec3 q=normalize(vLocal), n=normalize(vNormalW), v=normalize(cameraPosition-vWorld);
  vec2 uv=vec2(atan(q.z,q.x)/6.28318531+.5,asin(clamp(q.y,-1.,1.))/3.14159265+.5);
  float lod=max(0.,log2(length(fwidth(q))*uWidth*.16));
  vec4 s=textureLod(uSurface,uv,lod);
  float e=1.6*exp2(lod)/uWidth;
  float dx=textureLod(uSurface,uv+vec2(e,0.),lod).a-textureLod(uSurface,uv-vec2(e,0.),lod).a;
  float dy=textureLod(uSurface,uv+vec2(0.,e*2.),lod).a-textureLod(uSurface,uv-vec2(0.,e*2.),lod).a;
  vec3 east=normalize(vec3(-q.z,0.,q.x)+1e-5), north=cross(east,q);
  vec3 bumped=normalize(n-vTurn*(east*dx-north*dy)*uRelief);
  float sun=dot(n,uLight);
  float lit=max(dot(bumped,uLight),0.)*smoothstep(-.05,.2,sun);
  if(uRing.y>0.){
    float k=dot(uCenter-vWorld,uRingNormal)/dot(uLight,uRingNormal);
    if(k>0.){ float d=length(vWorld+uLight*k-uCenter)/uUnit; lit*=1.-.62*smoothstep(uRing.x,uRing.x*1.03,d)*(1.-smoothstep(uRing.y*.97,uRing.y,d)); }
  }
  vec3 c=s.rgb*s.rgb*lit*vec3(1.75,1.62,1.47)+s.rgb*vec3(.0035,.0045,.0075);
  float rim=pow(1.-max(dot(n,v),0.),3.2);
  c+=uAir*rim*smoothstep(-.22,.65,sun)*.85;
  c=1.-exp(-c*1.35);
  gl_FragColor=vec4(sqrt(c)*uFade*shade(gl_FragCoord.xy/uResolution*2.-1.),1.);
}`;

export const airFragment = /* glsl */ `
precision highp float;
uniform vec2 uResolution;
${shadeChunk}
varying vec3 vLocal, vNormalW, vWorld;
varying mat3 vTurn;
uniform vec3 uLight, uAir;
uniform float uFade;
void main(){
  vec3 n=normalize(vNormalW), v=normalize(cameraPosition-vWorld);
  float a=clamp(-dot(n,v)/.34,0.,1.);
  gl_FragColor=vec4(uAir*a*a*a*smoothstep(-.35,.75,dot(n,uLight))*.42*uFade*shade(gl_FragCoord.xy/uResolution*2.-1.),1.);
}`;

export const ringFragment = /* glsl */ `
precision highp float;
uniform vec2 uResolution;
${shadeChunk}
varying vec3 vLocal, vNormalW, vWorld;
varying mat3 vTurn;
uniform vec3 uLight, uCenter, uTint;
uniform vec2 uRing;
uniform float uBody, uFade, uUnit;
${noise}
void main(){
  float d=length(vWorld-uCenter)/uUnit, k=(d-uRing.x)/(uRing.y-uRing.x);
  if(k<0.||k>1.) discard;
  float grain=.5+fbm(vec3(k*15.,2.3,.7),5)*1.5;
  float gap=1.-.88*smoothstep(.02,.0,abs(k-.64));
  float a=smoothstep(0.,.05,k)*smoothstep(1.,.93,k)*clamp(grain,.12,1.)*gap*.72;
  // Shadow of the planet across the ring.
  vec3 o=(vWorld-uCenter)/uUnit; float b=dot(o,uLight), miss=length(o-uLight*b);
  float dark=b<0.?smoothstep(uBody*1.02,uBody*.94,miss):0.;
  float s=shade(gl_FragCoord.xy/uResolution*2.-1.);
  gl_FragColor=vec4(uTint*a*(1.-.94*dark)*uFade*s,a*.55*uFade);
}`;

export const orbitVertex = /* glsl */ `
attribute float aAngle;
varying float vAngle; varying float vDepth;
void main(){ vAngle=aAngle; vec4 mv=modelViewMatrix*vec4(position,1.); vDepth=-mv.z; gl_Position=projectionMatrix*mv; }`;
export const lineFragment = /* glsl */ `
precision highp float;
uniform vec2 uResolution;
${shadeChunk}
varying float vAngle; varying float vDepth;
uniform vec3 uTint; uniform float uFade, uHead;
void main(){
  // Brightest just behind the moving body, fading along the orbit.
  float trail=fract((uHead-vAngle)/6.28318531);
  float s=shade(gl_FragCoord.xy/uResolution*2.-1.);
  gl_FragColor=vec4(uTint*uFade*mix(.62,.1,smoothstep(0.,.8,trail))*s*s*s,1.);
}`;

export const beaconVertex = /* glsl */ `
attribute vec3 aTint;
attribute vec2 aGlow; // size in world units, brightness
uniform vec2 uResolution; uniform float uPixel;
varying vec3 vColor; varying float vPixels;
void main(){
  vec4 mv=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*mv;
  vPixels=clamp(aGlow.x*projectionMatrix[1][1]*uResolution.y*.5/-mv.z,5.*uPixel,uResolution.y*.5);
  gl_PointSize=vPixels; vColor=aTint*aGlow.y;
}`;
export const beaconFragment = /* glsl */ `
precision highp float;
varying vec3 vColor; varying float vPixels; uniform float uFade, uPixel;
void main(){
  float d=length(gl_PointCoord-.5)*2.;
  // White-hot point, soft corona and two faint optical spikes.
  vec2 p=(gl_PointCoord-.5)*vPixels; float r=length(p), unit=max(1.6*uPixel,vPixels*.018);
  float core=exp(-pow(r/unit,2.));
  float corona=.34*exp(-r/(unit*2.6))+.07*exp(-r/(unit*8.));
  float spikes=.3*exp(-abs(p.x)/(unit*.55))*exp(-abs(p.y)/(unit*6.5))+.3*exp(-abs(p.y)/(unit*.55))*exp(-abs(p.x)/(unit*6.5));
  float edge=smoothstep(1.,.55,d);
  gl_FragColor=vec4((vec3(1.)*core+vColor*(corona+spikes)*edge)*uFade*min(1.,length(vColor)),1.);
}`;

export const linkVertex = /* glsl */ `
attribute float aLight;
varying float vLight;
${shadeChunk}
void main(){
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  // Squared, so a line all but disappears behind the words.
  float s=shade(gl_Position.xy/gl_Position.w);
  vLight=aLight*s*s;
}`;
export const linkFragment = /* glsl */ `
precision highp float;
varying float vLight; uniform vec3 uTint; uniform float uFade;
void main(){ gl_FragColor=vec4(uTint*vLight*uFade,1.); }`;

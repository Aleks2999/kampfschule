import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export {THREE};
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}, pick=a=>a[Math.random()*a.length|0];
export const damp=(a,b,r,dt)=>lerp(a,b,1-Math.exp(-r*dt));
export const angDiff=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d};
export const easeOut=t=>1-Math.pow(1-clamp(t),3), easeIn=t=>Math.pow(clamp(t),3), easeIO=t=>{t=clamp(t);return t*t*(3-2*t)};
export const back=t=>{t=clamp(t)-1;return 1+2.7*t*t*t+1.7*t*t};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const PI=Math.PI, D2R=PI/180;

// --- gemeinsame Regler fuer alle Materialien ---
export const G={dark:{value:0},darkCol:{value:new THREE.Color(0x0a0826)},time:{value:0},inkW:{value:1},
  glowPos:{value:V(0,1,0)},glowCol:{value:new THREE.Color(0,0,0)},glowR:{value:4}};

const ramp=new THREE.DataTexture(new Uint8Array([105,175,255,255]),4,1,THREE.RedFormat);
ramp.minFilter=ramp.magFilter=THREE.NearestFilter;ramp.needsUpdate=true;

// Comic-Material: Stufenlicht + Randlicht + Treffer-Blitz + "Raum wird dunkel"
export function toon(o={}){
  const u={uFlash:{value:new THREE.Color(1,1,1)},uFlashA:{value:0},uRim:{value:new THREE.Color(o.rim??0xffffff)},uRimA:{value:o.rimA??0.12},uKeep:{value:o.keep??0},uGlow:{value:o.glow??0}};
  const p={vertexColors:o.map&&!o.vc?false:true,gradientMap:ramp,side:o.side??THREE.FrontSide};
  if(o.map)p.map=o.map;if(o.transparent){p.transparent=true;p.depthWrite=false}
  if(o.alphaTest)p.alphaTest=o.alphaTest;if(o.offset){p.polygonOffset=true;p.polygonOffsetFactor=p.polygonOffsetUnits=-o.offset}
  const m=new THREE.MeshToonMaterial(p);m.userData.u=u;
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,u,{gDark:G.dark,gDarkCol:G.darkCol,gGlowPos:G.glowPos,gGlowCol:G.glowCol,gGlowR:G.glowR});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 wpp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwpp=instanceMatrix*wpp;\n#endif\nvWp=(modelMatrix*wpp).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform vec3 uFlash,uRim,gDarkCol,gGlowPos,gGlowCol;uniform float uFlashA,uRimA,uKeep,uGlow,gDark,gGlowR;')
    .replace('#include <opaque_fragment>',`
      float fr=1.-clamp(dot(normalize(vViewPosition),normal),0.,1.);
      float rimv=smoothstep(.58,.72,fr);
      float dk=gDark*(1.-uKeep);
      outgoingLight=mix(outgoingLight,outgoingLight*gDarkCol*1.6+gDarkCol*.25*diffuseColor.rgb,dk);
      outgoingLight=mix(outgoingLight,outgoingLight*.55,gDark*uKeep);
      float gd=max(0.,1.-length(vWp-gGlowPos)/gGlowR);
      float gl=.35+.65*clamp(dot(normal,normalize((viewMatrix*vec4(gGlowPos-vWp,0.)).xyz)),0.,1.);
      outgoingLight+=(diffuseColor.rgb*.8+.08)*gGlowCol*gl*floor(gd*gd*6.+.6)/6.;
      outgoingLight+=uRim*rimv*(uRimA+gDark*uKeep*1.5);
      outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.35*mix(vec3(1.),gDarkCol*2.+.07,dk),uGlow);
      outgoingLight=mix(outgoingLight,uFlash,uFlashA);
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'toon';
  return m;
}
// Umriss: Rueckseiten, entlang der Normalen aufgeblasen, Dicke bleibt auf dem Bildschirm gleich
export function ink(w=1,col=0x14101f){
  const u={uW:{value:w},uC:{value:new THREE.Color(col)},uA:{value:1}};
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{...u,gInk:G.inkW},vertexShader:`
  #include <common>
  #include <skinning_pars_vertex>
  attribute vec3 onormal;uniform float uW,gInk;
  void main(){
    #include <skinbase_vertex>
    vec3 objectNormal=onormal;
    #include <skinnormal_vertex>
    vec3 transformed=position;
    #include <skinning_vertex>
    vec4 p=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    p=instanceMatrix*p;objectNormal=mat3(instanceMatrix)*objectNormal;
    #endif
    vec4 mv=modelViewMatrix*p;
    vec3 n=normalize(normalMatrix*objectNormal);
    mv.xyz+=n*uW*gInk*clamp(-mv.z,1.2,16.)*.0042/projectionMatrix[1][1]*2.1;
    gl_Position=projectionMatrix*mv;
  }`,fragmentShader:`uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.);
  #include <colorspace_fragment>
  }`});
  m.userData.u=u;return m;
}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
export const M=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx*D2R,ry*D2R,rz*D2R)),V(sx,sy,sz));
export const P={
  box:(w,h,d,r=.02)=>new RoundedBoxGeometry(w,h,d,1,Math.min(r,w/2.01,h/2.01,d/2.01)),
  sph:(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b), cyl:(a,b,h,s=12,o=false)=>new THREE.CylinderGeometry(a,b,h,s,1,o),
  cone:(r,h,s=8)=>new THREE.ConeGeometry(r,h,s), cap:(r,l,s=10)=>new THREE.CapsuleGeometry(r,l,4,s),
  tor:(r,t,a=8,b=20,arc=PI*2)=>new THREE.TorusGeometry(r,t,a,b,arc), ico:(r,d=0)=>new THREE.IcosahedronGeometry(r,d),
  plane:(w,h)=>new THREE.PlaneGeometry(w,h)
};
// viele Einzelteile -> ein Mesh (schnell). Jeder Teil hat Farbe und optional Knochen.
export class GeoB{
  constructor(){this.p=[];this.n=[];this.o=[];this.c=[];this.i=[];this.si=[];this.sw=[];this.cnt=0}
  add(geo,col,mat,bone=0,wf){
    const pos=geo.attributes.position,nor=geo.attributes.normal,N=pos.count,c=new THREE.Color(col),v=V(),n=V();
    const nm=mat?new THREE.Matrix3().getNormalMatrix(mat):null,acc=new Map(),keys=[],flip=mat&&mat.determinant()<0;
    for(let k=0;k<N;k++){
      v.fromBufferAttribute(pos,k);n.fromBufferAttribute(nor,k);
      const key=(v.x*2000|0)+'_'+(v.y*2000|0)+'_'+(v.z*2000|0);keys.push(key);
      if(mat){v.applyMatrix4(mat);n.applyMatrix3(nm).normalize()}
      const a=acc.get(key);if(a)a.add(n);else acc.set(key,n.clone());
      this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.c.push(c.r,c.g,c.b);
      if(wf){const w=wf(v);this.si.push(w[0],w[1]??0,w[3]??0,0);this.sw.push(w[2]===undefined?1:1-w[2],w[2]??0,0,0)}
      else{this.si.push(bone,0,0,0);this.sw.push(1,0,0,0)}
    }
    for(let k=0;k<N;k++){const a=acc.get(keys[k]);const l=a.length()||1;this.o.push(a.x/l,a.y/l,a.z/l)}
    const ix=geo.index,I=ix?ix.count:N;
    for(let k=0;k<I;k+=3){const a=ix?ix.getX(k):k,b=ix?ix.getX(k+1):k+1,d=ix?ix.getX(k+2):k+2;
      if(flip)this.i.push(this.cnt+a,this.cnt+d,this.cnt+b);else this.i.push(this.cnt+a,this.cnt+b,this.cnt+d)}
    this.cnt+=N;return this;
  }
  build(skin){
    const g=new THREE.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));
    f('position',this.p,3);f('normal',this.n,3);f('onormal',this.o,3);f('color',this.c,3);g.setIndex(this.i);
    if(skin){g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.si,4));f('skinWeight',this.sw,4)}
    g.computeBoundingSphere();return g;
  }
  mesh(o={}){const g=this.build(),m=new THREE.Mesh(g,o.mat??toon(o));m.castShadow=o.cast??true;m.receiveShadow=o.recv??true;
    const r=new THREE.Group();r.add(m);r.body=m;if(o.ink!==0){r.line=new THREE.Mesh(g,ink(o.ink??1));r.add(r.line)}return r}
}
// Ringe -> glatter Schlauch (Arme, Beine, Rumpf, Mantel)
export function rings(R,seg=12,caps=true){
  const p=[],ix=[];
  for(const r of R)for(let k=0;k<seg;k++){const a=k/seg*PI*2,c=Math.cos(a),s=Math.sin(a),e=r.sq??1;
    p.push((r.x??0)+Math.sign(c)*Math.pow(Math.abs(c),e)*r.rx,r.y,(r.z??0)+Math.sign(s)*Math.pow(Math.abs(s),e)*(r.rz??r.rx))}
  for(let j=0;j<R.length-1;j++)for(let k=0;k<seg;k++){const a=j*seg+k,b=j*seg+(k+1)%seg,c=a+seg,d=b+seg;ix.push(a,b,c,b,d,c)}
  if(caps)for(const[j,f]of[[0,1],[R.length-1,0]]){const o=p.length/3,r=R[j];p.push(r.x??0,r.y,r.z??0);for(let k=0;k<seg;k++){const a=j*seg+k,b=j*seg+(k+1)%seg;f?ix.push(o,b,a):ix.push(o,a,b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);
  // Orientierung pruefen (Ringe von oben nach unten oder umgekehrt)
  if(R[0].y<R[R.length-1].y){const a=g.index.array;for(let k=0;k<a.length;k+=3){const t=a[k+1];a[k+1]=a[k+2];a[k+2]=t}}
  g.computeVertexNormals();return g;
}
export function canvasTex(w,h,draw,near){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(near){t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false}return t}

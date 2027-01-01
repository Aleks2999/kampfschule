import {THREE,V,G,clamp,damp} from './core.js';
const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
// Ein einziger Nachbearbeitungs-Durchgang mit vielen Reglern
export class Post{
  constructor(r){this.r=r;this.q=2;this.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.tri=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.sc=new THREE.Scene();this.sc.add(this.tri);this.tri.frustumCulled=false;
    const S=(fs,u)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false});
    this.bright=S(`uniform sampler2D t;uniform vec2 px;uniform float th;varying vec2 v;void main(){vec3 c=(texture2D(t,v+px*vec2(-.5,-.5)).rgb+texture2D(t,v+px*vec2(.5,-.5)).rgb+texture2D(t,v+px*vec2(-.5,.5)).rgb+texture2D(t,v+px*.5).rgb)*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c*smoothstep(th,th+.5,l),vec3(6.)),1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},th:{value:1.02}});
    this.blur=S(`uniform sampler2D t;uniform vec2 d;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`,{t:{value:null},d:{value:new THREE.Vector2()}});
    // halbe Groesse: Bild fuer die Tiefenschaerfe (rgb) und weiche Schatten in Ecken (a)
    this.half=S(`uniform sampler2D t,dt;uniform vec2 px,cam;uniform float pr,ao,asp;varying vec2 v;float W(vec2 p){float d=texture2D(dt,p).r;return (cam.y-d*(cam.y-cam.x))/(cam.x*cam.y);}
      void main(){vec3 c=min(texture2D(t,v).rgb,vec3(3.));float o=0.;if(ao>0.){float w=W(v),z=1./w,r=min(.32*pr*w*.5,.09),a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)*3.1416;for(int i=0;i<6;i++){float k=(float(i)+.7)/6.;vec2 q=vec2(cos(a),sin(a))*r*k;q.x/=asp;float d1=(W(v+q)-w)*z*z,d2=(W(v-q)-w)*z*z,m=(d1+d2)*.5;o+=smoothstep(.012,.09,m)*(1.-smoothstep(.45,.9,max(d1,d2)));a+=2.4;}o/=6.;}gl_FragColor=vec4(c,1.-o);}`,{t:{value:null},dt:{value:null},px:{value:new THREE.Vector2()},cam:{value:new THREE.Vector2(.15,120)},pr:{value:2},ao:{value:1},asp:{value:1.7}});
    this.blurA=S(`uniform sampler2D t;uniform vec2 d;varying vec2 v;void main(){vec4 c=texture2D(t,v)*.227;c+=(texture2D(t,v+d*1.385)+texture2D(t,v-d*1.385))*.316;c+=(texture2D(t,v+d*3.23)+texture2D(t,v-d*3.23))*.0703;gl_FragColor=c;}`,{t:{value:null},d:{value:new THREE.Vector2()}});
    const u=this.u={tb:{value:null},dt:{value:null},cam:{value:new THREE.Vector2(.15,120)},dof:{value:0},foc:{value:5},hq:{value:0},mood:{value:0},t:{value:null},b1:{value:null},b2:{value:null},asp:{value:1.7},time:G.time,bloom:{value:.9},ab:{value:0},vig:{value:.25},pix:{value:0},quant:{value:0},flash:{value:new THREE.Color(1,1,1)},flashA:{value:0},inv:{value:0},man:{value:0},manC:{value:new THREE.Color(1,1,0)},spd:{value:0},spdC:{value:new THREE.Color(1,1,1)},ctr:{value:new THREE.Vector2(.5,.5)},rad:{value:0},bars:{value:0},paper:{value:0},sat:{value:1.08},slime:{value:0},res:{value:new THREE.Vector2(1,1)},wob:{value:0}};
    this.comp=S(`uniform sampler2D t,b1,b2,tb,dt;uniform vec2 cam;uniform float dof,foc,hq,mood,asp,time,bloom,ab,vig,pix,quant,flashA,inv,man,spd,rad,bars,paper,sat,slime,wob;uniform vec3 flash,spdC,manC;uniform vec2 ctr,res;varying vec2 v;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      vec3 S(vec2 p){return texture2D(t,p).rgb;}
      void main(){vec2 p=v;
        if(wob>0.)p+=vec2(sin(p.y*22.+time*9.),cos(p.x*18.+time*8.))*.006*wob;
        float sl=0.;vec3 slc=vec3(0.);
        if(slime>0.){vec2 q=p*vec2(asp,1.);float m=0.;for(int i=0;i<9;i++){float f=float(i);vec2 c=vec2(h(vec2(f,1.))*asp,h(vec2(f,2.)));float R=(.05+.1*h(vec2(f,3.)))*min(1.,slime*1.6);c.y-=(1.-slime)*(.2+.5*h(vec2(f,4.)));vec2 d=q-c;if(d.y>0.)d.y*=max(.35,slime*.9);m+=R*R/(dot(d,d)+.0004);}
          sl=smoothstep(.9,1.,m);float hl=smoothstep(.9,1.6,m);p+=(.5-hl)*.03*sl;slc=mix(vec3(.05,.35,.02),vec3(.35,1.,.1),smoothstep(.95,1.25,m))+step(1.9,m)*step(m,2.3)*.5;}
        if(pix>0.){vec2 g=floor(vec2(asp,1.)*res.y/max(pix,1.));p=(floor(p*g)+.5)/g;}
        vec2 d=p-ctr;vec3 c;
        if(rad>.001){c=vec3(0.);for(int i=0;i<8;i++)c+=S(p-d*rad*float(i)*.035);c*=.125;}
        else if(ab>.0005){c=vec3(S(p+d*ab).r,S(p).g,S(p-d*ab).b);}
        else c=S(p);
        if(hq>0.){vec4 B=texture2D(tb,p);if(dof>.01){float d=texture2D(dt,p).r,w=(cam.y-d*(cam.y-cam.x))/(cam.x*cam.y),co=abs(1.-foc*w);c=mix(c,B.rgb,smoothstep(.16,.75,co*(foc*w>1.?.7:1.25))*dof);}c*=mix(vec3(1.),mix(vec3(.36,.26,.46),vec3(1.),B.a),.8);}
        c+=(texture2D(b1,p).rgb*.55+texture2D(b2,p).rgb*.75)*bloom;
        float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);
        // Filmfarben: kuehle Schatten, warme Lichter, etwas mehr Kontrast; mood = Abendlicht in der Entscheidung
        {vec3 k=clamp(c,0.,1.);c+=(k*k*(3.-2.*k)-k)*.3;c=mix(c,c*vec3(.94,.95,1.1)+vec3(.006,.0,.022),(1.-smoothstep(0.,.5,l))*.8);c*=mix(vec3(1.),vec3(1.035,1.,.95),smoothstep(.45,1.,l));
        if(mood>0.){vec3 m=c*mix(vec3(.72,.52,.98),vec3(1.2,.9,.66),smoothstep(.08,.75,l));c=mix(c,m,mood*.75);}}
        if(paper>0.){float ink=smoothstep(.0,.3,l);vec2 q=v*vec2(asp,1.);float g=n(q*180.)*.05+n(q*14.)*.07;vec3 pp=vec3(1.,.965,.88)-g;vec3 mono=mix(vec3(.01,.008,.022),pp,mix(.02,1.,ink));float mx=max(c.r,max(c.g,c.b)),st=(mx-min(c.r,min(c.g,c.b)))/max(mx,.001);vec3 k=mix(mono,c*1.05,smoothstep(.76,.92,st)*smoothstep(.28,.42,mx));c=mix(c,k,paper);}
        if(spd>0.){vec2 q=(v-ctr)*vec2(asp,1.);float a=atan(q.y,q.x),r=length(q);float s=h(vec2(floor(a*38.),floor(time*18.)));float w=abs(fract(a*38.)-.5)*2.;float e=.34+.5*h(vec2(floor(a*38.),floor(time*18.)+7.));float k=step(.52,s)*smoothstep(e,e+.25,r)*step(w,clamp((r-e)*2.2,0.,.85));c=mix(c,spdC,k*spd);}
        if(quant>0.)c=mix(c,floor(c*5.+.5)/5.,quant);
        c=mix(c,slc,sl*.92);
        if(man>0.){float k=smoothstep(.07,.1,l);vec3 m=mix(vec3(.02,.01,.05),manC,k);m=mix(m,vec3(1.),smoothstep(.95,1.,l));if(inv>.5)m=mix(vec3(.02,.01,.05),manC,smoothstep(.93,.97,l));c=mix(c,m,man);}
        vec2 e=(v-.5)*vec2(1.,1.);c*=1.-vig*smoothstep(.25,.85,length(e)*1.25);
        c=mix(c,flash,flashA);
        c*=step(bars,v.y)*step(bars,1.-v.y);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`,u);
    this.rt=null;this.ovS=new THREE.Scene();this.ovC=new THREE.OrthographicCamera(-1,1,1,-1,-1,1);this.trauma=0}
  size(w,h){const o={type:THREE.HalfFloatType,depthBuffer:true,samples:this.q>=2?4:0};for(const k of['rt','a1','b1','a2','b2'])this[k]?.dispose();this.rt=new THREE.WebGLRenderTarget(w,h,o);this.dtx?.dispose();this.dtx=null;if(this.q>=1){this.dtx=this.rt.depthTexture=new THREE.DepthTexture(w,h);this.dtx.type=THREE.UnsignedIntType}for(const k of['h1','h2'])this[k]?.dispose();const q={type:THREE.HalfFloatType,depthBuffer:false};const w2=Math.max(2,w>>1),h2=Math.max(2,h>>1);if(this.q>=1){this.h1=new THREE.WebGLRenderTarget(w2,h2,q);this.h2=new THREE.WebGLRenderTarget(w2,h2,q)}const w1=Math.max(2,w>>2),h1=Math.max(2,h>>2);this.a1=new THREE.WebGLRenderTarget(w1,h1,q);this.b1=new THREE.WebGLRenderTarget(w1,h1,q);this.a2=new THREE.WebGLRenderTarget(w1>>2||1,h1>>2||1,q);this.b2=new THREE.WebGLRenderTarget(w1>>2||1,h1>>2||1,q);this.u.asp.value=w/h;this.ovC.left=-w/h;this.ovC.right=w/h;this.ovC.updateProjectionMatrix()}
  pass(m,to){this.tri.material=m;this.r.setRenderTarget(to);this.r.render(this.sc,this.cam)}
  reset(){const u=this.u;for(const k of['ab','pix','quant','flashA','inv','man','spd','rad','bars','paper','slime','wob'])u[k].value=0;u.mood.value=0;u.sat.value=1.08;u.vig.value=.25;u.ctr.value.set(.5,.5);u.spdC.value.set(1,1,1)}
  render(scene,cam){const r=this.r,u=this.u;u.res.value.set(this.rt.width,this.rt.height);r.autoClear=true;r.setRenderTarget(this.rt);r.render(scene,cam);
    const ov=this.ovS.children.some(c=>c.visible),ao=this.q>=2?1:0,df=ov||u.man.value>0?0:u.dof.value,hq=this.q>=1&&(ao||df>.02)?1:0;u.hq.value=hq;
    if(hq){const H=this.half.uniforms,a=this.h1,b=this.h2,B=this.blurA.uniforms;H.t.value=this.rt.texture;H.dt.value=this.dtx;H.cam.value.set(cam.near,cam.far);H.pr.value=cam.projectionMatrix.elements[5];H.ao.value=ao;H.asp.value=u.asp.value;this.pass(this.half,a);for(const s of df>.02?[1,1.8]:[1]){B.t.value=a.texture;B.d.value.set(s/a.width,0);this.pass(this.blurA,b);B.t.value=b.texture;B.d.value.set(0,s/a.height);this.pass(this.blurA,a)}u.tb.value=a.texture;u.dt.value=this.dtx;u.cam.value.set(cam.near,cam.far);r.setRenderTarget(this.rt)}const d0=u.dof.value;u.dof.value=df;
    if(this.ovS.children.some(c=>c.visible)){r.autoClear=false;r.render(this.ovS,this.ovC);r.autoClear=true}
    if(this.q>0){this.bright.uniforms.t.value=this.rt.texture;this.bright.uniforms.px.value.set(2/this.rt.width,2/this.rt.height);this.pass(this.bright,this.a1);
      const B=(a,b,s)=>{const w=a.width,h=a.height;this.blur.uniforms.t.value=a.texture;this.blur.uniforms.d.value.set(s/w,0);this.pass(this.blur,b);this.blur.uniforms.t.value=b.texture;this.blur.uniforms.d.value.set(0,s/h);this.pass(this.blur,a)};
      B(this.a1,this.b1,1);this.blur.uniforms.t.value=this.a1.texture;this.blur.uniforms.d.value.set(1/this.a1.width,0);this.pass(this.blur,this.a2);B(this.a2,this.b2,1);B(this.a2,this.b2,1.6);u.b1.value=this.a1.texture;u.b2.value=this.a2.texture;u.bloom.value=.9*(1-u.man.value)}
    else{u.b1.value=u.b2.value=null;u.bloom.value=0}
    u.t.value=this.rt.texture;this.pass(this.comp,null);u.dof.value=d0}
}

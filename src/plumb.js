import {stage,V,clamp,smoothstep} from "./core.js";
import {ShaderMaterial,Mesh,CylinderGeometry,TorusGeometry,Group,Color,Shape,ShapeGeometry} from "three";
window.plumbScene=(canvas,{calm,onReady})=>{
  const S=stage(canvas,{calm,pf:58,shadow:8,shift:.2,up:.165,KEY:[[0,V(7.7,6.1,25.4),V(.1,2.6,0)],[.18,V(5,3.4,21),V(0,2.1,0)],[.3,V(-3.6,.6,10.6),V(-1.5,-.7,-.6)],[.44,V(-.2,.5,9.8),V(.5,-.6,-.6)],[.57,V(3.6,2.6,10.4),V(1.6,1.05,-.3)],[.7,V(-3.2,5,10.6),V(-1.7,3.25,-.3)],[.84,V(5.6,1.6,14),V(2.2,-.1,-.2)],[1,V(-8,5.4,22.5),V(.1,2.2,0)]]});
  const {M,plaster:pl,box,soft,cyl,ball,pipe,flow,add}=S,house=new Group();S.sc.add(house);
  const cut=M(0x1d4a3d,{roughness:.7}),cop=M(0xd07a40,{roughness:.34,metalness:.55}),dr=M(0x5d6d68,{roughness:.55}),por=M(0xf7f6f2,{roughness:.22}),st=M(0xb9bfbd,{roughness:.25,metalness:.9}),wood=M(0xb98f62,{roughness:.7}),earth=M(0xcfc7b8,{roughness:1}),glass=M(0xaebfbe,{roughness:.1}),W=7.2,D=3,zb=-D/2,zf=D/2;
  // Shell, cut open at the front like an architect's section
  const slab=(y,w=W,x=0)=>{box(w,.16,D,pl,x,y,0,house);box(w,.16,.05,cut,x,y,zf+.02,house)},wall=(x,y0,y1,t=.16)=>{box(t,y1-y0,D,pl,x,(y0+y1)/2,0,house);box(t,y1-y0,.05,cut,x,(y0+y1)/2,zf+.021,house)};
  slab(-2.08,W+.16);slab(0,W+.16);slab(2.3);slab(4.5);box(W,6.6,.12,pl,0,1.2,zb-.02,house);for(const s of[-1,1])wall(s*W/2,-2.1,4.5);wall(.1,2.3,4.5,.1);wall(-.45,0,2.3,.1);{const sh=new Shape();sh.moveTo(-W/2,0);sh.lineTo(W/2,0);sh.lineTo(0,W/2*Math.tan(.62));sh.closePath();const g=new Mesh(new ShapeGeometry(sh),pl);g.position.set(0,4.55,zb+.04);g.receiveShadow=true;house.add(g);soft(.8,.5,.6,.03,M(0xb98f62),-1.1,4.83,-.6,house);soft(.55,.4,.5,.03,M(0xa9835a),-.35,4.78,-.5,house);soft(.9,.34,.5,.03,M(0x7f9b8d),1.0,4.75,-.6,house)}
  const an=.62,rl=W/2/Math.cos(an)+.35;for(const s of[-1,1]){const g=new Group();g.position.set(0,4.5+Math.tan(an)*W/2+.06,0);g.rotation.z=-s*an;const q=new Group();g.add(q);house.add(g);box(rl,.14,D+.4,M(0x2d3b38,{roughness:.8,bumpMap:S.grain}),s*rl/2,0,0,q);box(rl,.15,.05,cut,s*rl/2,0,zf+.22,q)}
  // Ground around the basement
  for(const s of[-1,1]){box(3.6,2.1,D,earth,s*(W/2+1.9),-1.13,0,house);box(3.6,.1,D+.02,M(0x7f9477),s*(W/2+1.9),-.06,0,house);for(let i=0;i<3;i++)box(3.6,.02,.03,M(0xb0a692),s*(W/2+1.9),-.6-i*.5,zf+.01,house)}
  const winb=(x,y,w,h)=>{box(w+.14,h+.14,.05,pl,x,y,zb+.06,house);box(w,h,.05,glass,x,y,zb+.075,house);box(.03,h,.06,pl,x,y,zb+.09,house);box(w,.03,.06,pl,x,y,zb+.09,house)};
  winb(2.2,1.5,1.1,.75);winb(-2.2,1.25,1.2,1.1);winb(2.1,3.6,1,.95);winb(-2.9,3.75,.6,.6);
  // Basement
  cyl(.44,.44,1.45,por,.85,-1.2,-.75,house);cyl(.455,.455,.07,cop,.85,-.72,-.75,house);cyl(.455,.455,.07,cop,.85,-1.72,-.75,house);cyl(.3,.44,.12,por,.85,-.42,-.75,house);soft(.3,.36,.1,.03,M(0x2d3b38),.85,-1.45,-.3,house);const lamp=ball(.035,M(0xffa24a,{emissive:0xff8a2a,emissiveIntensity:2}),.85,-1.4,-.24,house);
  const wheel=new Group();wheel.position.set(-2.6,-1.05,-.72);house.add(wheel);add(new TorusGeometry(.2,.032,12,36),M(0xd9a441,{roughness:.4,metalness:.5}),0,0,.14,wheel);for(const a of[0,1.571])box(.38,.045,.03,M(0xd9a441,{roughness:.4,metalness:.5}),0,0,.14,wheel).rotation.z=a;cyl(.05,.05,.2,cop,0,0,.05,wheel).rotation.x=1.571;soft(.42,.34,.26,.05,M(0x2d3b38),-2.0,-1.05,-.86,house);cyl(.1,.1,.06,por,-2.0,-1.05,-.71,house).rotation.x=1.571;
  // Kitchen
  for(let i=0;i<4;i++)soft(.74,.82,.7,.02,M(0x2f5a4c,{roughness:.6}),1.0+i*.76,.5,-1.05,house),box(.3,.02,.03,cop,1.0+i*.76,.8,-.69,house);box(3.1,.07,.78,por,2.14,.94,-1.05,house);box(.72,.03,.46,st,2.1,.985,-1.02,house);box(.6,.02,.34,M(0x6f7a78),2.1,1.0,-1.02,house);
  pipe([[2.1,.97,-1.32],[2.1,1.5,-1.32],[2.1,1.5,-1.0],[2.1,1.38,-1.0]],.026,cop,house,.12);soft(1.5,.72,.36,.02,pl,.95,1.75,-1.25,house);soft(1.2,.07,.62,.02,wood,.9,.74,.55,house);for(const x of[.45,1.35])cyl(.03,.03,.7,wood,x,.4,.55,house);for(const x of[.5,1.3])soft(.34,.05,.34,.02,wood,x,.46,1.05,house),cyl(.025,.025,.4,wood,x,.25,1.05,house);
  // Living room
  soft(1.9,.36,.8,.1,M(0x7f9b8d),-2.2,.36,.1,house);soft(1.9,.55,.24,.1,M(0x7f9b8d),-2.2,.66,-.24,house);for(const s of[-1,1])soft(.24,.5,.8,.1,M(0x7f9b8d),-2.2+s*.95,.45,.1,house);cyl(.02,.02,1.4,cop,-.85,.75,-.6,house);cyl(.14,.26,.3,por,-.85,1.5,-.6,house);
  // Bathroom
  soft(1.75,.56,.82,.12,por,-2.55,2.68,-.75,house);const tub=soft(1.5,.04,.58,.015,M(0x8fcfc3,{roughness:.08}),-2.55,2.955,-.75,house);soft(.44,.42,.2,.05,por,-.95,2.98,-1.22,house);cyl(.2,.14,.36,por,-.95,2.58,-.86,house);cyl(.24,.22,.07,por,-.95,2.79,-.84,house);cyl(.03,.03,.03,cop,-.95,3.2,-1.2,house);
  soft(.62,.5,.42,.03,wood,-.3,2.66,-1.22,house);cyl(.24,.16,.14,por,-.3,2.98,-1.2,house);
  const head=cyl(.17,.17,.035,cop,-3.0,4.05,-.75,house);
  // Laundry
  soft(.72,.86,.66,.05,por,1.0,2.82,-1.05,house);cyl(.23,.23,.05,M(0x2d3b38),1.0,2.82,-.71,house).rotation.x=1.571;add(new TorusGeometry(.24,.03,12,40),st,1.0,2.82,-.7,house);soft(1.7,.3,1.2,.08,por,2.55,2.62,-.2,house);soft(1.7,.12,1.2,.05,M(0x7f9b8d),2.6,2.8,-.05,house);soft(.12,.7,1.2,.04,wood,3.4,2.75,-.2,house);
  // Supply (copper) and drain (grey) lines on the back wall
  const z=-1.28,z2=-1.14,R=.045,MA=[[-7.2,-1.05,-.86],[-2.6,-1.05,-.86],[-1.2,-1.05,-.86]],cold=[[-1.2,-1.05,-.86],[-1.2,-.5,-.86],[-1.2,-.5,z],[.85,-.5,z],[.85,-.42,-.75]],
  sh=[[.85,-.4,-.75],[.85,-.22,-.75],[-.15,-.22,-.75],[-.15,-.22,z],[-.15,2.12,z],[-3.0,2.12,z],[-3.0,4.18,z],[-3.0,4.18,-.75],[-3.0,4.06,-.75]],ki=[[.85,-.4,-.75],[.85,-.22,-.75],[2.1,-.22,-.75],[2.1,-.22,z],[2.1,.95,z]],to=[[-1.2,-.5,z2],[-1.2,1.98,z2],[-1.2,2.85,z2]];
  pipe(MA,.07,cop,house);pipe(cold,R,cop,house);pipe(sh,R,cop,house);pipe(ki,R,cop,house);pipe(to,R,cop,house);
  const d1=[[-2.2,2.4,-.75],[-2.2,2.16,-.75],[-.72,2.16,-.75],[-.72,-1.72,-.75],[3.4,-1.78,-.75],[7.2,-1.92,-.75]],d2=[[-.95,2.5,-1.0],[-.95,2.05,-1.0],[-.72,2.05,-1.0],[-.72,-1.72,-1.0],[3.4,-1.78,-1.0],[7.2,-1.92,-1.0]],d3=[[2.1,.9,-.95],[2.1,.2,-.95],[2.6,.2,-.95],[2.6,-1.75,-.95],[7.2,-1.9,-.95]];for(const d of[d1,d2,d3])pipe(d,.075,dr,house,.2);
  const teal=0x35b5a6,warm=0xf0a24a,grey=0x8fd0c4,F={shower:[flow(MA,.082,teal,house),flow(cold,.056,teal,house,{delay:.5}),flow(sh,.056,warm,house,{delay:1}),flow(d1,.09,grey,house,{delay:2.6,rad:.2})],sink:[flow(MA,.082,teal,house),flow(cold,.056,teal,house,{delay:.5}),flow(ki,.056,warm,house,{delay:1}),flow(d3,.09,grey,house,{delay:1.7,rad:.2})],toilet:[flow(MA,.082,teal,house),flow([[-1.2,-1.05,-.86],[-1.2,-.5,-.86],[-1.2,-.5,z2],...to.slice(1)],.056,teal,house,{delay:.5}),flow(d2,.09,grey,house,{delay:1.4,rad:.2})]};
  // Falling water
  const spray=(r0,r1,h,x,y,zz,n)=>{const u={T:S.T,k:{value:0},n:{value:n}},m=new Mesh(new CylinderGeometry(r0,r1,h,48,1,true),new ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:u,vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec2 v;uniform float T,k,n;void main(){float i=floor(v.x*n),r=fract(sin(i*91.7)*437.5);float d=fract(v.y*2.2+T*(2.4+r)+r*7.);float a=smoothstep(.1,.5,d)*smoothstep(.5,.2,abs(fract(v.x*n)-.5));if(1.-v.y>k)discard;gl_FragColor=vec4(.93,.99,.98,a*.8);}"}));m.position.set(x,y,zz);house.add(m);return u.k};
  const K={shower:spray(.13,.26,1.06,-3.0,3.52,-.75,26),sink:spray(.022,.018,.36,2.1,1.19,-1.0,5),toilet:{value:0}};
  let tap="shower",act=-1,wt=0;S.floor(-2.2);S.gm.opacity=0;const tg=new Color();
  // While scrolling, the water follows the part being explained
  const SHOW=[["main"],["main","hot"],["sink"],["shower"],["drain"]];
  S.tick=(dt,P)=>{const tour=P>.2&&P<.93&&act>=0,name=!tour?tap:act===2?"sink":act===3||act===4?"shower":act===1?"hot":"main";for(const n in F)F[n].forEach((f,i)=>f.on=n===name||(n==="shower"&&(name==="hot"?i<3:name==="main"&&i<2))?1:0);let mv=0;
    for(const n of["shower","sink"]){const f=F[n][2],k=K[n],g=f.on&&f.u.h.value>=1&&name===n?1:0;if(k.value!==g){k.value=clamp(k.value+(g?dt*2.6:-dt*3),0,1);mv=1}if(k.value)mv=1}
    const w=tour&&act===0?-5.2:0;if(Math.abs(w-wt)>.01){wt+=(w-wt)*(1-Math.exp(-dt*2.2));wheel.rotation.z=wt;mv=1}return mv};
  onReady&&onReady();return{progress:S.progress,layer(i){act=i;S.wake()},pick(n){tap=n;S.wake()}}};
window.dispatchEvent(new Event("scene"));

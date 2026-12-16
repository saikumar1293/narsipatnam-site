// My Town: Narsipatnam. A 3D miniature of the town on its real street map.
// Map data © OpenStreetMap contributors (ODbL), via Overture Maps. Built with three.js (MIT).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const $=id=>document.getElementById(id);
let DATA;
try{
 const res=await fetch(document.documentElement.dataset.map||'nsp.json');if(!res.ok)throw new Error(res.status);
 const total=+res.headers.get('content-length')||0,rd=res.body.getReader();let got=0,chunks=[];
 for(;;){const {done,value}=await rd.read();if(done)break;chunks.push(value);got+=value.length;$('lmsg').textContent=`Loading the street map… ${Math.round(got/1024)} KB${total?' of '+Math.round(total/1024)+' KB':''}`}
 DATA=JSON.parse(new TextDecoder().decode(await new Blob(chunks).arrayBuffer()));
}catch(e){$('err').textContent='The street map could not be loaded. Reload to try again.';throw e}
$('lmsg').textContent='Drawing Narsipatnam…';
await Promise.race([document.fonts.load('800 54px "Noto Sans Telugu"').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
{
const PI=Math.PI,TAU=PI*2;
const MOBILE=matchMedia('(max-width:900px)').matches;
const REDUCED=matchMedia('(prefers-reduced-motion: reduce)').matches;
let seed=564;const rnd=()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
const R=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const M=20;/* metres per unit */
const [OLAT,OLON]=DATA.origin;const KX=Math.cos(OLAT*PI/180)*111320/M,KZ=110540/M;
const toLL=(x,z)=>[OLAT-z/KZ,OLON+x/KX];
const llq=(x,z)=>{const [a,o]=toLL(x,z);return a.toFixed(6)+','+o.toFixed(6)};
const gmDir=(x,z)=>'https://www.google.com/maps/dir/?api=1&destination='+llq(x,z),gmView=(x,z)=>'https://www.google.com/maps/search/?api=1&query='+llq(x,z);

/* ---------- renderer ---------- */
const canvas=$('scene');let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:true})}catch(e){$('err').textContent='This page needs WebGL, which this browser could not start.';throw e}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,MOBILE?1.5:2));renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
const PAPER=new THREE.Color('#F4F0E8'),NIGHTBG=new THREE.Color('#172036');
const scene=new THREE.Scene();scene.background=PAPER.clone();
scene.fog=new THREE.Fog(PAPER.clone(),560,1150);
const dScene=new THREE.Scene();dScene.background=scene.background;
const camera=new THREE.PerspectiveCamera(30,innerWidth/innerHeight,1,3000);
const dcam=new THREE.PerspectiveCamera(32,innerWidth/innerHeight,.5,2000);
const controls=new OrbitControls(camera,canvas);
Object.assign(controls,{enableDamping:true,dampingFactor:.055,rotateSpeed:.7,zoomSpeed:.85,panSpeed:.8,zoomToCursor:true,maxPolarAngle:1.3,minDistance:9,maxDistance:620,screenSpacePanning:false});
let moving=false;controls.addEventListener('start',()=>{moving=true;fly=null});controls.addEventListener('end',()=>{moving=false});
const dcontrols=new OrbitControls(dcam,canvas);
Object.assign(dcontrols,{enableDamping:true,dampingFactor:.055,rotateSpeed:.7,zoomSpeed:.85,maxPolarAngle:1.35,minDistance:14,maxDistance:120,enabled:false,autoRotate:!REDUCED,autoRotateSpeed:.4});
const hemi=new THREE.HemisphereLight(0xffffff,0xE6D9C4,1.9);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xFFF2DD,2.4);sun.position.set(80,140,60);sun.castShadow=true;
sun.shadow.mapSize.set(MOBILE?2048:4096,MOBILE?2048:4096);Object.assign(sun.shadow.camera,{left:-130,right:130,top:130,bottom:-130,near:10,far:400});sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;scene.add(sun);scene.add(sun.target);

/* ---------- materials ---------- */
const ramp=new THREE.DataTexture(new Uint8Array([120,195,255]),3,1,THREE.RedFormat);ramp.minFilter=ramp.magFilter=THREE.NearestFilter;ramp.needsUpdate=true;
const PAL={plate:'#E2D9C6',field:'#EEE7D8',fieldA:'#DCE6D2',fieldB:'#C9D8B6',fieldC:'#E6DCC2',soil:'#DCCFAE',lot:'#FFFDF7',road:'#D9D5CE',roadL:'#E3DED4',dash:'#FFFDF7',wall:'#FFFDF7',cream:'#F2E3B5',terra:'#D98B70',sun:'#E7C96D',leaf:'#8EAD83',leafD:'#6F9467',sky:'#A9C8DA',pink:'#E3A58C',blue:'#8FA8C9',mint:'#BFD8C2',lilac:'#C9BEDB',
stone:'#D6CFC0',stoneD:'#B9B1A0',water:'#A9C8DA',sand:'#E9DDBF',paddy:'#D2DEBD',cane:'#B3C99C',hill:'#A7BF8E',hillD:'#8FAD7A',coffee:'#5E7F55',oak:'#7FA070',trunk:'#9B7350',wood:'#A9784F',grass:'#C9D8B6',
ink:'#3A3A3A',tank:'#2E2E2E',red:'#C9584A',saffron:'#E8914A',white:'#FFFFFF',steel:'#9AA3AE',green:'#5F9A62',yellow:'#F0C94A',busA:'#C9584A',busB:'#F2E3B5',busG:'#6FA472',bronze:'#7C6A55',skin:'#B07A55',lotus:'#E8A6B5',
shirt1:'#D98B70',shirt2:'#A9C8DA',shirt3:'#E7C96D',shirt4:'#8EAD83',shirt5:'#FFFDF7',tomato:'#D9573F',brinjal:'#6B4C7A',chilli:'#C23B2B',turmeric:'#E3B23C',buff:'#4A4744',sidewalk:'#E9E4D9',police:'#3F5E8C',kfc:'#C8402F',ground:'#EEE7D8'};
const MAT={};for(const k in PAL)MAT[k]=new THREE.MeshToonMaterial({color:PAL[k],gradientMap:ramp});
const winMat=new THREE.MeshBasicMaterial({color:'#9FB2C6'});
const uNight={value:0},uHatch={value:5*Math.min(devicePixelRatio||1,2)};
const HATCH=`float _lum=dot(outgoingLight,vec3(.299,.587,.114));float _base=dot(diffuseColor.rgb,vec3(.299,.587,.114))+.002;float _shade=_lum/_base;
float _l=abs(fract((gl_FragCoord.x-gl_FragCoord.y)/uHatch)-.5);float _line=1.-smoothstep(.08,.17,_l);
float _amt=(1.-smoothstep(.62,.86,_shade))*(1.-uNight*.7);outgoingLight*=1.-_line*_amt*.2;
#include <opaque_fragment>`;
const f3=v=>v.toFixed(3);
function patchMat(mat,win){mat.onBeforeCompile=s=>{s.uniforms.uNight=uNight;s.uniforms.uHatch=uHatch;let pre='uniform float uNight;uniform float uHatch;\n',body=HATCH;
 if(win){const [fh,cw]=win.map(f3);
  s.vertexShader='varying vec3 vLp;varying vec3 vSz;varying vec3 vNo;varying float vSeed;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
vLp=position;vNo=normal;
#ifdef USE_INSTANCING
vSz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vSeed=instanceMatrix[3].x*3.1+instanceMatrix[3].z*7.7;
#else
vSz=vec3(1.);vSeed=0.;
#endif`);
  pre+='varying vec3 vLp;varying vec3 vSz;varying vec3 vNo;varying float vSeed;\nfloat h1(float n){return fract(sin(n)*43758.5453);}\n';
  body=`if(abs(vNo.y)<.5){bool sx=abs(vNo.x)>.5;float u=sx?vLp.z*vSz.z:vLp.x*vSz.x;float hw=(sx?vSz.z:vSz.x)*.5;float y=vLp.y*vSz.y;
 float fl=floor(y/${fh});float fv=fract(y/${fh});float nc=floor(2.*hw/${cw});float of=(2.*hw-nc*${cw})*.5;float uu=u+hw-of;float ci=floor(uu/${cw});float cu=fract(uu/${cw});
 float w=step(.24,cu)*step(cu,.76)*step(.3,fv)*step(fv,.76)*step(0.,uu)*step(ci,nc-1.)*step(y,vSz.y-${fh}*.3)*step(.5,nc);
 float lit=step(.45,h1(ci*1.7+fl*9.1+vSeed+(sx?3.:0.)+(vNo.x+vNo.z)*5.));
 float sh=clamp(dot(outgoingLight,vec3(.33))/max(.01,dot(diffuseColor.rgb,vec3(.33))),.4,1.2);
 vec3 wd=vec3(.56,.64,.72)*sh;vec3 wn=mix(vec3(.12,.15,.27),vec3(1.,.8,.42)*1.5,lit);
 outgoingLight=mix(outgoingLight,mix(wd,wn,uNight),w*.9);}
`+HATCH}
 s.fragmentShader=pre+s.fragmentShader.replace('#include <opaque_fragment>',body)};
 mat.customProgramCacheKey=()=>win?'win'+win.join(','):'hatch';return mat}
for(const k in MAT)patchMat(MAT[k]);
const INK_D=new THREE.Color('#292929'),INK_N=new THREE.Color('#A9BEE6'),HILITE=new THREE.Color('#D98B70');
const lineMat=new THREE.LineBasicMaterial({color:INK_D.clone(),transparent:true,opacity:.78});
const softMat=new THREE.LineBasicMaterial({color:INK_D.clone(),transparent:true,opacity:.3});
const faintMat=new THREE.LineBasicMaterial({color:INK_D.clone(),transparent:true,opacity:.16});

/* ---------- builder ---------- */
const GEO={box:new THREE.BoxGeometry(1,1,1).translate(0,.5,0),ico:new THREE.IcosahedronGeometry(.5,0)};
const cylC={},coneC={};
const cyl=s=>cylC[s]||(cylC[s]=new THREE.CylinderGeometry(.5,.5,1,s).translate(0,.5,0));
const cone=s=>coneC[s]||(coneC[s]=new THREE.ConeGeometry(.5,1,s).translate(0,.5,0));
const _o=new THREE.Object3D(),_m=new THREE.Matrix4();
class Builder{
 constructor(){this.g={};this.e=[];this.s=[];this.w=[];this.f=new THREE.Matrix4()}
 frame(x=0,y=0,z=0,ry=0){_o.position.set(x,y,z);_o.rotation.set(0,ry,0);_o.scale.set(1,1,1);_o.updateMatrix();this.f.copy(_o.matrix);return this}
 add(geo,col,x,y,z,sx,sy,sz,o={}){
  _o.position.set(x,y,z);_o.rotation.set(o.rx||0,o.ry||0,o.rz||0);_o.scale.set(sx,sy,sz);_o.updateMatrix();
  _m.multiplyMatrices(this.f,_o.matrix);let g=geo.clone().applyMatrix4(_m);if(g.index)g=g.toNonIndexed();
  if(g.attributes.uv)g.deleteAttribute('uv');
  if(col==='win')this.w.push(g);else (this.g[col]||(this.g[col]=[])).push(g);
  if(o.edges!==false)(o.soft?this.s:this.e).push(new THREE.EdgesGeometry(g,o.th||28));
  return this}
 box(x,y,z,w,h,d,col,o){return this.add(GEO.box,col,x,y,z,w,h,d,o)}
 cyl(x,y,z,r,h,col,o={}){return this.add(cyl(o.seg||10),col,x,y,z,r*2,h,r*2,o)}
 cone(x,y,z,r,h,col,o={}){return this.add(cone(o.seg||8),col,x,y,z,r*2,h,r*2,o)}
 ball(x,y,z,r,col,o={}){return this.add(GEO.ico,col,x,y,z,r*2,r*2*(o.sq||.9),r*2,{soft:true,...o})}
 geo(g,col,o={}){return this.add(g,col,0,0,0,1,1,1,o)}
 build(parent,lm,user){const out=[];
  for(const k in this.g){const m=new THREE.Mesh(mergeGeometries(this.g[k]),MAT[k]);m.castShadow=m.receiveShadow=true;out.push(m)}
  if(this.w.length)out.push(new THREE.Mesh(mergeGeometries(this.w),winMat));
  if(this.e.length)out.push(new THREE.LineSegments(mergeGeometries(this.e),lm||lineMat));
  if(this.s.length)out.push(new THREE.LineSegments(mergeGeometries(this.s),softMat));
  for(const m of out){if(user)m.userData=user;parent.add(m)}return out}
}
function ribbon(pts,w,y=0){
 const pos=[],idx=[];
 for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
  const tx=b.x-a.x,tz=b.z-a.z,l=Math.hypot(tx,tz)||1,nx=-tz/l*w/2,nz=tx/l*w/2,p=pts[i];
  pos.push(p.x+nx,p.y+y,p.z+nz,p.x-nx,p.y+y,p.z-nz);if(i)idx.push(2*i-2,2*i-1,2*i,2*i-1,2*i+1,2*i)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 if(g.attributes.normal.array[1]<0){idx.reverse();g.setIndex(idx);g.computeVertexNormals()}
 return g}
const V=(a,y=0)=>{const o=[];for(let i=0;i<a.length;i+=2)o.push(new THREE.Vector3(a[i],y,a[i+1]));return o};

/* small props */
function palm(b,x,z,y=0,s=1){const lean=R(-.12,.12);const f0=b.f.clone();_o.position.set(x,y,z);_o.rotation.set(0,R(0,TAU),0);_o.scale.set(1,1,1);_o.updateMatrix();b.f.multiply(_o.matrix);
 b.add(cyl(5),'trunk',0,0,0,.36*s,6*s,.36*s,{rz:lean,soft:true});const tx=-Math.sin(lean)*6*s,ty=6*s*Math.cos(lean);
 for(let i=0;i<7;i++){const a=i/7*TAU;b.add(GEO.box,'leaf',tx+Math.cos(a)*1.2*s,ty-.4*s,Math.sin(a)*1.2*s,.5*s,.12*s,2.8*s,{ry:-a+PI/2,rx:.45,soft:true})}b.f.copy(f0)}
function tree(b,x,z,y=0,s=1,col='leaf'){b.cyl(x,y,z,.22*s,1.4*s,'trunk',{seg:5,soft:true});b.ball(x,y+2.5*s,z,1.5*s,col);b.ball(x+.7*s,y+2.5*s,z+.4*s,1.0*s,col)}
function person(b,x,z,y=0,c){b.cyl(x,y,z,.22,.85,c||pick(['shirt1','shirt2','shirt3','shirt4','shirt5']),{seg:6,soft:true});b.ball(x,y+1.05,z,.2,'skin',{edges:false})}
function buffalo(b,x,z,ry=0){const f0=b.f.clone();_o.position.set(x,0,z);_o.rotation.set(0,ry,0);_o.scale.set(1,1,1);_o.updateMatrix();b.f.multiply(_o.matrix);b.box(0,.5,0,.8,.7,1.7,'buff',{soft:true});b.box(0,.75,1,.5,.45,.6,'buff',{soft:true});for(const [dx,dz] of [[-.3,-.6],[.3,-.6],[-.3,.6],[.3,.6]])b.box(dx,0,dz,.16,.55,.16,'buff',{edges:false});b.f.copy(f0)}
const signs=[];
function telSign(te,en,bg,fg,w=4,h=1){
 const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');
 x.fillStyle=bg;x.fillRect(0,0,512,128);x.strokeStyle=fg;x.lineWidth=6;x.strokeRect(6,6,500,116);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';
 let fs=54;const F=s=>`800 ${s}px "Noto Sans Telugu","Nirmala UI",sans-serif`;x.font=F(fs);while(te&&x.measureText(te).width>470&&fs>20){fs-=2;x.font=F(fs)}
 if(te){x.fillText(te,256,en?52:66);if(en){x.font='600 24px "Inter Tight",sans-serif';x.fillText(en,256,104)}}
 else{let f2=60;const E=s=>`700 ${s}px "Inter Tight",sans-serif`;x.font=E(f2);while(x.measureText(en).width>460&&f2>16){f2-=2;x.font=E(f2)}x.fillText(en,256,66)}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));signs.push(m.material);return m}
function sign(g,m,x,y,z,ry=0){m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m}

/* ---------- landmark models (diorama scale, centred, radius ≈ 15) ---------- */
const MODELS={
 balighattam(b,g,city){
  if(!city){b.box(-11,-.02,0,10,.1,34,'water',{soft:true});b.box(-6.5,-.01,0,1.6,.1,34,'sand',{edges:false})}
  b.frame(3,0,0,-PI/2);
  b.box(0,0,0,12,.5,16,'stone',{soft:true});
  b.box(0,.5,-3,5,3,5,'wall');for(let i=0;i<4;i++){const s=4.4-i*.9;b.box(0,3.5+i*1.3,-3,s,1.3,s,i%2?'cream':'wall')}
  b.cyl(0,8.7,-3,.7,.8,'sun',{seg:8});b.cone(0,9.5,-3,.5,.9,'sun',{seg:8});
  b.box(0,.5,3,7,2.6,5,'cream');for(let x=-3;x<=3;x+=1.5)b.box(x,.5,5.6,.4,2.6,.4,'wall');b.box(0,3.1,3,7.6,.4,6.2,'terra');
  b.cyl(0,.5,7,.18,7,'sun',{seg:6});b.box(0,7.5,7,.6,.3,.6,'sun');
  b.cyl(4.2,.5,-5,1.1,1.8,'terra',{seg:8});b.cone(4.2,2.3,-5,1.1,1.2,'terra',{seg:8});
  b.frame();
  for(let i=0;i<6;i++)b.box(-5.4-i*.8,.0-.04*i,0,1,.25,9,i%2?'stone':'stoneD',{soft:true});
  if(!city){for(const [x,z] of [[-3,-8],[9,-9],[-2,9],[10,8]])palm(b,x,z);
   for(const [x,z] of [[-5,-2],[-6,1.5],[-4.5,3],[-1,-5],[-2,6]])person(b,x,z,.25);
   b.frame(-11,0,-7,.4);b.box(0,0,0,1.3,.5,4,'wood');b.frame();b.frame(-13,0,6,-.3);b.box(0,0,0,1.3,.5,4,'wood');b.frame();
   sign(g,telSign('బలిఘట్టం','Brahmalingeswara Swamy','#FFFDF7','#7a2e1b',4.4,1.1),-3.1,2.4,0,-PI/2)}
  return [{p:[6,10,0],t:'Temple tower',d:'The tower over the sanctum, drawn here in four tiers with a golden finial.'},{p:[-7.5,1,2],t:'Bathing ghats',d:'Steps run down into the Varaha. A dip here is part of the visit, above all at Maha Shivaratri and in Karthika month.'},{p:[-11,1,-7],t:'North-flowing river',d:'Here the Varaha bends to flow north, which local tradition holds especially sacred.'},{p:[-4,7.8,0],t:'Flagstaff',d:'The dhwajasthambham stands on the axis between the entrance and the sanctum.'}]},
 varaha(b,g){
  const c=new THREE.CatmullRomCurve3([[-4,-18],[-7,-8],[-1,0],[-6,8],[-3,18]].map(p=>new THREE.Vector3(p[0],0,p[1])));const pts=c.getSpacedPoints(80);
  b.geo(ribbon(pts,14,.05),'sand',{edges:false});b.geo(ribbon(pts,9,.1),'water',{edges:false});
  b.box(-3.6,.0,0,18,.6,3,'stone');b.box(-3.6,.6,1.35,18,.5,.3,'stoneD');b.box(-3.6,.6,-1.35,18,.5,.3,'stoneD');for(let i=-8;i<=8;i+=4)b.box(-3.6+i,-.5,0,.9,1,2.4,'stoneD');
  for(const [x,z] of [[7,-12],[8,-4],[6,10],[-14,-10],[-15,4],[-13,13],[9,14]])palm(b,x,z,0,.9);
  for(const [x,z] of [[2.5,-9],[3,-10],[2,6]])person(b,x,z,.03);buffalo(b,-9,10,1);buffalo(b,-10,12,.4);
  b.frame(-4,0,-11,.3);b.box(0,0,0,1.3,.5,4,'wood');b.frame();
  return [{p:[-3.6,1.5,0],t:'Bridge',d:'Roads cross the Varaha on low bridges; on the real map one carries the road to Balighattam.'},{p:[-4,1,-11],t:'Country boat',d:'Flat wooden boats work the river when it runs full after the monsoon.'},{p:[2.5,1.5,-9],t:'Sand banks',d:'In summer the river shrinks to channels between wide banks used for washing and grazing.'},{p:[-9,1.5,10],t:'Buffaloes',d:'Herds come down to the water in the afternoon heat.'}]},
 busstand(b,g,city){
  b.box(-7,0,-5,10,4,6,'cream');b.box(-7,4,-5,10.4,.3,6.4,'stone',{soft:true});for(let x=-11;x<=-3;x+=1.6)b.box(x,1.6,-1.98,.9,1,.06,'win',{edges:false});
  b.box(4,0,-1,20,.3,12,'stone',{soft:true});for(let x=-5;x<=13;x+=4.5){b.box(x,.3,-6,.35,4,.35,'steel');b.box(x,.3,4,.35,4,.35,'steel')}
  b.box(4,4.3,-1,20.6,.35,11,'sky');b.box(-12,0,4,2.6,2.2,2.2,'sun');b.box(-12,2.2,4,3.2,.2,2.8,'terra');
  if(!city){for(const [x,z] of [[-10,4],[-10.6,5],[0,4],[1,5.5],[6,4.6],[10,5]])person(b,x,z,.3);for(const [x,z] of [[-14,-11],[14,-11],[-14,10],[15,9]])tree(b,x,z);
   sign(g,telSign('బస్ స్టేషన్','APSRTC · Narsipatnam','#C9584A','#FFFDF7',5.6,1.4),-7,2.6,-1.88,0)}
  for(let i=0;i<3;i++){const v=vehicleModel(i===1?'ghatbus':'bus');v.position.set(-2+i*4.5,.3,-2.5);v.rotation.y=PI;g.add(v)}
  return [{p:[-7,4.5,-5],t:'Station building',d:'Booking counters and waiting hall. The APSRTC depot sits on the plot right next to it on the map.'},{p:[4,4.8,-1],t:'Covered bays',d:'Buses for Visakhapatnam, Anakapalli and Tuni, and ghat services up to Lambasingi and Chintapalli.'},{p:[-12,2.6,4],t:'Tea stall',d:'Open from the first bus at dawn to the last one at night.'}]},
 bazaar(b,g){
  b.box(0,0,0,4.4,.1,30,'road',{soft:true});for(let z=-13;z<14;z+=4)b.box(0,.1,z,.16,.02,1.8,'dash',{edges:false});
  const SH=[['బట్టల షాపు','Cloth','#D98B70'],['బంగారం','Jewellers','#E7C96D'],['ఎరువులు','Seeds & fertiliser','#8EAD83'],['మెడికల్స్','Pharmacy','#A9C8DA'],['హోటల్','Tiffin hotel','#E8914A'],['స్వీట్స్','Sweets','#E3A58C'],['మొబైల్స్','Mobiles','#8FA8C9'],['బ్యాంక్','Bank','#C9BEDB']];let k=0;
  for(const side of [-1,1])for(let z=-12;z<14;z+=4.6){const x=side*5.4,fl=1+Math.floor(rnd()*2.4),ry=side<0?PI/2:-PI/2;
   b.frame(x,0,z,ry);b.box(0,0,0,4.0,fl*1.9+.4,4.2,pick(['wall','cream','pink','mint','sky','lilac']));b.box(0,fl*1.9+.4,0,4.2,.25,4.4,'stone',{soft:true});
   for(let f=1;f<fl;f++)for(let i=-1.2;i<=1.3;i+=1.2)b.box(i,f*1.9+.6,2.11,.7,.8,.06,'win',{edges:false});
   b.box(0,0,2.1,3.2,1.5,.06,'ink',{edges:false});b.add(GEO.box,pick(['terra','saffron','sky','yellow','leaf','red']),0,1.75,2.7,4.0,.12,1.4,{rx:.35});b.frame();
   const s=SH[k++%SH.length];const m=telSign(s[0],s[1],s[2],'#2a1e14',3.4,.85);m.position.set(side*(5.4-2.14),2.6,z);m.rotation.y=side<0?PI/2:-PI/2;g.add(m)}
  for(let i=0;i<14;i++)person(b,pick([-2.6,2.6])+R(-.3,.3),R(-13,13),0);
  for(let i=0;i<4;i++){const v=vehicleModel(pick(['auto','bike','bike']));v.position.set(pick([-1,1]),0,R(-12,12));v.rotation.y=rnd()<.5?0:PI;g.add(v)}
  return [{p:[-3.4,3,-3],t:'Shop fronts',d:'On the real map this stretch is lined with banks, cloth and jewellery shops, mobile stores, pharmacies, lodges and cinemas.'},{p:[0,1.5,5],t:'Main road',d:'Autos, buses and two-wheelers share the road with shoppers from the plains and the hills.'},{p:[3.4,3,9],t:'Tiffin hotels',d:'Idli, dosa and pesarattu from early morning.'}]},
 stadium(b,g,city){
  const ov=(rx,rz,n=40)=>{const s=new THREE.Shape();for(let i=0;i<=n;i++){const a=i/n*TAU;const x=Math.cos(a)*rx,y=Math.sin(a)*rz;i?s.lineTo(x,y):s.moveTo(x,y)}return s};
  const g1=new THREE.ShapeGeometry(ov(11,7.5)).rotateX(-PI/2).translate(0,.05,0),g2=new THREE.ShapeGeometry(ov(8.6,5.2)).rotateX(-PI/2).translate(0,.1,0);
  b.geo(g1,'terra',{soft:true,th:1});b.geo(g2,'grass',{soft:true,th:1});
  b.box(0,.1,0,1.2,.04,3.4,'sand',{edges:false});
  for(let i=0;i<3;i++)b.box(0,i*.6,-9.2-i*.7,14,.6,1.2,'stone',{soft:true});b.box(0,3.2,-10,15,.2,3,'sky');for(const x of[-7,7])b.box(x,0,-10.9,.3,3.2,.3,'steel');
  if(!city){for(let i=0;i<10;i++)person(b,R(-6,6),R(-4,4),.1,pick(['shirt5','shirt2']));for(const [x,z] of [[-13,6],[13,6],[-13,-3],[13,-4],[0,10]])tree(b,x,z)}
  return [{p:[0,.8,0],t:'Cricket pitch',d:'Evening matches and morning practice on the central strip.'},{p:[9,.6,3],t:'Track',d:'A running track rings the ground; walkers use it at dawn.'},{p:[0,3.6,-10],t:'Gallery',d:'Steps and a shaded stand for school sports days and district meets.'}]},
 hospital(b,g,city){
  b.frame(0,0,-2);b.box(0,0,0,16,6,7,'wall');b.box(0,6,0,16.4,.3,7.4,'stone',{soft:true});b.box(0,2.1,3.52,16,.5,.05,'leaf',{edges:false});
  for(let f=0;f<3;f++)for(let x=-7;x<=7;x+=1.6)b.box(x,f*2+.7,3.53,.9,1,.06,'win',{edges:false});
  b.box(0,0,4.5,5,.2,3.5,'stone',{soft:true});b.box(0,2.8,4.6,5.4,.25,3.6,'leaf');for(const x of[-2.3,2.3])b.box(x,0,6.1,.3,2.8,.3,'wall');
  b.box(-1.4,6.3,1,2.8,.4,.8,'wall');b.box(-1.4,6.4,1,.9,.6,.2,'leaf',{edges:false});b.frame();
  if(!city){b.frame(6,0,8,PI/2);b.box(0,.3,0,1.5,1.6,3.4,'white');b.box(0,1.1,0,1.52,.25,3.42,'red',{edges:false});b.frame();for(const [x,z] of [[-12,8],[12,-9],[-12,-8],[11,10]])tree(b,x,z);for(let i=0;i<6;i++)person(b,R(-4,4),R(7,10),0);
   sign(g,telSign('ప్రభుత్వ ఆసుపత్రి','Government Hospital','#FFFDF7','#1f5130',6,1.5),0,4.8,1.6,0)}
  return [{p:[0,6.5,-2],t:'Wards',d:'A three-storey block in the miniature; the real hospital campus sits in the north of town.'},{p:[0,3.2,3],t:'Entrance and casualty',d:'Patients come in from Narsipatnam and from the hill villages up the ghat road.'}]},
 tank(b,g){
  const s=new THREE.Shape();for(let i=0;i<=48;i++){const a=i/48*TAU,r=11+Math.sin(a*3)*1.3+Math.cos(a*5)*.8;const x=Math.cos(a)*r*1.2,y=Math.sin(a)*r*.85;i?s.lineTo(x,y):s.moveTo(x,y)}
  b.geo(new THREE.ShapeGeometry(s).rotateX(-PI/2).translate(0,.05,0),'water',{soft:true,th:1});
  for(let i=0;i<5;i++)b.box(-2,-.04*i,9.8-i*.7,8,.25,.9,i%2?'stone':'stoneD',{soft:true});
  for(let i=0;i<14;i++){const a=R(0,TAU),r=R(2,8);b.add(cyl(10),'leaf',Math.cos(a)*r*1.2,.06,Math.sin(a)*r*.8,R(.6,1.1),.04,R(.6,1.1),{edges:false});if(rnd()<.4)b.ball(Math.cos(a)*r*1.2,.2,Math.sin(a)*r*.8,.18,'lotus',{edges:false})}
  for(let i=0;i<18;i++){const a=i/18*TAU+R(0,.2);if(Math.abs(a-PI/2)<.35)continue;tree(b,Math.cos(a)*15.5,Math.sin(a)*11.5,0,R(.8,1.1))}
  buffalo(b,6,-3,2);buffalo(b,7.5,-1.5,2.5);person(b,-1,9.2,0);person(b,1,9.5,0,'shirt1');
  b.box(-6,0,10,1.6,1.8,1.6,'wall');b.cone(-6,1.8,10,1.2,1.2,'terra',{seg:4,ry:PI/4});
  return [{p:[0,.6,0],t:'Open water',d:'About 16 hectares of water on the map, fed by the monsoon.'},{p:[-2,1,9],t:'Steps',d:'Stone steps for washing and bathing on the town side.'},{p:[6,1.5,-3],t:'Buffaloes',d:'Tanks like this water cattle and recharge the wells around them.'}]},
 ghat(b,g,city){
  const HR0=14,HH=11,HR1=2.5,hr=y=>HR0-(HR0-HR1)*y/HH;
  b.add(new THREE.CylinderGeometry(HR1,HR0,HH,14).translate(0,HH/2,0),'hill',0,0,0,1,1,1);
  const sp=[];for(let i=0;i<=80;i++){const t=i/80,a=PI/2-t*2.6*PI,y=t*8,Rr=hr(y)+1.1;sp.push(new THREE.Vector3(Math.cos(a)*Rr,y+.12,Math.sin(a)*Rr))}
  const cv=new THREE.CatmullRomCurve3([new THREE.Vector3(0,.05,HR0+6),...sp]);b.geo(ribbon(cv.getSpacedPoints(200),2.2,.02),'road',{soft:true,th:1});
  const roadY=a=>{const o=[];for(let k=-3;k<4;k++){const t=(PI/2-a+TAU*k)/(2.6*PI);if(t>=0&&t<=1)o.push(t*8)}return o};
  for(let i=0;i<(city?50:140);i++){const a=R(0,TAU),y=R(.4,10.5);if(roadY(a).some(v=>Math.abs(v-y)<1.6))continue;const r=hr(y)-.3,x=Math.cos(a)*r,z=Math.sin(a)*r;
   if(rnd()<.4){b.cyl(x,y,z,.12,2.2,'trunk',{seg:4,soft:true});b.cone(x,y+1.3,z,.7,3,'oak',{seg:6,soft:true})}else b.ball(x,y+.3,z,R(.45,.7),'coffee')}
  const e=sp[sp.length-1];b.box(e.x,e.y-.12,e.z,.2,2.4,.2,'ink',{edges:false});
  sign(g,telSign('లంబసింగి ↑','Lambasingi','#8EAD83','#13301a',3,.75),e.x,e.y+2.2,e.z,0);
  if(!city){const v=vehicleModel('jeep');v.position.copy(sp[30]);v.rotation.y=Math.atan2(sp[31].x-sp[30].x,sp[31].z-sp[30].z);g.add(v)}
  return [{p:[0,HH+.5,0],t:'Into the Eastern Ghats',d:'The road from Narsipatnam climbs to Lambasingi and Chintapalli. On the board it leaves the town at the north edge.'},{p:[sp[22].x,sp[22].y+1,sp[22].z],t:'Coffee under silver oak',d:'Coffee bushes grow in the shade of tall silver oaks, with pepper vines on the same trees.'},{p:[e.x,e.y+1,e.z],t:'Lambasingi',d:'About 20 km north-west of town in a straight line, at around 1,000 m; winter mornings can touch freezing.'}]}
};

/* ---------- vehicle models ---------- */
function wheel(b,x,z,r=.32,w=.25){b.add(cyl(10),'ink',x,r,z,r*2,w,r*2,{rz:PI/2,edges:false})}
function vehicleModel(k){const b=new Builder(),c=new THREE.Group();
 if(k==='bus'||k==='ghatbus'){b.box(0,.35,0,1.7,1.0,4.6,k==='bus'?'busA':'busG');b.box(0,1.35,0,1.7,.9,4.6,'busB');b.box(0,1.45,0,1.74,.55,4.0,'win',{edges:false});b.box(0,2.25,0,1.6,.12,4.4,'stone',{edges:false});for(const z of[-1.5,1.5]){wheel(b,.75,z,.35);wheel(b,-.75,z,.35)}}
 else if(k==='auto'){b.box(0,.25,0,1.1,.7,1.7,'green');b.box(0,.95,-.1,1.1,.7,1.3,'yellow',{soft:true});b.box(0,1.65,-.1,1.15,.12,1.5,'ink',{edges:false});wheel(b,0,.7,.25);wheel(b,.5,-.55,.25);wheel(b,-.5,-.55,.25)}
 else if(k==='lorry'){b.box(0,.4,1.5,1.6,1.4,1.2,'sky');b.box(0,1.2,2.12,1.4,.45,.05,'win',{edges:false});b.box(0,.4,-.7,1.6,.6,3.2,'wood');b.box(0,1,-.7,1.5,.9,3.1,'cane',{soft:true});for(const z of[1.4,-1.6]){wheel(b,.75,z,.36);wheel(b,-.75,z,.36)}}
 else if(k==='bike'){b.box(0,.3,0,.25,.45,1.1,pick(['ink','red','blue']));person(b,0,-.1,.5,pick(['shirt1','shirt2','shirt3','shirt5']));wheel(b,0,.45,.25,.12);wheel(b,0,-.45,.25,.12)}
 else if(k==='car'){const col=pick(['white','white','red','blue','steel','sky','ink']);b.box(0,.3,0,1.3,.55,2.4,col);b.box(0,.85,-.1,1.2,.5,1.3,col);b.box(0,.9,.56,1.15,.36,.05,'win',{edges:false});b.box(0,.9,-.76,1.15,.36,.05,'win',{edges:false});for(const z of[.75,-.75]){wheel(b,.62,z,.28);wheel(b,-.62,z,.28)}}
 else if(k==='jeep'){b.box(0,.35,0,1.3,.8,2.3,'white');b.box(0,1.15,-.25,1.25,.7,1.5,'leafD');b.box(0,1.25,.52,1.2,.4,.05,'win',{edges:false});for(const z of[.75,-.75]){wheel(b,.6,z,.3);wheel(b,-.6,z,.3)}}
 b.build(c);return c}

/* ---------- landmarks ---------- */
const CATS={cultural:{c:'#D98B70',n:'Temples & culture'},shops:{c:'#E7C96D',n:'Shops & food'},cinema:{c:'#292929',n:'Cinemas'},health:{c:'#7FB5A8',n:'Health'},education:{c:'#E8A6B5',n:'Schools & colleges'},public:{c:'#C9BEDB',n:'Public'},nature:{c:'#8EAD83',n:'Nature'},transport:{c:'#A9C8DA',n:'Transport'}};
const LANDMARKS=[
{id:'balighattam',name:'Balighattam temple',sub:'Brahmalingeswara Swamy temple',te:'బలిఘట్టం',cat:'cultural',pos:[-56,58],h:6,r:60,scale:.42,clear:5.5,
 desc:'A Shiva temple on the bank of the Varaha, south-west of the town centre, where the river bends to flow north.',
 feats:['Temple tower','Bathing ghats','North-flowing river'],tagline:'Where the Varaha turns north',
 intro:'Balighattam sits on the Varaha a couple of kilometres south-west of the town centre. Its Brahmalingeswara Swamy temple is the town’s best-known shrine, and the river here is believed to flow north, which local tradition holds especially sacred.',
 about:[['The river bend','A north-flowing stretch of a river is called uttaravahini, and bathing in one is considered especially meritorious. That is why most visitors walk down the ghats to the water before going into the temple.'],['Festivals','Maha Shivaratri brings the largest crowds, with bathing at dawn and a night-long vigil. Through Karthika month people come for early dips and float lamps on the river.']],
 posNote:'Marked from the map’s Balighattam listing beside the river; the exact temple footprint is not in the data.'},
{id:'varaha',name:'Varaha river',sub:'The river on the south-west edge',te:'వరాహ నది',cat:'nature',pos:[-74,38],h:2,r:110,
 desc:'The Varaha comes down from the Eastern Ghats and curves along the south-west edge of town, past Balighattam.',
 feats:['Bridge','Sand banks','Bathing ghats'],tagline:'Down from the hills, past the town',
 intro:'On the real map the Varaha enters the board from the west, swings south past Balighattam and leaves to the south. A road bridge carries traffic across it near the temple.',
 about:[['Through the year','After the south-west monsoon the river runs wide and brown; by summer it shrinks to channels between sand banks used for washing, grazing and crossing on foot.'],['On the board','The river line comes from OpenStreetMap; its width is drawn at about 60 m.']]},
{id:'busstand',name:'RTC bus station',sub:'APSRTC bus station and depot',te:'బస్ స్టేషన్',cat:'transport',pos:[8.9,-10.5],h:4,r:55,scale:.3,clear:4.2,
 desc:'The APSRTC bus station, with the depot on the plot next door. Buses leave for the coast and up the ghat road into the Agency.',
 feats:['Covered bays','Depot next door','Ghat services'],tagline:'Where every journey starts',
 intro:'The RTC complex stands just off the main road in the middle of town, behind the Sri Kanakadurga Temple on the Saradanagar side of the junction, beside the APSRTC depot, which the map shows as a walled plot. Buses run to Visakhapatnam, Anakapalli and Tuni on the plains and climb the ghat road to Lambasingi and Chintapalli.',
 about:[['Busiest at dawn','The first buses bring vegetables and produce in from the villages and take workers and students out to the coast.'],['Around it','The streets around the station are the town’s busiest, with lodges, hotels, banks and cinemas within a few minutes’ walk.']]},
{id:'bazaar',name:'Main road bazaar',sub:'Shops along the main road',te:'మెయిన్ రోడ్',cat:'shops',pos:[-2,-20],h:3,r:50,
 desc:'The densest cluster of shops on the map: banks, cloth and jewellery shops, mobile stores, pharmacies, hotels and cinemas along the main road.',
 feats:['Banks','Cloth and gold','Mobiles','Cinemas'],tagline:'The town’s shop window',
 intro:'The main road through the centre carries most of Narsipatnam’s shops. Within a few hundred metres the map lists dozens of banks, finance companies, clothing and jewellery stores, mobile shops, pharmacies, hotels and two cinemas.',
 about:[['Who shops here','Townspeople, farmers from the plains and families down from the hill villages, so the bazaar sells everything from seeds and fertiliser to phones and wedding silk.'],['Peak hours','Mornings and evenings, and the days around festivals.']]},
{id:'stadium',name:'NTR Mini Stadium',sub:'The town’s sports ground',te:'ఎన్టీఆర్ మినీ స్టేడియం',cat:'public',pos:[-19.5,-24.2],h:3,r:46,scale:.3,clear:3.5,
 desc:'The town’s main sports ground, a short walk from the bazaar.',
 feats:['Track','Cricket pitch','Gallery'],tagline:'Mornings on the track',
 intro:'NTR Mini Stadium is the open ground at the heart of the town, used for cricket, athletics, school sports days and public events.',
 about:[['Through the day','Walkers and runners use the track at dawn; cricket takes over in the evenings and on holidays.'],['On the board','The ground is drawn as a stylised oval at the stadium’s mapped position.']]},
{id:'hospital',name:'Government Hospital',sub:'The town’s public hospital',te:'ప్రభుత్వ ఆసుపత్రి',cat:'health',pos:[-15.9,-65.5],h:4,r:50,scale:.32,clear:4,
 desc:'The public hospital in the north of town, serving Narsipatnam and the villages around it.',
 feats:['Wards','Casualty','Ambulances'],tagline:'Care for the town and the hills',
 intro:'The Government Hospital stands in the north of town, off the road that leads towards the ghats. Patients come from the town and from the surrounding villages, including the hill villages up the ghat road.',
 about:[['On the board','The building is drawn as a stylised three-storey block at the hospital’s mapped position.']]},
{id:'tank',name:'Town tank',sub:'Cheruvu on the east side',te:'చెరువు',cat:'nature',pos:[43.5,-19.3],h:2,r:80,
 desc:'A large tank on the east side of town, about 16 hectares of water on the map.',
 feats:['Open water','Steps','Lotus'],tagline:'Monsoon water, kept for the dry months',
 intro:'Tanks, or cheruvulu, have watered this part of Andhra for centuries. This one, east of the town centre, covers about 16 hectares on the map; a larger one lies to the west, near the river.',
 about:[['What tanks do','They catch monsoon rain and run-off, water cattle, feed small irrigation channels and recharge the wells around them.'],['On the board','The shoreline is the mapped outline from OpenStreetMap.']]},
{id:'ghat',name:'Road to Lambasingi',sub:'Into the Eastern Ghats',te:'లంబసింగి ఘాట్',cat:'nature',pos:[-31,-90],h:7,r:70,scale:.42,clear:9,
 desc:'The Narsipatnam – Lambasingi road leaves the board at its north edge and climbs into the Eastern Ghats.',
 feats:['Hairpin bends','Coffee and pepper','Agency villages'],tagline:'The road up to the Agency',
 intro:'North of town the Lambasingi road starts its climb into the Eastern Ghats, through forest and coffee estates to Lambasingi and on to Chintapalli. The hill on the board stands in for the ghats beyond the map.',
 about:[['Lambasingi','At about 1,000 m, Lambasingi is known for misty winter mornings that can fall close to freezing, earning it the name “Kashmir of Andhra”. It lies about 20 km north-west of Narsipatnam in a straight line; the road is longer.'],['Alluri Sitarama Raju','These hills were the ground of the Rampa rebellion against British rule, led by Alluri Sitarama Raju. His memorial is at Krishnadevipeta, about 25 km west of Narsipatnam in a straight line.']],
 timeline:[['Aug 1922','Raids on the Chintapalli, Krishnadevipeta and Rajavommangi police stations begin the Rampa rebellion.'],['1922–24','Guerrilla war across the Agency hills.'],['7 May 1924','Alluri Sitarama Raju is captured and killed.'],['4 July','His birth anniversary is marked across the region.']],
 posNote:'The road’s exit point is from the map; the hill itself is drawn.'}
];
/* ---------- more landmarks, each sized to its real footprint ---------- */
function footprint(x,z,def){let best=-1;DATA.buildings.forEach((b,i)=>{if(best>=0)return;const [bx,bz,w,d,a]=b,dx=x-bx,dz=z-bz,c=Math.cos(a),s=Math.sin(a),u=dx*c+dz*s,v=-dx*s+dz*c;if(Math.abs(u)<=w/2+.05&&Math.abs(v)<=d/2+.05)best=i});
 if(best>=0){const [bx,bz,w,d,a]=DATA.buildings[best];return {x:bx,z:bz,w:Math.max(w,.6),d:Math.max(d,.5),a,idx:best,real:true}}
 let nb=null,nd=1e9;for(const b of DATA.buildings){const dd=Math.hypot(b[0]-x,b[1]-z);if(dd<nd){nd=dd;nb=b}}
 return {x,z,w:def[0],d:def[1],a:nb?nb[4]:0,idx:-1,real:false}}
const PADF=(b,W,D)=>b.box(0,0,0,W+.4,.2,D+.4,'stoneD',{soft:true});
function winRows(b,W,D,fl,FH,y0,sides=false){const n=Math.max(1,Math.floor(W/1.7));for(let f=0;f<fl;f++){const y=y0+f*FH+FH*.33,ww=Math.min(.9,W/n*.55);
 for(let i=0;i<n;i++){const x=-W/2+(i+.5)*W/n;b.box(x,y,D/2+.02,ww,FH*.38,.06,'win',{edges:false});b.box(x,y,-D/2-.02,ww,FH*.38,.06,'win',{edges:false})}
 if(sides){const m=Math.max(1,Math.floor(D/1.9)),wd=Math.min(.9,D/m*.55);for(let i=0;i<m;i++){const z=-D/2+(i+.5)*D/m;b.box(W/2+.02,y,z,.06,FH*.38,wd,'win',{edges:false});b.box(-W/2-.02,y,z,.06,FH*.38,wd,'win',{edges:false})}}}}
function lsign(g,l,x,y,z,w,ry=0){const S=l.sg||['#FFFDF7','#292929'];return sign(g,telSign(l.st||'',l.sn||l.name.toUpperCase(),S[0],S[1],w,w/4),x,y,z,ry)}
function crowd(b,l,n,W,z0){if(l.md>3.6)return;for(let i=0;i<n;i++)person(b,R(-W/2,W/2),z0+R(0,1.6),.2)}
function veh(g,k,x,z,ry,s){const v=vehicleModel(k);v.scale.setScalar(s);v.position.set(x,.2,z);v.rotation.y=ry;g.add(v)}
const GEN={
 cinema(b,g,W,D,FH,l,city){const h=FH*2.4;PADF(b,W,D);b.box(0,.2,0,W,h,D,'cream');b.box(0,.2+h,0,W+.2,.25,D+.2,'stone',{soft:true});b.box(W*.22,.45+h,-D*.18,W*.2,FH*.25,D*.24,'stone');
  const mh=Math.min(h*.3,FH*.9),sw=Math.min(W*.86,mh*3.7);b.box(0,h*.62,D/2+.15,W*.94,mh,.3,'terra');lsign(g,l,0,h*.62+mh/2,D/2+.32,sw);
  for(let i=-1;i<=1;i++)b.box(i*W*.28,.5,D/2+.05,W*.17,h*.36,.08,['yellow','sky','pink'][i+1]);
  b.box(0,h*.44,D/2+.9,W*.42,.15,1.8,'sky');for(const s of[-1,1])b.box(s*W*.19,.2,D/2+1.65,.15,h*.44-.2,.15,'steel');
  b.box(W/2-1,.2,D/2+1.6,1.4,FH*.55,1.2,'sun');if(!city)crowd(b,l,8,W*.6,D/2+.6);
  return [{p:[0,h+1,0],t:'Screen hall',d:`The hall sits on its mapped footprint, about ${l.areaS} m².`},{p:[0,h*.62+mh+.4,D/2+.4],t:'Marquee',d:'The name board and the current film’s banners face the street.'},{p:[W/2-1,FH*.55+.8,D/2+1.6],t:'Ticket counter',d:'Tickets, snacks and the crowd before the evening show.'}]},
 mall(b,g,W,D,FH,l,city){const fl=l.fl||(W<12?3:4),h=fl*FH;PADF(b,W,D);b.box(0,.2,0,W,h,D,l.col||'wall');b.box(0,.2+h,0,W+.15,.25,D+.15,'stone',{soft:true});winRows(b,W,D,fl,FH,.2,true);
  b.box(0,.2+FH*.15,D/2+.03,W*.86,h-FH*.6,.08,'win',{edges:false});for(let i=0;i<=5;i++)b.box(-W*.43+i*W*.172,.2,D/2+.1,.14,h-.2,.14,'stone',{edges:false});
  const sw=Math.min(W*.8,FH*3);b.box(0,h+.45,D/2-.3,sw+.3,sw/4+.3,.3,'terra');lsign(g,l,0,h+.45+sw/8+.15,D/2-.13,sw);
  b.box(0,FH*.75,D/2+.9,W*.3,.15,1.8,'terra');if(!city)crowd(b,l,10,W*.8,D/2+.5);
  return [{p:[0,h*.5,D/2+.4],t:'Shop floors',d:`${fl} floors in this model, on a footprint of about ${l.areaS} m².`},{p:[0,h+sw/4+1,D/2],t:'Signboard',d:'The name board on the roof, visible from the road.'},{p:[0,FH*.9,D/2+1.6],t:'Entrance',d:'A canopy over the doors, with two-wheelers parked out front.'}]},
 hospital(b,g,W,D,FH,l,city){const fl=l.fl||3,h=fl*FH;PADF(b,W,D);b.box(0,.2,0,W,h,D,l.col||'wall');b.box(0,.2+h,0,W+.2,.25,D+.2,'stone',{soft:true});
  b.box(0,.2+FH*.92,D/2+.02,W,.3,.05,'leaf',{edges:false});winRows(b,W,D,fl,FH,.2,true);
  const cs=Math.min(W,D)*.3;b.box(0,h+.45,0,cs,.3,cs*.3,'red');b.box(0,h+.45,0,cs*.3,.3,cs,'red');
  const ew=Math.min(W*.4,5);b.box(0,.2,D/2+1,ew,.15,2,'stone',{soft:true});b.box(0,FH*.8,D/2+1,ew+.3,.2,2.1,'leaf');for(const s of[-1,1])b.box(s*ew/2,.2,D/2+1.9,.15,FH*.8-.2,.15,'wall');
  lsign(g,l,0,h-FH*.32,D/2+.06,Math.min(W*.85,FH*3.2));
  if(!city){crowd(b,l,5,W*.5,D/2+2);if(W>6)veh(g,'jeep',W/2-1.5,D/2+3,PI/2,2.4/l.md)}
  return [{p:[0,h*.55,D/2+.3],t:'Wards',d:`${fl} floors in this model, about ${l.areaS} m² on the ground.`},{p:[0,FH*.8+.6,D/2+1.5],t:'Entrance',d:'Out-patients start queuing here early in the morning.'},{p:[0,h+1,0],t:'Red cross',d:'Drawn on the roof so the building reads as a hospital from above.'}]},
 clinic(b,g,W,D,FH,l,city){return GEN.hospital(b,g,W,D,FH,Object.assign(l,{fl:l.fl||2,col:l.col||'mint'}),city)},
 police(b,g,W,D,FH,l,city){const wh=FH*.3,t=.35,ts=2.8/l.md;b.box(0,0,0,W,.05,D,'field',{soft:true});
  b.box(0,0,-D/2,W,wh,t,'cream');b.box(-W/2,0,0,t,wh,D,'cream');b.box(W/2,0,0,t,wh,D,'cream');
  const gw=Math.min(W*.18,4);for(const s of[-1,1])b.box(s*(W/4+gw/4),0,D/2,W/2-gw/2,wh,t,'cream');for(const s of[-1,1])b.box(s*gw/2,0,D/2,.6,wh*2,.6,'police');
  const bw=Math.min(W*.42,16),bd=Math.min(D*.3,8),bz=-D*.12;b.frame(0,0,bz);PADF(b,bw,bd);b.box(0,.2,0,bw,FH*2,bd,'cream');b.box(0,.2+FH*2,0,bw+.2,.25,bd+.2,'police');b.box(0,.2+FH*.95,bd/2+.02,bw,.3,.05,'police',{edges:false});winRows(b,bw,bd,2,FH,.2,true);b.frame();
  lsign(g,l,0,FH*1.65,bz+bd/2+.08,Math.min(bw*.8,FH*3));
  b.cyl(bw/2+1.5,0,bz+bd/2+2,.08,FH*2.2,'steel',{seg:5});b.box(bw/2+2.05,FH*2.2-.6,bz+bd/2+2,1.1,.7,.05,'saffron',{edges:false});
  const n=Math.floor((W+D)/3);for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.cos(a)*(W/2-1.6),z=Math.sin(a)*(D/2-1.6);if(z>0&&Math.abs(x)<gw*1.5)continue;tree(b,x,z,0,ts)}
  if(!city)veh(g,'jeep',-bw/2+1,bz+bd/2+3,0,2.4/l.md);
  return [{p:[0,FH*2+1,bz],t:'Station building',d:'Drawn towards the back of the compound; the layout inside the wall is not in the map data.'},{p:[0,wh*2+.8,D/2],t:'Gate',d:'The entrance from the road.'},{p:[W/2-2,wh+1,0],t:'Compound',d:`The walled compound on the map covers about ${(l.area/1e4).toFixed(1)} hectares.`}]},
 post(b,g,W,D,FH,l,city){const fl=2,h=fl*FH;PADF(b,W,D);b.box(0,.2,0,W,h,D,'cream');b.box(0,.2+h,0,W+.2,.3,D+.2,'red');b.box(0,.2+FH*.95,D/2+.02,W,.25,.05,'red',{edges:false});winRows(b,W,D,fl,FH,.2,true);
  lsign(g,l,0,h-FH*.32,D/2+.06,Math.min(W*.85,FH*3.2));b.cyl(W/2-1,.2,D/2+1.2,.4,FH*.45,'red',{seg:12});b.cyl(W/2-1,.2+FH*.45,D/2+1.2,.46,.15,'red',{seg:12});
  if(!city)crowd(b,l,4,W*.5,D/2+.6);
  return [{p:[0,h+1,0],t:'Head post office',d:`Drawn on its mapped footprint of about ${l.areaS} m².`},{p:[W/2-1,FH*.45+1.2,D/2+1.2],t:'Post box',d:'The red pillar box out front.'},{p:[0,FH*.6,D/2+.5],t:'Counters',d:'Stamps, parcels, Speed Post and savings accounts.'}]},
 bank(b,g,W,D,FH,l,city){const fl=l.fl||2,h=fl*FH;PADF(b,W,D);b.box(0,.2,0,W,h,D,'wall');b.box(0,.2+h,0,W+.2,.25,D+.2,'blue');b.box(0,.2+FH*.95,D/2+.02,W,.3,.05,'blue',{edges:false});winRows(b,W,D,fl,FH,.2,true);
  lsign(g,l,0,l.sn2?.2+FH*1.45:h-FH*.32,D/2+.06,Math.min(W*.85,FH*3.2));if(l.sn2){const sw=Math.min(W*.9,FH*3.6),S=l.sg2||['#FFFDF7','#292929'];sign(g,telSign('',l.sn2,S[0],S[1],sw,sw/4),0,h-FH*.35,D/2+.06)}b.box(-W/2+1.2,.2,D/2+.9,1.6,FH*.7,1.4,'sky');if(!city)crowd(b,l,4,W*.5,D/2+.6);
  return [{p:[0,h+1,0],t:l.sn2?'Five storeys':'Branch',d:l.sn2?'The bank is on the lower floors; Sri Vishnu Tejam Elite, a hotel and banquet venue, has the floors above.':`A ${fl}-storey building in this model, about ${l.areaS} m² on the map.`},{p:[-W/2+1.2,FH*.7+1,D/2+.9],t:'ATM',d:'A cash machine kiosk beside the entrance.'}]},
 school(b,g,W,D,FH,l,city){const fl=l.fl||2,h=fl*FH;PADF(b,W,D);b.box(0,.2,0,W,h,D,l.col||'sun');b.box(0,.2+h,0,W+.2,.25,D+.2,'terra');winRows(b,W,D,fl,FH,.2,true);b.box(0,.2+FH,D/2+.5,W,.15,1,'stone');
  b.box(0,0,D/2+3.2,W,.06,4.6,'grass',{soft:true});lsign(g,l,0,h-FH*.3,D/2+.08,Math.min(W*.5,FH*3));
  b.cyl(W/2-1.5,0,D/2+4.5,.06,FH*1.8,'steel',{seg:5});b.box(W/2-1,FH*1.8-.5,D/2+4.5,1,.6,.04,'saffron',{edges:false});
  if(!city)for(let i=0;i<10;i++)person(b,R(-W/2+1,W/2-1),R(D/2+1.6,D/2+5),.06,pick(['shirt5','shirt2']));
  return [{p:[0,h+1,0],t:l.type==='college'?'College block':'Classroom block',d:l.fp.real?`The main block on the map covers about ${l.areaS} m².`:'The building outline is not in the map data, so this block’s size is assumed.'},{p:[0,.8,D/2+3.2],t:'Playground',d:'Assembly in the morning and games in the evening; the playground here is drawn.'}]},
 temple(b,g,W,D,FH,l,city){PADF(b,W,D);b.box(0,.2,0,W,.4,D,'stone',{soft:true});const s0=Math.min(W,D)*.42,sz=-D*.18;
  b.box(0,.6,sz,s0,FH*.9,s0,'wall');for(let i=0;i<4;i++){const s=s0*(.92-i*.18);b.box(0,.6+FH*.9+i*FH*.42,sz,s,FH*.42,s,i%2?'cream':'wall')}
  const top=.6+FH*.9+4*FH*.42;b.cyl(0,top,sz,s0*.12,s0*.15,'sun',{seg:8});b.cone(0,top+s0*.15,sz,s0*.1,s0*.18,'sun',{seg:8});
  const mw=Math.min(W*.7,s0*1.3),mdp=Math.max(D*.28,1.5),mz=sz+s0/2+mdp/2;b.box(0,.6,mz,mw,FH*.75,mdp,'cream');b.box(0,.6+FH*.75,mz,mw+.3,.2,mdp+.3,'terra');
  b.cyl(0,.6,Math.min(D/2-.3,mz+mdp/2+.8),.07,FH*1.8,'sun',{seg:6});lsign(g,l,0,.6+FH*.45,mz+mdp/2+.05,Math.min(mw*.9,FH*2.6));
  if(!city)crowd(b,l,5,W*.6,D/2+.3);
  return [{p:[0,top+1,sz],t:'Tower',d:'A tiered tower over the sanctum, stylised in this model.'},{p:[0,FH*.75+1,mz],t:'Hall',d:'The pillared hall in front of the shrine, where devotees gather.'},{p:[0,FH*1.8+.8,Math.min(D/2-.3,mz+mdp/2+.8)],t:'Flagstaff',d:'The flag mast on the axis of the shrine.'}]},
 junction(b,g,W,D,FH,l,city){const r=Math.min(W,D)/2;
  b.cyl(0,0,0,r*.62,.28,'stoneD',{seg:28});b.cyl(0,.28,0,r*.55,.05,'grass',{seg:28,edges:false});b.cyl(0,.33,0,r*.3,.04,'sand',{seg:20,edges:false});
  b.box(0,.33,0,1.1,.5,1.1,'stone');b.box(0,.83,0,.7,FH*1.5,.7,'cream');b.box(0,.83+FH*1.5,0,.95,.22,.95,'red');
  for(let i=0;i<8;i++){const a=i/8*TAU;b.box(Math.cos(a)*r*.45,.33,Math.sin(a)*r*.45,.35,.35,.35,i%2?'leaf':'leafD',{edges:false})}
  const sx=r*.38,sz=r*.38;b.cyl(sx,.33,sz,.07,FH*1.1,'steel',{seg:6});b.cyl(-sx,.33,sz,.07,FH*1.1,'steel',{seg:6});lsign(g,l,0,.33+FH*1.1+FH*.25,sz+.05,FH*1.9);
  if(!city)for(let i=0;i<5;i++){const a=R(0,TAU);person(b,Math.cos(a)*(r*.72),Math.sin(a)*(r*.72),0)}
  return [{p:[0,.83+FH*1.5+.6,0],t:'Traffic island',d:'A raised island marks the middle of the crossing. Its exact look is not in the map data, so the pillar and planting here are drawn.'},{p:[0,.33+FH*1.35,sz],t:'Signboard',d:'The name of the junction, as people in town call it.'},{p:[r*.7,.4,-r*.2],t:'Four ways',d:'The main road runs through, and the Narsipatnam – Lambasingi road leaves it here for the ghat road up to Lambasingi and Chintapalli.'}]},
 park(b,g,W,D,FH,l,city){const ts=2.8/l.md;b.box(0,0,0,W,.12,D,'grass',{soft:true});b.box(0,.12,0,W,.02,1,'sand',{edges:false});b.box(0,.12,0,1,.02,D,'sand',{edges:false});
  b.cyl(0,.12,0,1.6,.3,'stone',{seg:16});b.box(0,.42,0,.6,FH*.5,.6,'stone');
  const n=Math.floor((W+D)/2.2);for(let i=0;i<n;i++){const a=i/n*TAU;tree(b,Math.cos(a)*(W/2-1.2),Math.sin(a)*(D/2-1.2),.12,ts,i%3?'leaf':'leafD')}
  for(const [x,z] of [[2.5,1.4],[-2.5,-1.4]])b.box(x,.12,z,1.4,.35,.4,'wood');
  const sw=Math.min(W*.6,FH*3);for(const s of[-1,1])b.box(s*sw/2,0,D/2+.3,.15,FH*.5+sw/8,.15,'steel');lsign(g,l,0,FH*.5,D/2+.38,sw);
  if(!city)for(let i=0;i<6;i++)person(b,R(-W/3,W/3),R(-D/3,D/3),.14);
  return [{p:[0,FH*.5+1,0],t:'Centre',d:'Paths meet at a small centrepiece in this model.'},{p:[W/2-1.2,4*ts+1,0],t:'Shade trees',d:'Trees line the edge. The park’s outline is not in the map data, so its size here is assumed.'}]},
 fuel(b,g,W,D,FH,l,city){b.box(0,0,0,W+1,.12,D+1,'road',{soft:true});const cw=W*.75,cd=D*.6,ch=FH*1.2;for(const sx of[-1,1])for(const sz of[-1,1])b.box(sx*cw*.35,.12,sz*cd*.3,.2,ch,.2,'steel');b.box(0,.12+ch,0,cw,.35,cd,'white');b.box(0,.12+ch+.35,0,cw+.05,.18,cd+.05,'blue',{edges:false});
  for(const sx of[-1,1])b.box(sx*cw*.2,.12,0,.6,FH*.35,1.2,'red');b.box(0,.12,-D/2+.6,W*.4,FH*.7,1.2,'wall');
  b.cyl(W/2,0,D/2,.12,FH*1.4,'steel',{seg:6});lsign(g,l,W/2,FH*1.4+FH*.15,D/2+.15,FH*1.2);
  if(!city){veh(g,'bike',-cw*.2+.9,0,0,2.4/l.md);veh(g,'auto',cw*.2+1.1,0,PI,2.4/l.md)}
  return [{p:[0,ch+1,0],t:'Canopy',d:'Pumps under a canopy, on the mapped footprint.'},{p:[W/2,FH*1.6+1,D/2],t:'Price board',d:'The tall sign with the brand and the day’s prices.'}]},
 food(b,g,W,D,FH,l,city){const h=FH*1.3;PADF(b,W,D);b.box(0,.2,0,W,h,D,'wall');b.box(0,.2+h,0,W+.15,.25,D+.15,'kfc');
  const n=Math.max(2,Math.floor(W/1.4));for(let i=0;i<n;i++)b.box(-W/2+(i+.5)*W/n,.2+h*.55,D/2+.03,W/n*.45,h*.42,.06,'kfc',{edges:false});
  b.box(0,.2,D/2+.03,W*.6,h*.45,.06,'win',{edges:false});const sw=Math.min(W*.7,FH*1.8);b.box(0,.45+h,D/2-.25,sw,.12,.12,'ink');lsign(g,l,0,.57+h+sw/8,D/2-.25,sw);
  if(!city)crowd(b,l,4,W*.6,D/2+.4);
  return [{p:[0,h+sw/4+1,D/2],t:'Signboard',d:'The outlet’s name board above the front.'},{p:[0,h*.3+.5,D/2+.4],t:'Counter',d:'Glass front to the order counter.'}]},
 store(b,g,W,D,FH,l,city){const fl=l.fl||2,h=fl*FH;PADF(b,W,D);b.box(0,.2,0,W,h,D,l.col||'cream');b.box(0,.2+h,0,W+.15,.25,D+.15,'stone',{soft:true});winRows(b,W,D,fl,FH,.2,false);
  b.box(0,.2,D/2+.04,W*.8,FH*.62,.06,'win',{edges:false});const sw=Math.min(W*.9,FH*2.6);b.box(0,.2+FH*.74,D/2+.12,sw+.2,sw/4+.2,.15,'ink',{edges:false});lsign(g,l,0,.2+FH*.74+sw/8+.1,D/2+.21,sw);
  if(!city)crowd(b,l,4,W*.6,D/2+.5);
  return [{p:[0,h+1,0],t:'Store',d:`A ${fl}-storey shop in this model.`},{p:[0,FH*.74+sw/4+.6,D/2+.3],t:'Signboard',d:'The name board over the shopfront.'}]},
 college(b,g,W,D,FH,l,city){return GEN.school(b,g,W,D,FH,Object.assign(l,{fl:l.fl||3,col:l.col||'cream'}),city)},
 hotel(b,g,W,D,FH,l,city){const fl=l.fl||4,h=fl*FH;PADF(b,W,D);b.box(0,.2,0,W,h,D,'cream');b.box(0,.2+h,0,W+.2,.25,D+.2,'stone',{soft:true});winRows(b,W,D,fl,FH,.2,true);
  for(let f=1;f<fl;f++)b.box(0,.2+f*FH,D/2+.45,W*.8,.12,.9,'wall');
  const sw=Math.min(W*.8,FH*3);b.box(0,.45+h,0,sw,.12,.12,'ink');lsign(g,l,0,.57+h+sw/8,0,sw);b.box(0,FH*.7,D/2+1,W*.35,.15,2,'terra');
  return [{p:[0,h+sw/4+1,0],t:'Rooftop sign',d:'The hotel’s name stands on the roof.'},{p:[0,FH*1.5,D/2+.6],t:'Balconies',d:`${fl} floors in this model, on a mapped footprint of about ${l.areaS} m².`}]}
};
const dirN=['north','north-east','east','south-east','south','south-west','west','north-west'];
const fmtM=m=>m<1000?`${Math.round(m/10)*10} m`:`${(m/1000).toFixed(1)} km`;
function whereOf(p){const dx=p[0]-8.9,dz=p[1]+10.5,m=Math.hypot(dx,dz)*M;if(m<130)return 'right by the bus station';const a=(Math.atan2(dx,-dz)*180/PI+360)%360;return `about ${fmtM(m)} ${dirN[Math.round(a/45)%8]} of the bus station`}
function genText(l,w){const real=l.fp.real;
 const board=l.approx?['On the board','CMR is not in the map data. It is placed from local knowledge on the main road beside the bus station, on a mapped building of about the right size; the exact building may differ.']:l.type==='police'?['On the board','The compound outline comes from OpenStreetMap; the station building, gate and trees inside it are drawn.']:real?['On the board',`The building is drawn on its footprint from OpenStreetMap, about ${l.areaS} m². Its height, colours and details are drawn.`]:['On the board','This place comes from a map listing without a building outline, so its size and shape here are assumed.'];
 const T={
  cinema:{tag:'Shows from noon to night',feats:['Screen hall','Marquee','Ticket counter'],desc:`A cinema ${w}.`,intro:`${l.name} is one of Narsipatnam’s cinemas, ${w}.`,about:[['At the movies','New Telugu releases draw the biggest crowds; the first shows of a big star’s film can fill the street outside.']]},
  mall:{tag:'Clothes and more under one roof',feats:['Shop floors','Signboard','Entrance'],desc:`A shopping mall ${w}.`,intro:`${l.name} is a shopping mall ${w}, among the shops, banks and jewellers around the main road.`,about:[['Busy seasons','Clothes shopping peaks before Sankranti, Dasara and the wedding season, when families come in from the villages around the town.']]},
  hospital:{tag:'Doctors close to the bazaar',feats:['Wards','Out-patients','Entrance'],desc:`A private hospital ${w}.`,intro:`${l.name} is a private hospital ${w}.`,about:[['Who comes here','Private hospitals in the town serve Narsipatnam and the villages around it, including families from the hill villages up the ghat road.']]},
  clinic:{tag:'Care close to home',feats:['Consulting rooms','Entrance'],desc:`${l.sub} ${w}.`,intro:`${l.name} is a ${l.sub.toLowerCase()} ${w}.`,about:[]},
  police:{tag:'Law and order for the town',feats:['Station building','Compound','Gate'],desc:`The town police station, in a large walled compound ${w}.`,intro:`The Town Police Station stands in a walled compound ${w}, a short walk from the Government Hospital and Ruttala Lachapatrudu Park.`,about:[]},
  post:{tag:'Letters, parcels and savings',feats:['Counters','Post box'],desc:`Narsipatnam’s head post office, ${w}.`,intro:`Narsipatnam’s head post office stands ${w}. Letters, parcels, Speed Post and post office savings are handled here.`,about:[]},
  bank:{tag:'Bank, hotel and banquet hall under one roof',feats:['Five storeys','ATM'],desc:`A State Bank of India branch on the main road, opposite Vivekananda Degree College, ${w}.`,intro:`A branch of State Bank of India on the main road, ${w}, directly across from Vivekananda Degree College. It shares a five-storey building with Sri Vishnu Tejam Elite, a hotel and banquet venue. The branch used to be among the cluster of banks around the bus station.`,about:[]},
  school:{tag:'Classes and a busy playground',feats:['Classroom block','Playground'],desc:`${l.sub} ${w}.`,intro:`${l.name} is ${/^[AEIOU]/i.test(l.sub)?'an':'a'} ${/^English/.test(l.sub)?l.sub:l.sub.charAt(0).toLowerCase()+l.sub.slice(1)} ${w}.`,about:[['School day','Mornings start with assembly; the gates fill with school buses, autos and bicycles at opening and closing time.']]},
  college:{tag:'Studies close to home',feats:['College block','Grounds'],desc:`${l.sub} ${w}.`,intro:`${l.name} is ${/^[AEIOU]/i.test(l.sub)?'an':'a'} ${/^English/.test(l.sub)?l.sub:l.sub.charAt(0).toLowerCase()+l.sub.slice(1)} ${w}.`,about:[['Who studies here','Students come from the town and the villages around it, including the hill villages up the ghat road.']]},
  temple:{tag:'Bells at dawn and dusk',feats:['Tower','Hall','Flagstaff'],desc:`A temple ${w}.`,intro:`${l.name} stands ${w}.`,about:[['Visiting','Mornings and evenings are the busiest times, with special pujas and crowds on festival days.']]},
  junction:{tag:'One of the town’s main crossings',feats:['Traffic island','Signboard','Four ways'],desc:`The junction where the Lambasingi road meets the main road, ${w}.`,intro:`${l.name} is the crossing where the Narsipatnam – Lambasingi road meets the main road, ${w}. Banks, finance offices and clinics line the corners.`,about:[['Getting around','Autos, jeeps and buses heading for the ghat road to Lambasingi and Chintapalli turn off the main road here.']]},
  park:{tag:'Green space in the north of town',feats:['Paths','Shade trees','Benches'],desc:`A public park ${w}.`,intro:`${l.name} is a public park ${w}, near the Government Hospital and the police station.`,about:[]},
  fuel:{tag:'Petrol and diesel',feats:['Pumps','Canopy','Price board'],desc:`${/^[AEIOU]/.test(l.brand||'H')?'An':'A'} ${l.brand||'Hindustan Petroleum'} petrol bunk ${w}.`,intro:`${/^[AEIOU]/.test(l.brand||'H')?'An':'A'} ${l.brand||'Hindustan Petroleum'} petrol bunk ${w}, selling petrol and diesel to the autos, two-wheelers, cars and jeeps on the road outside.`,about:[['Busy times','Queues build up in the morning and evening, and before long trips up the ghat road.']]},
  food:{tag:'Fried chicken on the main road',feats:['Counter','Signboard'],desc:`A KFC outlet ${w}.`,intro:`A KFC outlet ${w}, on the same stretch as More Supermarket and Trends.`,about:[]},
  store:{tag:l.tag||'Everyday shopping',feats:['Shopfront','Signboard'],desc:`${l.sub} ${w}.`,intro:`${l.name} is a ${l.sub.toLowerCase()} ${w}.`,about:[]},
  hotel:{tag:'A bed near the buses',feats:['Rooms','Balconies','Rooftop sign'],desc:`A hotel ${w}.`,intro:`${l.name} is a hotel ${w}, a short walk from the buses.`,about:[]}
 }[l.type];if(l.txt)Object.assign(T,l.txt(w));
 return {tagline:T.tag,feats:T.feats,desc:T.desc,intro:T.intro,about:[...T.about,...(l.extra||[]),l.board||board],posNote:l.pn||(l.approx?'Approximate position, from local knowledge: on the main road beside the RTC bus station.':real?'Position and footprint come from OpenStreetMap.':'Position comes from a map listing; the building outline is not in the data.')}}
const NB3=[['Neighbours','KFC and Trends stand within about 30 m of each other on the main road.']];
const GL=[
 ['pvr','PVR Sri Kanya','PVR New Sri Kanya Cinema Complex','శ్రీ కన్య','cinema','cinema',[16.6,-10.4],{sn:'PVR · SRI KANYA',sg:['#292929','#F4E3A2'],pri:2}],
 ['bangaraju','Bangaraju Theatre','Cinema hall','బంగార్రాజు థియేటర్','cinema','cinema',[-2.8,-10.4],{st:'బంగార్రాజు',sn:'BANGARAJU THEATRE',sg:['#F2E3B5','#7a2e1b'],pri:2,extra:[['Next door','Raju Theatre stands right beside it on the same street.']]}],
 ['raju','Raju Theatre','Raju Movie Max','రాజు థియేటర్','cinema','cinema',[-3.1,-8.7],{sn:'RAJU MOVIE MAX',sg:['#C9584A','#FFFDF7'],pri:2,extra:[['Next door','Bangaraju Theatre stands right beside it.']]}],
 ['satya','Sri Satya Shopping Mall','Shopping mall','','shops','mall',[23.28,-12.27],{sn:'SRI SATYA SHOPPING MALL',sg:['#E8914A','#FFFDF7'],pri:2,fix:[1.4,1.1,.402],rmx:[7807,7810],extra:[['Where','On the main road, right opposite More Supermarket, the second building after Sri Krishna Palace. CMR Shopping Mall is diagonally across.']]}],
 ['southcentral','South Central Shopping Mall','Shopping mall','','shops','mall',[-2.1,-21.3],{sn:'SOUTH CENTRAL',sg:['#2b4fa0','#FFFDF7'],pri:2,extra:[['Neighbours','Wrogn, S.R. Peta cloth shops and HDFC Bank are on the same stretch of the main road.']]}],
 ['cmr','CMR Shopping Mall','Shopping mall','','shops','mall',[23.61,-8.54],{sn:'CMR SHOPPING MALL',sg:['#B5292E','#FFFFFF'],pri:2,fl:4,fix:[1.6,1.1,.211],rmx:[7803,7811,7833],extra:[['Where','On the main road, three buildings after Sri Krishna Palace and right after More Supermarket, in the same row. CMR Jewellery is directly opposite.']]}],
 ['cmrj','CMR Jewellery','Jewellery showroom','','shops','store',[24.33,-11.92],{sn:'CMR JEWELLERY',sg:['#B5292E','#F4E3A2'],pri:1,fix:[1.2,.8,.211],rmx:[7837],col:'pink',tag:'Gold, silver and diamond jewellery',extra:[['Where','On the main road, directly opposite CMR Shopping Mall and next to Sri Satya Shopping Mall.']]}],
 ['vaibhav','Shree Vaibhav Shopping Mall','Shopping mall','','shops','mall',[20.76,-9.54],{sn:'SHREE VAIBHAV',sg:['#7a2e1b','#F4E3A2'],pri:2,fix:[1.2,.9,.402],rmx:[7802],extra:[['Where','The first building after Sri Krishna Palace on the main road. More Supermarket is next door.']]}],
 ['kfc','KFC','Fast food','','shops','food',[28.4,-8.8],{sn:'KFC',sg:['#C8402F','#FFFFFF'],pri:2,def:[.7,.6],extra:NB3}],
 ['more','More Supermarket','Supermarket','','shops','store',[21.93,-9.09],{sn:'MORE SUPERMARKET',sg:['#E8914A','#FFFDF7'],pri:2,fix:[1,.8,.402],rmx:[7803,7811],col:'wall',tag:'Groceries and household goods',extra:[['Where','Two buildings after Sri Krishna Palace on the main road, between Shree Vaibhav and CMR Shopping Mall. Sri Satya Shopping Mall is right opposite.']]}],
 ['trends','Trends','Clothing store','','shops','store',[27.9,-9.4],{sn:'TRENDS',sg:['#292929','#FFFDF7'],pri:1,def:[.7,.6],col:'pink',tag:'Clothes for the family',extra:NB3}],
 ['krishna','Sri Krishna Palace','Hotel','','shops','hotel',[18.8,-9.6],{sn:'SRI KRISHNA PALACE',sg:['#FFFDF7','#7a2e1b'],pri:1}],
 ['rajasekhar','Dr. Rajasekhar Reddy Hospital','Private hospital','','health','hospital',[0.2,-6.4],{sn:'DR. RAJASEKHAR REDDY HOSPITAL',sg:['#FFFDF7','#1f5130'],pri:2,fl:3}],
 ['lifeline','Lifeline Hospital','Private hospital','','health','hospital',[-8.3,-24.3],{sn:'LIFELINE HOSPITAL',sg:['#FFFDF7','#a2302a'],pri:2,def:[.9,.7],fl:3}],
 ['lalitha','Sri Lalitha Nursing Home','Private nursing home','','health','clinic',[16.3,-13.3],{sn:'SRI LALITHA NURSING HOME',sg:['#FFFDF7','#1f5130'],pri:1,def:[.7,.6],extra:[['Two more listings','The map also lists a Sri Lalitha (or Lalita) Nursing Home in two other places; this is the one by the bus station.']]}],
 ['vinayaka','Sri Vinayaka Children’s Hospital','Children’s hospital','','health','clinic',[-14.4,-44.1],{sn:'SRI VINAYAKA CHILDREN’S HOSPITAL',sg:['#FFFDF7','#2b4fa0'],pri:1,col:'sky'}],
 ['kiran','Kiran Eye Clinic','Eye clinic','','health','clinic',[25.7,-10.7],{sn:'KIRAN EYE CLINIC',sg:['#FFFDF7','#2b4fa0'],pri:1}],
 ['police','Town Police Station','Narsipatnam Town Police','టౌన్ పోలీస్ స్టేషన్','public','police',[-18.3,-59.9],{st:'పోలీస్ స్టేషన్',sn:'TOWN POLICE STATION',sg:['#3F5E8C','#FFFDF7'],pri:2,areaM:17425}],
 ['post','Head Post Office','Narsipatnam head post office','తపాలా కార్యాలయం','public','post',[10.2,5.5],{st:'తపాలా కార్యాలయం',sn:'HEAD POST OFFICE',sg:['#C9584A','#FFFDF7'],pri:2}],
 ['sbi','State Bank of India','Branch in the Sri Vishnu Tejam Elite building','స్టేట్ బ్యాంక్ ఆఫ్ ఇండియా','public','bank',[52.83,0.52],{sn:'STATE BANK OF INDIA',sg:['#2b4fa0','#FFFDF7'],sn2:'SRI VISHNU TEJAM ELITE',sg2:['#7a2e1b','#F4E3A2'],fl:5,pri:2,fix:[1.4,1.1,0.608],alias:'Sri Vishnu Tejam Elite hotel banquet hall function hall',extra:[['In the same building','Sri Vishnu Tejam Elite, a hotel and banquet venue, shares this five-storey building with the bank.'],['Where','On the main road, directly across from Vivekananda Degree College.']],pn:'Position from local knowledge: on the main road opposite Vivekananda Degree College. The exact footprint may differ.'}],
 ['vishnutejam','Sri Vishnu Tejam Elite','Hotel and banquet venue','','shops','bank',[52.83,0.52],{shared:'sbi',pinAt:[53.08,0.69],sn:'STATE BANK OF INDIA',sg:['#2b4fa0','#FFFDF7'],sn2:'SRI VISHNU TEJAM ELITE',sg2:['#7a2e1b','#F4E3A2'],fl:5,pri:2,fix:[1.4,1.1,0.608],alias:'hotel banquet hall function hall marriage wedding lodge rooms SBI',txt:w=>({tag:'Rooms and celebrations on the main road',feats:['Five storeys','Signboard'],desc:`A hotel and banquet venue on the main road, opposite Vivekananda Degree College, ${w}.`,intro:`Sri Vishnu Tejam Elite is a hotel and banquet venue on the main road, ${w}, directly across from Vivekananda Degree College. It takes the upper floors of a five-storey building, with the State Bank of India branch below.`,about:[['Functions','The banquet hall is used for weddings, receptions and family functions.']]}),extra:[['In the same building','The State Bank of India branch is on the lower floors of this building.'],['Where','On the main road, directly across from Vivekananda Degree College.']],pn:'Position from local knowledge: on the main road opposite Vivekananda Degree College. The exact footprint may differ.'}],
 ['srisai','Sri Sai Degree College','Degree college','','education','college',[10.1,-15.3],{sn:'SRI SAI DEGREE COLLEGE',sg:['#2b4fa0','#FFFDF7'],pri:2}],
 ['mlas','M.L.A.S. Degree College','Degree college','','education','college',[4.1,-16.3],{sn:'M.L.A.S. DEGREE COLLEGE',sg:['#7a2e1b','#FFFDF7'],pri:2}],
 ['vivek','Vivekananda Degree College','Degree college','','education','college',[50.9,3.3],{sn:'VIVEKANANDA DEGREE COLLEGE',sg:['#E8914A','#FFFDF7'],pri:2,def:[1.2,.9],extra:[['Across the main road','The State Bank of India branch and Sri Vishnu Tejam Elite are in the five-storey building right opposite.']]}],
 ['aditya','Aditya Junior College','Junior college','','education','college',[5.0,-1.5],{sn:'ADITYA JUNIOR COLLEGE',sg:['#2b4fa0','#FFFDF7'],pri:1}],
 ['karunya','Karunya School and Junior College','School and junior college','','education','college',[25.7,-61.2],{sn:'KARUNYA SCHOOL & JUNIOR COLLEGE',sg:['#1f5130','#FFFDF7'],pri:1,def:[1.6,1.1]}],
 ['nursing','School of Nursing','Nursing school','','education','college',[-19.8,-74.0],{sn:'SCHOOL OF NURSING',sg:['#FFFDF7','#1f5130'],pri:1,extra:[['Next door','It is in the north of town, near the Government Hospital.']]}],
 ['zphs','Z.P. High School','Government high school (Zilla Parishad)','జడ్.పి. ఉన్నత పాఠశాల','education','school',[-30.9,-42.9],{st:'జిల్లా పరిషత్ ఉన్నత పాఠశాల',sn:'Z.P. HIGH SCHOOL',sg:['#FFFDF7','#7a2e1b'],pri:2,fl:1}],
 ['chaitanya','Sri Chaitanya School','School','','education','school',[20.7,-8.8],{sn:'SRI CHAITANYA SCHOOL',sg:['#2b4fa0','#FFFDF7'],pri:1}],
 ['narayana','Narayana E-Techno School','School','','education','school',[13.1,-20.4],{sn:'NARAYANA E-TECHNO SCHOOL',sg:['#C9584A','#FFFDF7'],pri:1}],
 ['ravindra','Ravindra Bharathi School','School','','education','school',[7.6,-16.7],{sn:'RAVINDRA BHARATHI SCHOOL',sg:['#E8914A','#FFFDF7'],pri:1}],
 ['amaravati','Amaravati English Medium High School','English-medium high school','','education','school',[1.7,-21.5],{sn:'AMARAVATI E.M. HIGH SCHOOL',sg:['#FFFDF7','#2b4fa0'],pri:1}],
 ['vidyanjali','Sri Vidyanjali School','School','','education','school',[0.3,-19.8],{sn:'SRI VIDYANJALI SCHOOL',sg:['#FFFDF7','#7a2e1b'],pri:1}],
 ['krishnaveni','Krishnaveni English Medium School','English-medium school','','education','school',[11.2,16.1],{sn:'KRISHNAVENI E.M. SCHOOL',sg:['#2b4fa0','#FFFDF7'],pri:1}],
 ['prathibha','Prathibha School','School','','education','school',[7.0,-4.2],{sn:'PRATHIBHA SCHOOL',sg:['#E8914A','#FFFDF7'],pri:1}],
 ['kanyaka','Kanyaka Parameswari Temple','Temple of the goddess Kanyaka Parameswari','కన్యకా పరమేశ్వరి ఆలయం','cultural','temple',[-9.4,-39.3],{sn:'KANYAKA PARAMESWARI TEMPLE',sg:['#E8914A','#FFFDF7'],pri:2,extra:[['The goddess','Kanyaka Parameswari, also called Vasavi, is the patron goddess of the Arya Vysya community; her temples are found in most Andhra towns.']]}],
 ['durga','Sri Kanakadurga Temple','Temple at the main junction','శ్రీ కనకదుర్గ ఆలయం','cultural','temple',[15.5,-12.8],{sn:'SRI KANAKADURGA TEMPLE',sg:['#E8914A','#FFFDF7'],pri:2,extra:[['Where','At one of the town’s main junctions, where the Saradanagar road leaves the main road beside the RTC complex.'],['The junction','The main road here is four lanes with a centre divider. Buses turning in and out of the RTC complex, autos and two-wheelers all meet at this corner.']]}],
 ['venkat','Sri Venkateswara Swamy Temple','Temple','శ్రీ వేంకటేశ్వర స్వామి ఆలయం','cultural','temple',[-17.2,-34.8],{sn:'SRI VENKATESWARA SWAMY TEMPLE',sg:['#E8914A','#FFFDF7'],pri:1,def:[.9,.8]}],
 ['abids','Abids Centre','Main junction','అబిడ్స్ సెంటర్','public','junction',[-18.4,-28.5],{sn:'ABIDS CENTRE',sg:['#2b4fa0','#FFFDF7'],pri:2,fix:[1.2,1.2,0],board:['On the board','The junction comes from the road network in the map data; the traffic island, pillar and signboard are drawn.'],pn:'Position: where the Narsipatnam – Lambasingi road meets the main road in the map data.'}],
 ['park','Ruttala Lachapatrudu Park','Public park','','nature','park',[-12.2,-63.8],{sn:'RUTTALA LACHAPATRUDU PARK',sg:['#8EAD83','#13301a'],pri:1,def:[1.8,1.3]}],
 ['hp','HP Petrol Bunk · Main Road','Hindustan Petroleum fuel station','పెట్రోల్ బంక్','transport','fuel',[17.06,-15.09],{sn:'HP · PETROL',sg:['#2b4fa0','#FFFDF7'],brand:'Hindustan Petroleum',pri:1,fix:[1.0,0.8,-2.601],rmx:[7669, 7670],extra:[['Where','At the RTC junction on the main road, a few steps from Sri Kanakadurga Temple and the bus station.']]}],
 ['reliance','Reliance Petrol Bunk · Main Road','Reliance fuel station','పెట్రోల్ బంక్','transport','fuel',[41.03,-2.73],{sn:'RELIANCE · PETROL',sg:['#1f7a3a','#FFFDF7'],brand:'Reliance',pri:1,fix:[1.0,0.8,-2.689],rmx:[9939, 9940, 9942]}],
 ['hplam','HP Petrol Bunk · Lambasingi Road','Hindustan Petroleum fuel station','పెట్రోల్ బంక్','transport','fuel',[-16.25,-33.72],{sn:'HP · PETROL',sg:['#2b4fa0','#FFFDF7'],brand:'Hindustan Petroleum',pri:1,fix:[1.0,0.8,1.726],rmx:[2837, 2839]}],
 ['iocnorth','Indian Oil Petrol Bunk · North','Indian Oil fuel station','పెట్రోల్ బంక్','transport','fuel',[-2.46,-34.66],{sn:'INDIANOIL · PETROL',sg:['#E8742A','#1f3a7a'],brand:'Indian Oil',pri:1,fix:[1.0,0.8,-0.121],rmx:[1821]}],
 ['hpnw','HP Petrol Bunk · North-west','Hindustan Petroleum fuel station','పెట్రోల్ బంక్','transport','fuel',[-88.20,-77.80],{sn:'HP · PETROL',sg:['#2b4fa0','#FFFDF7'],brand:'Hindustan Petroleum',pri:1,fix:[1.0,0.8,-2.409],rmx:[3824]}],
 ['hpsw','HP Petrol Bunk · South-west','Hindustan Petroleum fuel station','పెట్రోల్ బంక్','transport','fuel',[-25.40,37.00],{sn:'HP · PETROL',sg:['#2b4fa0','#FFFDF7'],brand:'Hindustan Petroleum',pri:1,fix:[1.0,0.8,-0.519],rmx:[6740, 6741, 6742]}],
 ['hprev','HP Petrol Bunk · Revupolavaram Road','Hindustan Petroleum fuel station','పెట్రోల్ బంక్','transport','fuel',[94.34,64.64],{sn:'HP · PETROL',sg:['#2b4fa0','#FFFDF7'],brand:'Hindustan Petroleum',pri:1,fix:[1.0,0.8,-1.940],rmx:[]}],
 ['iocrev','Indian Oil Petrol Bunk · Revupolavaram Road','Indian Oil fuel station','పెట్రోల్ బంక్','transport','fuel',[71.23,12.88],{sn:'INDIANOIL · PETROL',sg:['#E8742A','#1f3a7a'],brand:'Indian Oil',pri:1,fix:[1.0,0.8,-2.185],rmx:[9447, 9454]}],
 ['ioctuni','Indian Oil Petrol Bunk · Tuni Road','Indian Oil fuel station','పెట్రోల్ బంక్','transport','fuel',[-50.80,81.59],{sn:'INDIANOIL · PETROL',sg:['#E8742A','#1f3a7a'],brand:'Indian Oil',pri:1,fix:[1.0,0.8,1.621],rmx:[6098, 6135]}],
];
for(const [id,name,sub,te,cat,type,pos,x] of GL){const f=x.fix?{x:pos[0],z:pos[1],w:x.fix[0],d:x.fix[1],a:x.fix[2],idx:-1,real:false}:footprint(pos[0],pos[1],x.def||[.8,.6]);const md=Math.min(8,Math.max(2.2,Math.max(f.w,f.d)*20/22));
 const rm=[...(x.rmx||[])];if(f.idx>=0&&!x.shared)rm.push(f.idx);const c=Math.cos(f.a),s=Math.sin(f.a);if(!x.shared)DATA.buildings.forEach((b,i)=>{const dx=b[0]-f.x,dz=b[1]-f.z,u=dx*c+dz*s,v=-dx*s+dz*c;if(Math.abs(u)<f.w/2+.15&&Math.abs(v)<f.d/2+.15&&i!==f.idx)rm.push(i)});
 const area=Math.round((x.areaM||f.w*f.d*400)/10)*10;
 const l={id,name,sub,te,cat,type,...x,fp:f,rm,pos:x.pinAt||[f.x,f.z],md,W:f.w*20/md,D:f.d*20/md,FH:7.5/md,area,areaS:area.toLocaleString('en-IN'),h:1.5,r:22+md*2,gen:true};
 Object.assign(l,genText(l,whereOf(l.pos)));LANDMARKS.push(l)}


const CORDER=Object.keys(CATS);LANDMARKS.sort((a,b)=>CORDER.indexOf(a.cat)-CORDER.indexOf(b.cat));const N=LANDMARKS.length;
LANDMARKS.forEach((l,i)=>{l.i=i;l.pri=l.pri||3;l.lm=lineMat.clone();l.center=new THREE.Vector3(l.pos[0],l.h*.3,l.pos[1])});
const LM=Object.fromEntries(LANDMARKS.map(l=>[l.id,l]));

/* ---------- the town, from the map data ---------- */
const town=new THREE.Group();scene.add(town);
const [BX0,BZ0,BX1,BZ1]=DATA.bounds;
{const b=new Builder();b.box((BX0+BX1)/2,-5,(BZ0+BZ1)/2,BX1-BX0+6,5,BZ1-BZ0+6,'plate');b.box((BX0+BX1)/2,-.02,(BZ0+BZ1)/2,BX1-BX0,.04,BZ1-BZ0,'field',{soft:true});b.build(town)}
/* occupancy grid (2-unit cells) */
const GS=2,GW=Math.ceil((BX1-BX0)/GS),GH=Math.ceil((BZ1-BZ0)/GS),occ=new Uint8Array(GW*GH);
const cell=(x,z)=>{const i=Math.floor((x-BX0)/GS),j=Math.floor((z-BZ0)/GS);return i<0||j<0||i>=GW||j>=GH?-1:j*GW+i};
const mark=(x,z,r=0,v=1)=>{for(let dx=-r;dx<=r;dx+=GS)for(let dz=-r;dz<=r;dz+=GS){const c=cell(x+dx,z+dz);if(c>=0&&occ[c]<v)occ[c]=v}};
/* water */
const pickMeshes=[];
for(const w of DATA.water){
 if(w.k==='pond'){const P=V(w.p);const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p.x,-p.z)));
  const m=new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-PI/2).translate(0,.05,0),MAT.water);m.receiveShadow=true;town.add(m);town.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,1),softMat));
  let cx=0,cz=0;P.forEach(p=>{cx+=p.x;cz+=p.z});cx/=P.length;cz/=P.length;
  m.userData=Math.hypot(cx-LM.tank.pos[0],cz-LM.tank.pos[1])<8?{lm:'tank'}:{road:'Tank (cheruvu)'};pickMeshes.push(m);
  for(let x=BX0;x<BX1;x+=GS)for(let z=BZ0;z<BZ1;z+=GS){let ins=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a.z>z)!==(b.z>z)&&x<(b.x-a.x)*(z-a.z)/(b.z-a.z)+a.x)ins=!ins}if(ins)mark(x,z,0,3)}}
 else{const pts=new THREE.CatmullRomCurve3(V(w.p)).getSpacedPoints(Math.ceil(w.p.length*2));const wd=w.k==='river'?3:1;
  const bank=new THREE.Mesh(ribbon(pts,wd+2,.02),MAT.sand);bank.receiveShadow=true;town.add(bank);
  const m=new THREE.Mesh(ribbon(pts,wd,.05),MAT.water);m.receiveShadow=true;m.userData=w.n==='Varaha'?{lm:'varaha'}:{road:w.n||'Canal'};town.add(m);pickMeshes.push(m);
  pts.forEach(p=>mark(p.x,p.z,wd/2+1,3))}}
/* land-use plots */
for(const l of DATA.landuse){const s=new THREE.Shape(V(l.p).map(p=>new THREE.Vector2(p.x,-p.z)));const m=new THREE.Mesh(new THREE.ShapeGeometry(s).rotateX(-PI/2).translate(0,.03,0),MAT[l.k==='pitch'?'grass':l.k==='industrial'?'stone':'lot']);m.receiveShadow=true;m.userData={road:l.n||l.k};town.add(m);pickMeshes.push(m);town.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,1),softMat))}
/* roads */
const RW={primary:1.6,secondary:1.3,tertiary:1.05,residential:.6,unclassified:.6,unknown:.5,service:.45,track:.45};
const MAJOR=new Set(['primary','secondary','tertiary']);
const MAINR='Narsipatnam - Tallapalem Road',rwOf=r=>r.n===MAINR?1.9:(RW[r.c]||.5);
{const groups={};
 const SW=[];for(const r of DATA.roads){const pts=V(r.p);const w=rwOf(r);const key=r.n||r.c;(groups[key]||(groups[key]={n:r.n,c:r.c,g:[]})).g.push(ribbon(pts,w,MAJOR.has(r.c)?.07:.05));if(MAJOR.has(r.c))SW.push(ribbon(pts,w+.7,.04));
  for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=a.distanceTo(b)||1;for(let t=0;t<=L;t+=1)mark(a.x+(b.x-a.x)*t/L,a.z+(b.z-a.z)*t/L,w>1?1:0,2)}}
 {const m=new THREE.Mesh(mergeGeometries(SW),MAT.sidewalk);m.receiveShadow=true;town.add(m);town.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,1),faintMat))}
 for(const k in groups){const G=groups[k];const geo=mergeGeometries(G.g);const m=new THREE.Mesh(geo,MAT[MAJOR.has(G.c)?'road':'roadL']);m.receiveShadow=true;m.userData={road:G.n||({residential:'Residential street',unknown:'Street',unclassified:'Lane',service:'Service lane',track:'Track'}[G.c]||'Road')};town.add(m);if(G.n)pickMeshes.push(m);
  town.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,1),MAJOR.has(G.c)?softMat:faintMat))}}
/* main road: four lanes, raised median with a planted strip, dashed lane lines */
{const KB=[],GR=[],DS=[];const bx=(arr,x,y,z,w,h,l,a)=>{const g=new THREE.BoxGeometry(w,h,l);g.rotateY(a);g.translate(x,y+h/2,z);arr.push(g)};
 for(const r of DATA.roads){if(r.n!==MAINR)continue;const P=V(r.p);
  for(let i=0;i<P.length-1;i++){const A=P[i],B=P[i+1],dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz);if(L<.05)continue;const a=Math.atan2(dx,dz),ux=dx/L,uz=dz/L,nx=uz,nz=-ux;
   bx(KB,(A.x+B.x)/2,.07,(A.z+B.z)/2,.16,.09,L+.02,a);bx(GR,(A.x+B.x)/2,.16,(A.z+B.z)/2,.09,.02,L,a);
   for(let t=.25;t<L-.2;t+=.7)for(const o of[-.47,.47]){const cx=A.x+ux*(t+.15)+nx*o,cz=A.z+uz*(t+.15)+nz*o;bx(DS,cx,.07,cz,.045,.012,.3,a)}}}
 const add=(arr,m)=>{if(!arr.length)return;const me=new THREE.Mesh(mergeGeometries(arr),MAT[m]);me.receiveShadow=true;me.userData={road:'Main road (Narsipatnam – Tallapalem Road)'};town.add(me);return me};
 const k=add(KB,'stoneD');if(k)town.add(new THREE.LineSegments(new THREE.EdgesGeometry(k.geometry,30),faintMat));add(GR,'grass');add(DS,'dash')}
/* buildings: instanced boxes from the real footprints */
const PAST=['#FFFDF7','#FFFDF7','#FFFDF7','#F2E3B5','#F2E3B5','#E3A58C','#A9C8DA','#BFD8C2','#C9BEDB','#E7C96D','#F6D7C3','#FFFDF7'];
const SPECIAL={1:'#F2E3B5',2:'#FFFDF7',3:'#E7C96D',4:'#BFD8C2',5:'#A9C8DA'};
const hash=i=>{let h=Math.imul(i,2654435761)>>>0;h^=h>>>15;h=Math.imul(h,2246822519)>>>0;h^=h>>>13;return (h>>>0)/4294967296};
const clearOf=(x,z)=>LANDMARKS.some(l=>l.clear&&Math.hypot(x-l.pos[0],z-l.pos[1])<l.clear);
const RMSET=new Set();for(const l of LANDMARKS)if(l.gen){l.rm.forEach(i=>RMSET.add(i));mark(l.fp.x,l.fp.z,Math.max(l.fp.w,l.fp.d)/2,1)}
const FLS=DATA.buildings.map((b,i)=>{const [x,z,w,d,a,fl0]=b,h0=hash(i),area=w*d;let fl=fl0||(area<.25?1:h0<.42?1:h0<.8?2:3);if(!fl0&&Math.hypot(x,z+15)<35&&h0>.6)fl++;return fl});
const bcol=i=>SPECIAL[DATA.buildings[i][6]]||PAST[Math.floor(hash(i+77)*PAST.length)];
const BLD=[];DATA.buildings.forEach((b,i)=>{if(!RMSET.has(i)&&!clearOf(b[0],b[1]))BLD.push(i)});
const FLOOR=.42;
{const n=BLD.length,im=new THREE.InstancedMesh(GEO.box,patchMat(new THREE.MeshToonMaterial({color:'#ffffff',gradientMap:ramp}),[FLOOR,.26]),n);im.castShadow=im.receiveShadow=true;
 const tanks=[],ep=[],col=new THREE.Color();
 BLD.forEach((bi,i)=>{const b=DATA.buildings[bi];const [x,z,w,d,a]=b;const area=w*d,fl=FLS[bi];const h=fl*FLOOR+.1;
  _o.position.set(x,0,z);_o.rotation.set(0,-a,0);_o.scale.set(w,h,d);_o.updateMatrix();im.setMatrixAt(i,_o.matrix);
  im.setColorAt(i,col.set(bcol(bi)));
  if(fl>=2&&hash(bi+5)<.5&&area>.3)tanks.push([x+(hash(bi+3)-.5)*w*.4,z+(hash(bi+4)-.5)*d*.4,h]);
  const c=Math.cos(-a),s=Math.sin(-a),cr=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>[x+u*c+v*s,z-u*s+v*c]);
  for(let k=0;k<4;k++){const p=cr[k],q=cr[(k+1)%4];ep.push(p[0],h,p[1],q[0],h,q[1],p[0],0,p[1],q[0],0,q[1],p[0],0,p[1],p[0],h,p[1])}
  mark(x,z,Math.max(w,d)/2,1)});
 town.add(im);
 const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.Float32BufferAttribute(ep,3));town.add(new THREE.LineSegments(eg,softMat));
 const tm=new THREE.InstancedMesh(cyl(8),MAT.tank,tanks.length);tanks.forEach(([x,z,h],i)=>{_o.position.set(x,h,z);_o.rotation.set(0,0,0);_o.scale.set(.17,.15,.17);_o.updateMatrix();tm.setMatrixAt(i,_o.matrix)});town.add(tm)}
/* fields, palms and trees in the open land */
{const pi=[],cols=['fieldA','fieldB','fieldC','paddy','cane'].map(k=>new THREE.Color(PAL[k]));const sc=new Builder();
 const near=(i,j,r)=>{for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const ii=i+a,jj=j+b;if(ii>=0&&jj>=0&&ii<GW&&jj<GH&&occ[jj*GW+ii])return true}return false};
 for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){if(occ[j*GW+i])continue;const x=BX0+i*GS+GS/2,z=BZ0+j*GS+GS/2,h=hash(i*733+j*97);
  if(!near(i,j,2)){if(h<.62)pi.push([x,z,Math.floor(hash(i*13+j*7)*5)]);else if(h>.975)palm(sc,x+R(-.6,.6),z+R(-.6,.6),0,R(.24,.32))}
  else if(!near(i,j,0)&&h>.93)tree(sc,x,z,0,R(.22,.3))}
 const pm=new THREE.InstancedMesh(GEO.box,new THREE.MeshToonMaterial({color:'#ffffff',gradientMap:ramp}),pi.length);pm.receiveShadow=true;
 pi.forEach(([x,z,c],k)=>{_o.position.set(x,0,z);_o.rotation.set(0,0,0);_o.scale.set(GS-.25,.06+(c===4?.5:0),GS-.25);_o.updateMatrix();pm.setMatrixAt(k,_o.matrix);pm.setColorAt(k,cols[c])});town.add(pm);
 for(const [x,z] of [[-58,66],[-62,48],[-50,70],[-67,30],[-78,20]])palm(sc,x,z,0,.3);
 sc.build(town)}
/* landmark models in the town */
for(const l of LANDMARKS){if(l.gen&&l.shared)continue;if(l.gen){const f=l.fp,g=new THREE.Group();g.position.set(f.x,0,f.z);g.rotation.y=-f.a;g.scale.setScalar(l.md/20);town.add(g);const b=new Builder();GEN[l.type](b,g,l.W,l.D,l.FH,l,true);b.build(g,l.lm,{lm:l.id});g.traverse(o=>{if(o.isMesh)o.userData={lm:l.id}});g.updateMatrixWorld(true);l.h=new THREE.Box3().setFromObject(g).max.y;l.center.set(f.x,l.h*.3,f.z);continue}
 const g=new THREE.Group();g.position.set(l.pos[0],0,l.pos[1]);g.rotation.y=l.rot||0;town.add(g);
 if(l.scale){const inner=new THREE.Group();inner.scale.setScalar(l.scale);g.add(inner);const b=new Builder();MODELS[l.id](b,inner,true);b.build(inner,l.lm,{lm:l.id});inner.traverse(o=>{if(o.isMesh)o.userData={lm:l.id}})}}
for(const l of LANDMARKS)if(l.shared){const o=LM[l.shared];l.h=o.h;l.center.set(l.pos[0],l.h*.3,l.pos[1])}
town.traverse(o=>{if(o.isMesh&&o.userData.lm&&!pickMeshes.includes(o))pickMeshes.push(o)});

/* street lamps on the main roads */
const LAMPS=[];
for(const r of DATA.roads){if(r.c!=='primary')continue;const P=V(r.p);let acc=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=a.distanceTo(b)||1,tx=(b.x-a.x)/L,tz=(b.z-a.z)/L;for(let t=(6-acc)%6;t<L;t+=6){LAMPS.push([a.x+tx*t+tz*1.1,a.z+tz*t-tx*1.1])}acc=(acc+L)%6}}
{const b=new Builder();for(const [x,z] of LAMPS){b.cyl(x,0,z,.035,.8,'ink',{seg:4,edges:false})}b.build(town)}
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,220,150,1)');g.addColorStop(1,'rgba(255,220,150,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const glowSpr=new THREE.Group();scene.add(glowSpr);
{const m=new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.5});for(const [x,z] of LAMPS){const s=new THREE.Sprite(m);s.position.set(x,.8,z);s.scale.set(1.4,1.4,1);glowSpr.add(s)}}
glowSpr.visible=false;
const stars=(()=>{const p=[];for(let i=0;i<600;i++){const a=R(0,TAU),e=R(.15,1.3),r=1200;p.push(Math.cos(a)*Math.cos(e)*r,Math.sin(e)*r,Math.sin(a)*Math.cos(e)*r)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return new THREE.Points(g,new THREE.PointsMaterial({color:'#E8E2D2',size:1.6,sizeAttenuation:false,fog:false}))})();stars.visible=false;scene.add(stars);
const CLOUDG=new THREE.IcosahedronGeometry(.5,3);const clouds=[];for(let i=0;i<6;i++){const b=new Builder(),n=4+Math.floor(rnd()*3);for(let k=0;k<n;k++){const r=R(2.6,4.6);b.add(CLOUDG,'wall',R(-6,6),R(0,2.2),R(-3.5,3.5),r*2,r*1.3,r*2,{edges:false})}const g=new THREE.Group();b.build(g);g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});g.position.set(R(-120,120),R(46,60),R(-110,110));scene.add(g);clouds.push(g)}

/* ---------- traffic on the real road network ---------- */
const SEG=[],NODES=new Map();const key=p=>p.x.toFixed(1)+','+p.z.toFixed(1);
for(const r of DATA.roads){const pts=V(r.p,.1);if(pts.length<2)continue;const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+pts[i].distanceTo(pts[i-1]));if(L[L.length-1]<.5)continue;
 const s={pts,L,len:L[L.length-1],c:r.c,n:r.n,w:rwOf(r),four:r.n===MAINR,a:key(pts[0]),b:key(pts[pts.length-1])};SEG.push(s);for(const k of [s.a,s.b]){if(!NODES.has(k))NODES.set(k,[]);NODES.get(k).push(s)}}
const RANK={primary:6,secondary:5,tertiary:4,unclassified:1.2,residential:1,unknown:.8,service:.3,track:.2};
const KIND={bus:{n:'Town bus',sp:2.6,major:true,occ:[20,58]},ghatbus:{n:'Ghat bus',sp:2.3,major:true,occ:[25,55]},auto:{n:'Auto-rickshaw',sp:2.4,occ:[1,6]},lorry:{n:'Sugarcane lorry',sp:2,major:true,occ:[1,2]},bike:{n:'Motorbike',sp:3,occ:[1,3]},jeep:{n:'Hill jeep',sp:2.2,major:true,occ:[4,12]},car:{n:'Car',sp:2.8,occ:[1,5]}};
const ROUTES={bus:['Narsipatnam ⇄ Visakhapatnam','Narsipatnam ⇄ Anakapalli','Narsipatnam ⇄ Tuni'],ghatbus:['Narsipatnam ⇄ Chintapalli via Lambasingi'],auto:['Bus station ⇄ Balighattam','Share auto · town loop','Bazaar ⇄ hospital'],lorry:['Fields ⇄ jaggery market'],bike:['Local'],jeep:['Narsipatnam ⇄ Lambasingi'],car:['Local','Narsipatnam ⇄ Visakhapatnam','Narsipatnam ⇄ Anakapalli']};
const VEH=[];const LETTERS='ABCDEFGHJKLMNPRSTUVWXYZ';
const majorSegs=SEG.filter(s=>MAJOR.has(s.c)&&s.len>3),allSegs=SEG.filter(s=>s.len>2&&s.c!=='track');
function spawn(k){const g=vehicleModel(k);g.scale.setScalar(.22);const i=VEH.length;g.traverse(o=>{o.userData={veh:i};o.castShadow=false});town.add(g);
 const seg=pick(KIND[k].major?majorSegs:rnd()<.6?majorSegs:allSegs);
 VEH.push({k,g,seg,s:R(0,seg.len),dir:rnd()<.5?1:-1,sp:KIND[k].sp*R(.85,1.15),cur:0,lane:rnd()<.5?0:1,plate:`AP 39 ${pick(LETTERS)}${pick(LETTERS)} ${1000+Math.floor(rnd()*9000)}`,route:pick(ROUTES[k]),occ:Math.round(R(...KIND[k].occ)),dist:R(2,40)})}
[['bus',10],['ghatbus',3],['auto',30],['lorry',6],['bike',40],['jeep',5],['car',24]].forEach(([k,n])=>{for(let i=0;i<n;i++)spawn(k)});
const _a=new THREE.Vector3();
function nextSeg(v,node){const opts=(NODES.get(node)||[]).filter(s=>s!==v.seg&&(!KIND[v.k].major||RANK[s.c]>=1));if(!opts.length)return null;
 let tot=0;const w=opts.map(s=>{const x=(RANK[s.c]||.5)*(s.n&&s.n===v.seg.n?3:1);tot+=x;return x});let r=rnd()*tot;for(let i=0;i<opts.length;i++){r-=w[i];if(r<=0)return opts[i]}return opts[0]}
function stepVehicles(dt){
 for(const v of VEH){v.cur+=(v.sp-v.cur)*Math.min(1,dt*2);const mv=v.cur*dt;v.dist+=mv*M/1000;
  v.s+=mv*v.dir;
  if(v.s>v.seg.len||v.s<0){const over=v.s>v.seg.len?v.s-v.seg.len:-v.s,node=v.s>v.seg.len?v.seg.b:v.seg.a,n=nextSeg(v,node);
   if(!n){v.dir*=-1;v.s=v.dir>0?over:v.seg.len-over}else{v.seg=n;if(n.a===node){v.dir=1;v.s=Math.min(over,n.len)}else{v.dir=-1;v.s=Math.max(n.len-over,0)}}}
  const p=v.seg;let lo=0,hi=p.L.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(p.L[m]<=v.s)lo=m;else hi=m}
  const t=(v.s-p.L[lo])/((p.L[hi]-p.L[lo])||1),A=p.pts[lo],B=p.pts[hi];_a.lerpVectors(A,B,t);
  const fx=(B.x-A.x)*v.dir,fz=(B.z-A.z)*v.dir,l=Math.hypot(fx,fz)||1,off=p.four?(v.lane?.7:.28):Math.max(p.w*.25,.12);
  v.g.position.set(_a.x+fz/l*off,.08,_a.z-fx/l*off);v.g.rotation.y=Math.atan2(fx,fz)}}

/* ---------- day / night ---------- */
let night=false;
function setNight(n){night=n;document.body.classList.toggle('night',n);$('btnDay').setAttribute('aria-pressed',!n);$('btnNight').setAttribute('aria-pressed',n);
 scene.background.copy(n?NIGHTBG:PAPER);
 hemi.color.set(n?'#7A90C8':'#FFFFFF');hemi.groundColor.set(n?'#1A2138':'#E6D9C4');hemi.intensity=n?.95:1.7;
 sun.color.set(n?'#A8BCFF':'#FFF8EE');sun.intensity=n?.45:2.1;
 winMat.color.set(n?'#FFD98A':'#9FB2C6');glowSpr.visible=stars.visible=n;uNight.value=n?1:0;scene.fog.color.copy(n?NIGHTBG:PAPER);tick();
 for(const s of signs)s.color.set(n?'#C9C3B4':'#FFFFFF');highlight();
 if(MODE==='detail'&&curL)renderDetail(curL,true);
 try{localStorage.setItem('mytown-nsp-night',n?'1':'0')}catch(e){}}

/* ---------- camera ---------- */
const HOME=()=>({t:new THREE.Vector3(-2,0,-6),r:MOBILE?540:360,phi:.9,th:PI/4+.1});
const sph=v=>new THREE.Vector3().setFromSphericalCoords(v.r,v.phi,v.th).add(v.t);
let fly=null;
function flyTo(v,dur=1.4,cam=camera,ctl=controls){const p1=sph(v);if(REDUCED){ctl.target.copy(v.t);cam.position.copy(p1);return}const o=cam.position.clone().sub(ctl.target),r0=o.length();let th0=Math.atan2(o.x,o.z),dth=v.th-th0;dth=((dth+PI)%TAU+TAU)%TAU-PI;
 fly={t0:performance.now(),dur:dur*1000,cam,ctl,ft:ctl.target.clone(),tt:v.t.clone(),r0,r1:v.r,p0:Math.acos(THREE.MathUtils.clamp(o.y/r0,-1,1)),p1:v.phi,th0,dth}}
function stepFly(now){if(!fly)return;const k=Math.min(1,(now-fly.t0)/fly.dur),e=k<.5?4*k*k*k:1-(-2*k+2)**3/2,f=fly;f.ctl.target.lerpVectors(f.ft,f.tt,e);
 const r=Math.exp(Math.log(f.r0)+(Math.log(f.r1)-Math.log(f.r0))*e);f.cam.position.setFromSphericalCoords(r,f.p0+(f.p1-f.p0)*e,f.th0+f.dth*e).add(f.ctl.target);if(k>=1)fly=null}
function viewOf(l){const t=l.center.clone();if(!MOBILE)t.add(new THREE.Vector3(1,0,-1).multiplyScalar(l.r*.12));else t.z+=l.r*.14;return {t,r:l.r*(MOBILE?1.5:1),phi:.88,th:PI/4+.1}}
{const v=HOME();controls.target.copy(v.t);camera.position.copy(sph(v))}
function zoom(f){const off=camera.position.clone().sub(controls.target),len=off.length(),r=THREE.MathUtils.clamp(len*f,controls.minDistance,controls.maxDistance);flyTo({t:controls.target.clone(),r,phi:Math.acos(off.y/len),th:Math.atan2(off.x,off.z)},.5)}

/* ---------- city UI ---------- */
const pinsEl=$('pins'),tip=$('tip'),panel=$('panel');
pinsEl.innerHTML=LANDMARKS.map(l=>`<button class="pin" data-id="${l.id}" aria-label="${esc(l.name)}"><b style="--c:${CATS[l.cat].c}">${l.i+1}</b><span>${esc(l.name)}</span></button>`).join('');
const pinEls=[...pinsEl.children];
$('mgrid').innerHTML=Object.entries(CATS).map(([k,c])=>{const ls=LANDMARKS.filter(l=>l.cat===k);return ls.length?`<h5><i style="background:${c.c}"></i>${c.n}</h5>`+ls.map(l=>`<button data-id="${l.id}"><small>${String(l.i+1).padStart(2,'0')}</small><b>${esc(l.name)}</b></button>`).join(''):''}).join('');$('mhead').textContent=`Explore the town · ${N} places`;
const counts={};LANDMARKS.forEach(l=>counts[l.cat]=(counts[l.cat]||0)+1);
$('legend').innerHTML=Object.entries(CATS).map(([k,c])=>`<button data-cat="${k}" aria-pressed="false"><i style="background:${c.c}"></i>${c.n}<span>${String(counts[k]||0).padStart(2,'0')}</span></button>`).join('');
let sel=null,catF=null,selV=null,follow=false,MODE='city',curL=null,curD=null,openHs=-1;
const carded=()=>document.body.classList.toggle('carded',!!(sel||selV));
function highlight(){const ink=night?INK_N:INK_D;for(const m of [lineMat,softMat,faintMat])m.color.copy(ink);
 for(const l of LANDMARKS){const on=sel===l||(!!catF&&l.cat===catF);l.lm.color.copy(on?HILITE:ink);l.lm.opacity=on?1:.78}
 pinEls.forEach(p=>{const l=LM[p.dataset.id];p.classList.toggle('dim',(!!catF&&l.cat!==catF)||(!!sel&&sel!==l));p.classList.toggle('hot',sel===l)})}
function select(l,doFly=true){closeVehicle();if(typeof qAt!=='undefined'&&qAt){qAt=null;$('qpin').classList.remove('show')}sel=l;const c=CATS[l.cat];
 $('pIdx').textContent=`${String(l.i+1).padStart(2,'0')} / ${N}`;$('pCat').querySelector('i').style.background=c.c;$('pCat').querySelector('span').textContent=c.n;
 $('pTitle').textContent=l.name;$('pSub').textContent=l.sub;$('pTe').textContent=l.te;$('pDesc').textContent=l.desc;
 $('pFeats').innerHTML=l.feats.map(f=>`<span>${f}</span>`).join('');const [la,lo]=toLL(...l.pos);$('pDir').href=gmDir(...l.pos);$('pGm').href=gmView(...l.pos);$('pLoc').textContent=`≈ ${la.toFixed(4)}° N · ${lo.toFixed(4)}° E`;
 panel.classList.add('show');toggleMenu(false);highlight();carded();if(doFly)flyTo(viewOf(l))}
function deselect(){if(!sel)return;sel=null;panel.classList.remove('show');highlight();carded()}
function toggleMenu(o){const ex=$('explore'),open=o??!ex.classList.contains('open');ex.classList.toggle('open',open);$('btnExplore').setAttribute('aria-expanded',open)}
$('pClose').onclick=()=>{deselect();flyTo(HOME())};
$('pPrev').onclick=()=>select(LANDMARKS[((sel?.i??0)+N-1)%N]);
$('pNext').onclick=()=>select(LANDMARKS[((sel?.i??-1)+1)%N]);
$('pGo').onclick=()=>{if(sel)go(sel.id)};
$('btnExplore').onclick=()=>toggleMenu();
$('btnPlaces').onclick=()=>{if(MODE==='detail')go('');deselect();closeVehicle();toggleMenu(true)};
$('mgrid').onclick=e=>{const b=e.target.closest('button');if(b)select(LM[b.dataset.id])};
pinsEl.onclick=e=>{const b=e.target.closest('.pin');if(b)select(LM[b.dataset.id])};
$('legend').onclick=e=>{const b=e.target.closest('button');if(!b)return;catF=catF===b.dataset.cat?null:b.dataset.cat;$('legend').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.cat===catF));highlight()};
$('btnDay').onclick=()=>setNight(false);$('btnNight').onclick=()=>setNight(true);
$('btnReset').onclick=()=>{deselect();closeVehicle();flyTo(HOME())};
$('zIn').onclick=()=>zoom(.72);$('zOut').onclick=()=>zoom(1.38);
$('btnAbout').onclick=()=>$('about').classList.add('show');$('aboutClose').onclick=()=>$('about').classList.remove('show');
$('dBack').onclick=()=>go('');$('brand').onclick=e=>{e.preventDefault();go('')};
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('about').classList.contains('show'))$('about').classList.remove('show');else if(MODE==='detail'){if(openHs>=0)closeCallout();else go('')}else if(selV)closeVehicle();else if(sel){deselect();flyTo(HOME())}else toggleMenu(false)});

/* vehicles card */
const hiMat=new THREE.LineBasicMaterial({color:'#D98B70'});
function paintV(v,on){v.g.traverse(o=>{if(o.isLineSegments){o.userData.m0=o.userData.m0||o.material;o.material=on?hiMat:o.userData.m0}})}
function openVehicle(i){deselect();if(selV)paintV(selV,false);selV=VEH[i];const v=selV;$('vKind').textContent=KIND[v.k].n;$('vName').textContent=v.k==='bus'?'APSRTC town bus':v.k==='ghatbus'?'APSRTC ghat bus':KIND[v.k].n;$('vPlate').textContent=v.plate;$('vRoute').textContent=v.route;$('vOcc').textContent=v.occ;$('vcard').classList.add('show');paintV(v,true);toggleMenu(false);carded()}
function closeVehicle(){if(!selV)return;paintV(selV,false);selV=null;follow=false;$('vFollow').setAttribute('aria-pressed','false');$('vcard').classList.remove('show');carded()}
$('vClose').onclick=closeVehicle;$('vFollow').onclick=()=>{follow=!follow;$('vFollow').setAttribute('aria-pressed',follow);if(follow&&selV)flyTo({t:selV.g.position.clone(),r:40,phi:.9,th:PI/4+.1},1)};
$('vNext').onclick=()=>openVehicle(((selV?VEH.indexOf(selV):-1)+1)%VEH.length);
function updateVCard(){if(!selV)return;$('vSpeed').textContent=Math.round(selV.cur*14);$('vRoad').textContent=selV.seg.n||({residential:'Residential street',primary:'Main road',secondary:'Main road',tertiary:'Link road'}[selV.seg.c]||'Street');$('vDist').textContent=selV.dist.toFixed(1)+' km'}
VEH.forEach(v=>v.g.traverse(o=>{if(o.isMesh)pickMeshes.push(o)}));

/* picking */
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
function hit(x,y){mouse.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(mouse,camera);const h=ray.intersectObjects(pickMeshes,false)[0];return h?h.object.userData:null}
let down=null,lastMove=0;
canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];fly=null;if(MODE==='detail')dcontrols.autoRotate=false});
canvas.addEventListener('pointerup',e=>{if(!down)return;const d=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(d>6||MODE!=='city')return;const u=hit(e.clientX,e.clientY);
 if(u&&u.veh!==undefined)openVehicle(u.veh);else if(u&&u.lm)select(LM[u.lm]);else toggleMenu(false)});
canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||down||moving||fly||MODE!=='city')return;const now=performance.now();if(now-lastMove<80)return;lastMove=now;const u=hit(e.clientX,e.clientY);
 let t='';if(u){if(u.veh!==undefined)t=KIND[VEH[u.veh].k].n;else if(u.lm)t=LM[u.lm].name;else if(u.road)t=u.road}
 canvas.style.cursor=u&&(u.veh!==undefined||u.lm)?'pointer':'';tip.textContent=t;tip.style.opacity=t?1:0;tip.style.left=e.clientX+14+'px';tip.style.top=e.clientY+14+'px'});
canvas.addEventListener('pointerleave',()=>tip.style.opacity=0);

/* ---------- search ---------- */
const norm=t=>(t||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/[^\p{L}\p{N}\p{M} ]/gu,' ').replace(/\s+/g,' ').trim();
const SIDX=LANDMARKS.map(l=>({l,name:l.name,sub:l.sub,c:CATS[l.cat].c,hay:norm([l.name,l.sub,l.te,CATS[l.cat].n,l.type,l.tagline,l.id,l.alias||''].join(' '))}));
{const seen=new Set(LANDMARKS.map(l=>norm(l.name)));for(const [x,z,n,c] of DATA.places){if(!n)continue;const k=norm(n);if(!k||seen.has(k))continue;seen.add(k);const sub=(c||'place').replace(/_/g,' ');SIDX.push({x,z,name:n.trim(),sub:sub[0].toUpperCase()+sub.slice(1),c:'#B9B1A0',hay:norm(n+' '+sub)})}}
const qIn=$('q'),qRes=$('qres'),qPin=$('qpin');let qHits=[],qSel=-1,qAt=null;
function qSearch(){const t=norm(qIn.value);if(!t){qRes.hidden=true;qHits=[];return}const terms=t.split(' ');
 qHits=SIDX.map(r=>{if(!terms.every(w=>r.hay.includes(w)))return null;const n=norm(r.name);return [r,(n.startsWith(t)?0:n.includes(t)?1:2)+(r.l?0:3)]}).filter(Boolean).sort((a,b)=>a[1]-b[1]||a[0].name.localeCompare(b[0].name)).slice(0,9).map(a=>a[0]);
 qSel=qHits.length?0:-1;
 qRes.innerHTML=qHits.length?qHits.map((r,i)=>`<button role="option" data-i="${i}" class="${i===qSel?'on':''}"><i style="background:${r.c}"></i><span><b>${esc(r.name)}</b><small>${esc(r.sub)}${r.l?'':' · from the map'}</small></span></button>`).join(''):`<div class="qnone">No match. Try “hospital”, “bank”, “school” or a shop’s name.</div>`;qRes.hidden=false}
function qGo(r){if(!r)return;qRes.hidden=true;qIn.value=r.name;qIn.blur();qAt=null;qPin.classList.remove('show');
 if(MODE!=='city')go('');
 if(r.l){select(r.l);return}
 deselect();closeVehicle();const off=camera.position.clone().sub(controls.target),len=off.length();
 flyTo({t:new THREE.Vector3(r.x,0,r.z),r:Math.min(len,40),phi:Math.min(Math.acos(off.y/len),.95),th:Math.atan2(off.x,off.z)},1.2);
 qAt={x:r.x,z:r.z};qPin.querySelector('span').textContent=r.name;qPin.querySelector('a').href=gmDir(r.x,r.z);qPin.classList.add('show')}
qIn.addEventListener('input',qSearch);qIn.addEventListener('focus',()=>{if(qIn.value)qSearch()});
qIn.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(!qHits.length)return;qSel=(qSel+(e.key==='ArrowDown'?1:-1)+qHits.length)%qHits.length;[...qRes.children].forEach((b,i)=>b.classList.toggle('on',i===qSel));qRes.children[qSel].scrollIntoView({block:'nearest'})}
 else if(e.key==='Enter'){e.preventDefault();qGo(qHits[Math.max(0,qSel)])}else if(e.key==='Escape'){e.stopPropagation();qIn.value='';qRes.hidden=true;qIn.blur()}});
qRes.addEventListener('pointerdown',e=>e.preventDefault());
qRes.addEventListener('click',e=>{const b=e.target.closest('button');if(b)qGo(qHits[+b.dataset.i])});
qIn.addEventListener('blur',()=>setTimeout(()=>qRes.hidden=true,120));
addEventListener('keydown',e=>{if(e.key==='/'&&document.activeElement!==qIn&&MODE==='city'&&!e.ctrlKey&&!e.metaKey){e.preventDefault();qIn.focus()}});
qPin.querySelector('.x').onclick=()=>{qAt=null;qPin.classList.remove('show')};
const _qv=new THREE.Vector3();
function updQ(){if(!qAt)return;const [x,y,off]=project(_qv.set(qAt.x,.6,qAt.z),camera);qPin.style.transform=`translate3d(${x}px,${y}px,0)`;qPin.style.visibility=off?'hidden':''}

/* ---------- map-style navigation (city) ----------
   drag = grab the ground and move it (the point under the finger stays under it), with inertia
   right-drag, or shift/ctrl + drag = rotate and tilt · two fingers = pinch zoom and rotate
   wheel = smooth zoom towards the cursor · double-click or double-tap = zoom in there */
controls.enablePan=false;
controls.mouseButtons={LEFT:null,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.ROTATE};
controls.touches={ONE:null,TWO:THREE.TOUCH.DOLLY_ROTATE};
const GP=new THREE.Plane(new THREE.Vector3(0,1,0),0),_n=new THREE.Vector2(),_h=new THREE.Vector3(),_d=new THREE.Vector3();
function ground(x,y,out){_n.set(x/innerWidth*2-1,-(y/innerHeight)*2+1);ray.setFromCamera(_n,camera);if(ray.ray.direction.y>-.03)return null;return ray.ray.intersectPlane(GP,out)}
function shiftView(d){const t=controls.target,nx=THREE.MathUtils.clamp(t.x+d.x,BX0,BX1),nz=THREE.MathUtils.clamp(t.z+d.z,BZ0,BZ1);d.set(nx-t.x,0,nz-t.z);t.add(d);camera.position.add(d);return d}
const PTR=new Map();let pan=null,wz=null,lastTap=null;const pvel=new THREE.Vector3();
canvas.addEventListener('pointerdown',e=>{controls.mouseButtons.LEFT=(e.shiftKey||e.ctrlKey||e.metaKey||e.altKey)?THREE.MOUSE.PAN:null},{capture:true});
canvas.addEventListener('pointerdown',e=>{PTR.set(e.pointerId,[e.clientX,e.clientY]);pvel.set(0,0,0);wz=null;
 if(MODE!=='city'||PTR.size>1||(e.pointerType==='mouse'&&(e.button!==0||controls.mouseButtons.LEFT!==null))){pan=null;return}
 const a=ground(e.clientX,e.clientY,new THREE.Vector3());if(!a)return;pan={id:e.pointerId,a,t:performance.now()};fly=null;follow=false;moving=true;try{canvas.setPointerCapture(e.pointerId)}catch(_){}});
canvas.addEventListener('pointermove',e=>{if(!pan||e.pointerId!==pan.id)return;const h=ground(e.clientX,e.clientY,_h);if(!h)return;
 const d=shiftView(_d.subVectors(pan.a,h));const now=performance.now(),dt=Math.max(6,now-pan.t)/1000;pvel.lerp(d.divideScalar(dt),.6);pan.t=now});
function endPtr(e){const st=PTR.get(e.pointerId);PTR.delete(e.pointerId);
 if(pan&&e.pointerId===pan.id){if(performance.now()-pan.t>60)pvel.set(0,0,0);pan=null;moving=false}
 if(!st||MODE!=='city'||e.type!=='pointerup')return;if(Math.hypot(e.clientX-st[0],e.clientY-st[1])>8){lastTap=null;return}
 const now=performance.now();if(lastTap&&now-lastTap.t<330&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<36){lastTap=null;zoomAt(e.clientX,e.clientY)}else lastTap={t:now,x:e.clientX,y:e.clientY}}
canvas.addEventListener('pointerup',endPtr);canvas.addEventListener('pointercancel',endPtr);
function zoomAt(x,y){const p=ground(x,y,new THREE.Vector3());if(!p)return;const off=camera.position.clone().sub(controls.target),len=off.length();
 flyTo({t:p,r:THREE.MathUtils.clamp(len*.45,controls.minDistance,controls.maxDistance),phi:Math.acos(off.y/len),th:Math.atan2(off.x,off.z)},.8)}
canvas.addEventListener('wheel',e=>{if(MODE!=='city')return;e.preventDefault();e.stopImmediatePropagation();
 let dy=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?400:1);if(e.ctrlKey)dy*=3;dy=THREE.MathUtils.clamp(dy,-240,240);
 const p=ground(e.clientX,e.clientY,new THREE.Vector3())||controls.target.clone();fly=null;follow=false;pvel.set(0,0,0);
 if(!wz)wz={p,f:0};else wz.p.copy(p);wz.f+=dy*.0016},{capture:true,passive:false});
function stepNav(dt){if(fly){pvel.set(0,0,0);wz=null;return}
 if(!pan&&pvel.lengthSq()>1e-3){shiftView(_d.copy(pvel).multiplyScalar(dt));pvel.multiplyScalar(Math.exp(-dt*4.5))}else if(!pan)pvel.set(0,0,0);
 if(wz){const step=wz.f*(1-Math.exp(-dt*16));wz.f-=step;const off=camera.position.clone().sub(controls.target),len=off.length();
  let k=Math.exp(step);k=THREE.MathUtils.clamp(len*k,controls.minDistance,controls.maxDistance)/len;const P=wz.p;
  camera.position.sub(P).multiplyScalar(k).add(P);controls.target.sub(P).multiplyScalar(k).add(P);controls.target.y=0;
  if(Math.abs(wz.f)<1e-4||k===1&&Math.abs(step)>1e-4)wz=null}}

/* ---------- detail pages ---------- */
const DIO={};
function diorama(l){if(DIO[l.id])return DIO[l.id];const g=new THREE.Group();
 const disc=new Builder();disc.cyl(0,-2,0,19,2,'plate',{seg:48,soft:true});disc.cyl(0,-.02,0,18.6,.04,l.id==='varaha'||l.id==='tank'?'grass':'field',{seg:48,edges:false});disc.build(g);
 let hs;const b=new Builder();if(l.gen){context(l,g);hs=GEN[l.type](b,g,l.W,l.D,l.FH,l,false)}else hs=MODELS[l.id](b,g,false);b.build(g);return DIO[l.id]={g,hs}}
function segCircle(a,b,R){const dx=b.x-a.x,dz=b.z-a.z,A=dx*dx+dz*dz,B=2*(a.x*dx+a.z*dz),C=a.x*a.x+a.z*a.z-R*R,D=B*B-4*A*C;if(D<0||A===0)return null;const s=Math.sqrt(D);return [(-B-s)/(2*A),(-B+s)/(2*A)]}
function context(l,g){const f=l.fp,k=20/l.md,RR=17.6,c=Math.cos(f.a),s=Math.sin(f.a);
 const L=(x,z)=>{const dx=x-f.x,dz=z-f.z;return [(dx*c+dz*s)*k,(-dx*s+dz*c)*k]};
 const skip=new Set(l.rm),list=[];
 DATA.buildings.forEach((b,i)=>{if(skip.has(i))return;const [x,z]=L(b[0],b[1]),hw=Math.max(b[2],b[3])*k/2;if(Math.hypot(x,z)+hw*.7>RR)return;if(Math.abs(x)<l.W/2+hw*.5&&Math.abs(z)<l.D/2+hw*.5)return;list.push([x,z,b[2]*k,b[3]*k,b[4]-f.a,i])});
 const im=new THREE.InstancedMesh(GEO.box,patchMat(new THREE.MeshToonMaterial({color:'#ffffff',gradientMap:ramp}),[l.FH*.5,5/l.md]),Math.max(1,list.length));im.count=list.length;im.castShadow=im.receiveShadow=true;const col=new THREE.Color(),ep=[];
 list.forEach(([x,z,w,d,a,i],n)=>{const h=FLS[i]*l.FH*.5+.3;_o.position.set(x,0,z);_o.rotation.set(0,-a,0);_o.scale.set(w,h,d);_o.updateMatrix();im.setMatrixAt(n,_o.matrix);im.setColorAt(n,col.set(bcol(i)));
  const cc=Math.cos(-a),ss=Math.sin(-a),cr=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>[x+u*cc+v*ss,z-u*ss+v*cc]);
  for(let q=0;q<4;q++){const p=cr[q],r=cr[(q+1)%4];ep.push(p[0],h,p[1],r[0],h,r[1],p[0],0,p[1],r[0],0,r[1],p[0],0,p[1],p[0],h,p[1])}});
 g.add(im);if(ep.length){const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.Float32BufferAttribute(ep,3));g.add(new THREE.LineSegments(eg,lineMat))}
 const rg=[],sw=[],segs=[];
 for(const r of DATA.roads){const w=Math.max(.9,(RW[r.c]||.5)*k*.8);let run=[],prev=null;
  const flush=()=>{if(run.length>1){rg.push(ribbon(run,w,.07));if(MAJOR.has(r.c))sw.push(ribbon(run,w+1.4,.045));for(let i=0;i<run.length-1;i++)segs.push([run[i],run[i+1],w/2])}run=[]};
  for(let i=0;i<r.p.length;i+=2){const [x,z]=L(r.p[i],r.p[i+1]),p=new THREE.Vector3(x,0,z),inn=Math.hypot(x,z)<RR;
   if(prev){const pin=Math.hypot(prev.x,prev.z)<RR;
    if(pin&&inn)run.push(p);
    else if(pin){const t=segCircle(prev,p,RR);run.push(prev.clone().lerp(p,t?t[1]:1));flush()}
    else if(inn){const t=segCircle(prev,p,RR);run=[prev.clone().lerp(p,t?t[0]:0),p]}
    else{const t=segCircle(prev,p,RR);if(t&&t[0]>0&&t[1]<1){run=[prev.clone().lerp(p,t[0]),prev.clone().lerp(p,t[1])];flush()}}}
   else if(inn)run.push(p);prev=p}
  flush()}
 if(sw.length){const m=new THREE.Mesh(mergeGeometries(sw),MAT.sidewalk);m.receiveShadow=true;g.add(m)}
 if(rg.length){const m=new THREE.Mesh(mergeGeometries(rg),MAT.road);m.receiveShadow=true;g.add(m);g.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,1),softMat))}
 const dseg=(x,z,[a,b])=>{const dx=b.x-a.x,dz=b.z-a.z,L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/L2));return Math.hypot(a.x+dx*t-x,a.z+dz*t-z)};
 const tb=new Builder();let n=0;for(let t=0;t<300&&n<16;t++){const a=rnd()*TAU,rr=Math.sqrt(rnd())*(RR-1.5),x=Math.cos(a)*rr,z=Math.sin(a)*rr;
  if(Math.abs(x)<l.W/2+2&&Math.abs(z)<l.D/2+3.5)continue;if(list.some(b=>Math.hypot(b[0]-x,b[1]-z)<Math.max(b[2],b[3])/2+1))continue;if(segs.some(sg=>dseg(x,z,sg)<sg[2]+1.4))continue;
  tree(tb,x,z,0,Math.min(1.1,2.8/l.md));n++}
 tb.build(g)}

const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])*M;
const fmtD=m=>m<1000?`${Math.round(m/10)*10} m`:`${(m/1000).toFixed(1)} km`;
const dupKey=new Map();DATA.places.forEach(p=>{const k=p[0]+','+p[1];dupKey.set(k,(dupKey.get(k)||0)+1)});
const CATN={bank_or_credit_union:'Bank',atm:'ATM',hotel:'Hotel',lodging:'Lodge',movie_theater:'Cinema',hindu_place_of_worship:'Temple',christian_place_of_worship:'Church',hospital:'Hospital',pharmacy_and_drug_store:'Pharmacy',gas_station:'Fuel',fashion_and_apparel_store:'Clothing',electronics_store:'Electronics',place_of_learning:'School',elementary_school:'School',high_school:'School',college_university:'College',park:'Park',stadium_arena:'Stadium',shopping:'Shopping',restaurant:'Restaurant',fast_food_restaurant:'Fast food',financial_service:'Finance',hardware_home_and_garden_store:'Hardware',automotive_service:'Vehicles',gym:'Gym'};
function nearby(l,r=16){return DATA.places.filter(p=>dupKey.get(p[0]+','+p[1])<3&&Math.hypot(p[0]-l.pos[0],p[1]-l.pos[1])<r&&p[2]&&!/Balighattam/.test(p[2])).map(p=>({n:p[2],c:CATN[p[3]]||'',d:dist(l.pos,[p[0],p[1]])})).sort((a,b)=>a.d-b.d).filter((p,i,a)=>a.findIndex(q=>q.n===p.n)===i).slice(0,10)}
function miniMap(l){const RR=l.id==='varaha'||l.id==='tank'?44:l.id==='ghat'?30:l.gen?16:24,[cx,cz]=l.pos,x0=cx-RR,z0=cz-RR,S=2*RR;
 const ink=night?'#A9BEE6':'#292929',paper=night?'#1d2742':'#FFFDF7',q=RR/24;let s='';
 for(const w of DATA.water){const P=[];for(let i=0;i<w.p.length;i+=2)P.push(`${(w.p[i]-x0).toFixed(1)},${(w.p[i+1]-z0).toFixed(1)}`);s+=w.k==='pond'?`<polygon points="${P.join(' ')}" fill="#A9C8DA" stroke="${ink}" stroke-opacity=".3" stroke-width=".2"/>`:`<polyline points="${P.join(' ')}" fill="none" stroke="#A9C8DA" stroke-width="${w.k==='river'?3:1*q}" stroke-linecap="round" stroke-linejoin="round"/>`}
 for(const b of DATA.buildings){if(Math.abs(b[0]-cx)>RR+2||Math.abs(b[1]-cz)>RR+2)continue;const [x,z,w,d,a]=b,c=Math.cos(-a),sn=Math.sin(-a);s+=`<polygon points="${[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>`${(x+u*c+v*sn-x0).toFixed(1)},${(z-u*sn+v*c-z0).toFixed(1)}`).join(' ')}" fill="#E3A58C" fill-opacity=".55"/>`}
 for(const r of DATA.roads){let inb=false;for(let i=0;i<r.p.length;i+=2)if(Math.abs(r.p[i]-cx)<RR+4&&Math.abs(r.p[i+1]-cz)<RR+4){inb=true;break}if(!inb)continue;const P=[];for(let i=0;i<r.p.length;i+=2)P.push(`${(r.p[i]-x0).toFixed(1)},${(r.p[i+1]-z0).toFixed(1)}`);
  s+=`<polyline points="${P.join(' ')}" fill="none" stroke="${ink}" stroke-opacity="${MAJOR.has(r.c)?.75:.35}" stroke-width="${(MAJOR.has(r.c)?1:.45)*q}" stroke-linecap="round" stroke-linejoin="round"/>`}
 return `<svg viewBox="0 0 ${S} ${S}" role="img" aria-label="Street map around ${esc(l.name)}"><rect width="${S}" height="${S}" fill="${paper}"/>${s}<circle cx="${RR}" cy="${RR}" r="${2.2*q}" fill="#D98B70" stroke="${ink}" stroke-width="${.5*q}"/><circle cx="${RR}" cy="${RR}" r="${5*q}" fill="none" stroke="#D98B70" stroke-width="${.6*q}"/>
 <g transform="translate(${3*q} ${S-4*q})"><rect width="10" height="${q}" fill="${ink}"/><text y="${-1.6*q}" font-size="${2.6*q}" fill="${ink}" font-family="Inter Tight,sans-serif">200 m</text></g><g transform="translate(${S-5*q} ${7*q}) scale(${q})"><path d="M0 -4 L2 1 L0 0 L-2 1Z" fill="${ink}"/><text y="4.2" text-anchor="middle" font-size="2.6" fill="${ink}" font-family="Inter Tight,sans-serif">N</text></g></svg>`}
function renderDetail(l,keepScroll){const c=CATS[l.cat],D=diorama(l),[la,lo]=toLL(...l.pos),bus=LM.busstand.pos;const st=$('detail').scrollTop;
 const kf=[[l.id==='busstand'?'0 m':fmtD(dist(l.pos,bus)),'from the bus station, straight line'],[`${la.toFixed(3)}°`,'north latitude'],[`${lo.toFixed(3)}°`,'east longitude']];
 const np=nearby(l);const others=LANDMARKS.filter(o=>o!==l).map(o=>({o,d:dist(l.pos,o.pos)})).sort((a,b)=>a.d-b.d).slice(0,6);
 $('detail').innerHTML=`<div class="k"><i style="background:${c.c}"></i>${String(l.i+1).padStart(2,'0')} / ${N} · ${c.n}</div>
 <h1>${esc(l.name)}</h1><div class="tag">${esc(l.tagline)}</div><div class="tel">${esc(l.te)}</div>
 <p class="lead">${esc(l.intro)}</p>
 <div class="dirs"><a class="dbtn pri" href="${gmDir(...l.pos)}" target="_blank" rel="noopener">↗ Directions</a><a class="dbtn" href="${gmView(...l.pos)}" target="_blank" rel="noopener">Open in Google Maps</a></div>
 <div class="kf" style="margin-top:22px">${kf.map(k=>`<div><strong>${k[0]}</strong><span>${k[1]}</span></div>`).join('')}</div>
 <h3>About</h3>${l.about.map(a=>`<h5>${esc(a[0])}</h5><p>${esc(a[1])}</p>`).join('')}
 ${l.timeline?`<h3>Timeline</h3><ol class="tl">${l.timeline.map(t=>`<li><b>${esc(t[0])}</b><span>${esc(t[1])}</span></li>`).join('')}</ol>`:''}
 <h3>Look closer · tap a number on the model</h3><div class="hl" id="hlist">${D.hs.map((h,i)=>`<button data-i="${i}"><i>${i+1}</i><div><b>${esc(h.t)}</b><span>${esc(h.d)}</span></div></button>`).join('')}</div>
 <h3>On the map</h3><div class="mm">${miniMap(l)}</div><div class="mmcap">Streets, water and building footprints within about ${l.id==='varaha'||l.id==='tank'?'900':l.id==='ghat'?'600':l.gen?'320':'500'} m. ≈ ${la.toFixed(4)}° N, ${lo.toFixed(4)}° E · <a href="https://www.openstreetmap.org/?mlat=${la.toFixed(5)}&amp;mlon=${lo.toFixed(5)}#map=17/${la.toFixed(5)}/${lo.toFixed(5)}">Open in OpenStreetMap</a></div>${l.posNote?`<p class="note">${esc(l.posNote)}</p>`:''}
 ${np.length?`<h3>Nearby on the map</h3><div class="np">${np.map(p=>`<div>${esc(p.n)}<br><small>${esc(p.c)}${p.c?' · ':''}${fmtD(p.d)}</small></div>`).join('')}</div>`:''}
 <h3>More places</h3><div class="more">${others.map(({o,d})=>`<button data-id="${o.id}"><b>${esc(o.name)}</b><span>${CATS[o.cat].n} · ${fmtD(d)} away</span></button>`).join('')}</div>
 <div class="dnav"><button id="dPrev">← ${esc(LANDMARKS[(l.i+N-1)%N].name)}</button><button id="dNext">${esc(LANDMARKS[(l.i+1)%N].name)} →</button></div>
 <p class="note" style="margin-top:24px">Map data © OpenStreetMap contributors, via Overture Maps. The model is stylised; see About for how the page was made.</p>`;
 $('detail').scrollTop=keepScroll?st:0;
 $('hs').innerHTML=D.hs.map((h,i)=>`<button class="hsb" data-i="${i}" aria-label="${esc(h.t)}">${i+1}</button>`).join('');
 $('hlist').onclick=e=>{const b=e.target.closest('button');if(b)openCallout(+b.dataset.i)};
 $('hs').onclick=e=>{const b=e.target.closest('button');if(b)openCallout(+b.dataset.i)};
 $('detail').querySelector('.more').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.id)};
 $('dPrev').onclick=()=>go(LANDMARKS[(l.i+N-1)%N].id);$('dNext').onclick=()=>go(LANDMARKS[(l.i+1)%N].id)}
const DHOME=()=>({t:new THREE.Vector3(0,2,0),r:MOBILE?96:62,phi:.95,th:PI/4+.2});
function openCallout(i){openHs=i;const h=curD.hs[i];$('coN').textContent=`${i+1} / ${curD.hs.length}`;$('coT').textContent=h.t;$('coD').textContent=h.d;$('callout').classList.add('show');
 document.querySelectorAll('.hsb').forEach((b,j)=>b.classList.toggle('on',j===i));dcontrols.autoRotate=false;
 const t=new THREE.Vector3(...h.p);const off=dcam.position.clone().sub(dcontrols.target);flyTo({t,r:Math.max(28,off.length()*.7),phi:Math.acos(off.y/off.length()),th:Math.atan2(off.x,off.z)},1.1,dcam,dcontrols)}
function closeCallout(){openHs=-1;$('callout').classList.remove('show');document.querySelectorAll('.hsb').forEach(b=>b.classList.remove('on'))}
$('coClose').onclick=closeCallout;

/* ---------- routing: #id opens a detail page, no hash is the town ---------- */
function go(id){if(id){if(location.hash!=='#'+id)location.hash=id;else route()}else{if(location.hash)history.pushState(null,'',location.pathname+location.search);route()}}
function setOffsets(){const W=innerWidth,H=innerHeight;if(MODE==='detail'){if(MOBILE)dcam.setViewOffset(W,H,0,H*.26,W,H);else dcam.setViewOffset(W,H,Math.min(W*.46,640)/2,0,W,H)}else dcam.clearViewOffset()}
function route(){const id=location.hash.slice(1),l=LM[id];fly=null;renderer.shadowMap.needsUpdate=true;
 if(l){closeVehicle();deselect();toggleMenu(false);MODE='detail';document.body.classList.add('detail');controls.enabled=false;dcontrols.enabled=true;dcontrols.autoRotate=!REDUCED;
  dScene.clear();dScene.add(hemi,sun,sun.target);const D=diorama(l);curD=D;dScene.add(D.g);closeCallout();renderDetail(l);
  const v=DHOME();dcontrols.target.copy(v.t);dcam.position.copy(sph(v));setOffsets();document.title=l.name+' · My town: Narsipatnam'}
 else{const was=MODE;MODE='city';document.body.classList.remove('detail');controls.enabled=true;dcontrols.enabled=false;scene.add(hemi,sun,sun.target);closeCallout();document.title='My town: Narsipatnam';
  if(was==='detail'&&curL)select(curL)}
 curL=l||null}
addEventListener('hashchange',route);addEventListener('popstate',route);

/* clock, resize */
const fmt=new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Kolkata'});
function tick(){$('status').textContent=`${fmt.format(new Date())} IST · ${night?'Night':'Day'} · ${VEH.length} vehicles · ${N} places`}tick();setInterval(tick,15000);
addEventListener('resize',()=>{for(const c of [camera,dcam]){c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix()}renderer.setSize(innerWidth,innerHeight);setOffsets()});

const _p=new THREE.Vector3(),_q=new THREE.Vector3();
function project(v,cam){_p.copy(v).project(cam);return [(_p.x*.5+.5)*innerWidth,(-_p.y*.5+.5)*innerHeight,_p.z>1||Math.abs(_p.x)>1.05||Math.abs(_p.y)>1.05]}
const pinOrder=[...pinEls].sort((a,b)=>LM[b.dataset.id].pri-LM[a.dataset.id].pri);
function updatePins(){if(MODE==='city'){const placed=[];const ord=sel?[pinEls[sel.i],...pinOrder.filter(p=>p!==pinEls[sel.i])]:pinOrder;for(const p of ord){const l=LM[p.dataset.id];let [x,y,off]=project(_q.set(l.pos[0],l.h+.6,l.pos[1]),camera);const need=p._on?18:30;if(!off&&placed.some(([a,b])=>Math.abs(a-x)<need&&Math.abs(b-y)<need))off=true;if(!off)placed.push([x,y]);if(p._on!==!off){p._on=!off;p.classList.toggle('off',off)}p.style.transform=`translate3d(${(x-11).toFixed(1)}px,${(y-40).toFixed(1)}px,0)`}}
 else if(curD){const els=$('hs').children;curD.hs.forEach((h,i)=>{const el=els[i];if(!el)return;const [x,y,off]=project(_q.set(...h.p),dcam);el.classList.toggle('off',off);el.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`});
  if(openHs>=0&&!MOBILE){const el=els[openHs];if(el){const r=el.getBoundingClientRect(),co=$('callout');co.style.left=Math.max(12,Math.min(r.right+12,innerWidth-Math.min(innerWidth*.46,640)-300))+'px';co.style.top=Math.max(80,r.top-20)+'px'}}}}

/* start */
let saved=null;try{saved=localStorage.getItem('mytown-nsp-night')}catch(e){}
const th=document.documentElement.dataset.theme;
setNight(th==='dark'?true:th==='light'?false:saved?saved==='1':matchMedia('(prefers-color-scheme: dark)').matches);
route();
const clock=new THREE.Clock();
let fAcc=0,fN=0,PR=renderer.getPixelRatio();
function loop(now){const raw=clock.getDelta(),dt=Math.min(raw,.05);stepFly(now);
 fAcc+=raw;if(++fN===90){const avg=fAcc/fN;fAcc=0;fN=0;if(avg>.026&&PR>1&&!document.hidden){PR=Math.max(1,PR-.25);renderer.setPixelRatio(PR);renderer.setSize(innerWidth,innerHeight);setOffsets()}}
 if(MODE==='city'){for(const c of clouds){c.position.x+=dt*1.6;if(c.position.x>140)c.position.x=-140}stepVehicles(dt);if(selV&&follow&&!fly){const off=camera.position.clone().sub(controls.target);controls.target.lerp(selV.g.position,.12);camera.position.copy(controls.target).add(off)}stepNav(dt);controls.update();updatePins();updQ();updateVCard();renderer.render(scene,camera)}
 else{dcontrols.update();dcam.updateMatrixWorld();updatePins();renderer.render(dScene,dcam)}
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
$('loader').classList.add('done');
window.__ok=true;
}

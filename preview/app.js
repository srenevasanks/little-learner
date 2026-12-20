import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js";

const $ = (s) => document.querySelector(s);
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = $("#scene-canvas");
const progressBar = $("#progress-bar");
const stages = [...document.querySelectorAll(".chapter")];
const dots = [...document.querySelectorAll(".chapter-progress a")];
const clamp = THREE.MathUtils.clamp;
const mix = THREE.MathUtils.lerp;
const smooth = (a,b,v) => { const x = clamp((v-a)/(b-a),0,1); return x*x*(3-2*x); };
const between = (p,a,b,c,d) => smooth(a,b,p)*(1-smooth(c,d,p));
function fallback() {
  $("#render-layer").style.display = "none";
  $(".visual-fallback").style.display = "flex";
  document.querySelectorAll(".chapter-content").forEach(el => {el.style.opacity = 1;el.style.transform="none";});
}
function setupSections(){
  if(window.gsap && window.ScrollTrigger && !reduced){
    window.gsap.registerPlugin(window.ScrollTrigger);
    stages.forEach(section => {
      const node=section.querySelector(".chapter-content");
      window.gsap.fromTo(node,{opacity:.2,y:32},{opacity:1,y:0,ease:"none",scrollTrigger:{trigger:section,start:"top 82%",end:"top 39%",scrub:true}});
    });
  }else{
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(e.isIntersecting){e.target.style.opacity=1;e.target.style.transform="none";}
    }),{threshold:.08});
    document.querySelectorAll(".chapter-content").forEach(el=>io.observe(el));
  }
  const io=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(!e.isIntersecting)return;
    const n=stages.indexOf(e.target);
    dots.forEach((d,i)=>d.classList.toggle("active",i===n));
  }),{rootMargin:"-37% 0px -37% 0px"});
  stages.forEach(s=>io.observe(s));
}
setupSections();

let renderer;
try{
 if(reduced)throw new Error("Reduced motion preference");
 renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});
}catch(err){fallback();}

if(renderer){
const mobile = window.innerWidth < 700;
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1.35:1.8));
renderer.setSize(window.innerWidth,window.innerHeight,false);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.5;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(mobile?42:35,window.innerWidth/window.innerHeight,.1,180);
const hemi=new THREE.HemisphereLight(0xeaf4ff,0x424873,2.5);scene.add(hemi);
const key=new THREE.DirectionalLight(0xffe1af,3);key.position.set(-4,9,9);scene.add(key);
const rim=new THREE.PointLight(0x8ea5ff,55,28);rim.position.set(5,1,5);scene.add(rim);

function roundShape(w,h,r){
 const s=new THREE.Shape(),x=-w/2,y=-h/2;
 s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);
 s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
 s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);
 s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s;
}
function roundRect(c,x,y,w,h,r,fill){
 c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
}
const screenCanvas=document.createElement("canvas");screenCanvas.width=512;screenCanvas.height=1024;
const sc=screenCanvas.getContext("2d");
function paintHome(){
 let gradient=sc.createLinearGradient(0,0,512,1024);
 gradient.addColorStop(0,"#fffdf5");gradient.addColorStop(1,"#fdf4e5");
 sc.fillStyle=gradient;sc.fillRect(0,0,512,1024);
 sc.fillStyle="#24354b";sc.textAlign="center";sc.font="bold 37px Outfit, system-ui";sc.fillText("Little Learner",256,150);
 sc.font="22px DM Sans, system-ui";sc.fillStyle="#6d7991";sc.fillText("Learn a little. Discover a lot.",256,193);
 const data=[
  {c:"#ffe097",label:"Letters",text:"A  அ"},
  {c:"#bfe9d9",label:"Words",text:"🍎"},
  {c:"#d9d5fb",label:"Maths",text:"1 + 2"},
  {c:"#ffccc2",label:"Explore & Play",text:"★ ◉"}
 ];
 data.forEach((d,i)=>{
   const x=33+(i%2)*230,y=260+Math.floor(i/2)*245;
   roundRect(sc,x,y,215,228,33,d.c);
   sc.fillStyle="#283a52";sc.font="bold 59px Outfit, system-ui";sc.fillText(d.text,x+107,y+119);
   sc.font="bold 22px Outfit, system-ui";sc.fillText(d.label,x+107,y+180);
 });
 sc.fillStyle="#d6c9b2";sc.fillRect(140,847,232,3);
 sc.font="21px DM Sans, system-ui";sc.fillStyle="#63768a";sc.fillText("TinyFang Studios",256,914);
}
paintHome();
const phone=new THREE.Group();scene.add(phone);
const frameShape=roundShape(3.7,7.45,.43);
const frameGeo=new THREE.ExtrudeGeometry(frameShape,{depth:.24,bevelEnabled:true,bevelThickness:.055,bevelSize:.055,bevelSegments:5,curveSegments:10,steps:1});
frameGeo.translate(0,0,-.12);
const frame=new THREE.Mesh(frameGeo,new THREE.MeshPhysicalMaterial({color:0x172238,metalness:.82,roughness:.22,clearcoat:1}));phone.add(frame);
const backPlate=new THREE.Mesh(new THREE.PlaneGeometry(3.55,7.28),new THREE.MeshBasicMaterial({color:0x080e1a}));backPlate.position.z=.19;phone.add(backPlate);
const screenTex=new THREE.CanvasTexture(screenCanvas);screenTex.colorSpace=THREE.SRGBColorSpace;screenTex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
const screenMat=new THREE.MeshBasicMaterial({map:screenTex,side:THREE.DoubleSide,toneMapped:false});
const screen=new THREE.Mesh(new THREE.PlaneGeometry(3.37,7.05),screenMat);screen.position.z=.202;phone.add(screen);
const speakerMesh=new THREE.Mesh(new THREE.PlaneGeometry(.48,.048),new THREE.MeshBasicMaterial({color:0x323c50}));speakerMesh.position.set(0,3.48,.213);phone.add(speakerMesh);
const lens=new THREE.Mesh(new THREE.CircleGeometry(.044,16),new THREE.MeshBasicMaterial({color:0x51647c}));lens.position.set(.42,3.48,.214);phone.add(lens);
const edgeKey=new THREE.Mesh(new THREE.BoxGeometry(.045,.62,.08),new THREE.MeshStandardMaterial({color:0x9aa8bb,metalness:.9,roughness:.2}));edgeKey.position.set(1.92,.98,.02);phone.add(edgeKey);
phone.position.set(mobile?0:2.25,.08,0);
phone.rotation.set(-.035,-.31,.08);
const loader=new THREE.TextureLoader();
loader.load("screenshots/home.png",tex=>{
 tex.colorSpace=THREE.SRGBColorSpace;screenMat.map=tex;screenMat.needsUpdate=true;
},undefined,()=>{}); // Fallback illustration stays until real app capture is available.

function panelTexture(label,bg,fg="#27334a"){
 const c=document.createElement("canvas");c.width=420;c.height=420;const ctx=c.getContext("2d");
 ctx.clearRect(0,0,420,420);
 roundRect(ctx,15,15,390,390,74,bg);
 ctx.fillStyle=fg;ctx.textAlign="center";ctx.textBaseline="middle";
 const size=label.length>4?90:label.length>2?122:165;
 ctx.font="800 "+size+"px Outfit,system-ui";ctx.fillText(label,210,208,370);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
function makeCard(label,color,x,y,z,s=1){
 const geo=new THREE.PlaneGeometry(1.8*s,1.8*s);
 const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:panelTexture(label,color),transparent:true,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));
 m.position.set(x,y,z);m.userData.originY=y;m.userData.phase=Math.random()*6;return m;
}
function sphere(color,r,x,y,z,metal=.06){
 const m=new THREE.Mesh(new THREE.IcosahedronGeometry(r,3),new THREE.MeshStandardMaterial({color,roughness:.45,metalness:metal,transparent:true}));
 m.position.set(x,y,z);m.userData.originY=y;m.userData.phase=Math.random()*6;return m;
}
function ring(color,rad,x,y,z){
 const m=new THREE.Mesh(new THREE.TorusGeometry(rad,.10,12,66),new THREE.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.2,metalness:.1,roughness:.4,transparent:true}));
 m.position.set(x,y,z);m.userData.originY=y;m.userData.phase=Math.random()*6;return m;
}

/* Real Little Learner captures are framed as spatial panels inside the learning worlds.
   These are screenshots from the app, not reconstructed or invented UI. */
function makeImagePanel(file,x,y,z,width,height,tilt=0){
 const panel=new THREE.Group();
 const border=new THREE.Mesh(
   new THREE.PlaneGeometry(width+.16,height+.16),
   new THREE.MeshStandardMaterial({color:0xfaf1da,roughness:.36,metalness:.12,side:THREE.DoubleSide})
 );
 border.position.z=-.018;panel.add(border);
 const face=new THREE.Mesh(
   new THREE.PlaneGeometry(width,height),
   new THREE.MeshBasicMaterial({color:0xe7dfd2,side:THREE.DoubleSide,toneMapped:false})
 );
 face.position.z=.012;panel.add(face);
 panel.position.set(x,y,z);
 panel.rotation.y=tilt;
 panel.userData.originY=y;
 panel.userData.phase=x*1.7+z;
 loader.load(file,tex=>{
   tex.colorSpace=THREE.SRGBColorSpace;
   tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
   face.material.map=tex;face.material.needsUpdate=true;
 },undefined,()=>{});
 return panel;
}

const letters=new THREE.Group();scene.add(letters);
letters.add(makeCard("A","#ffd27b",-2.3,.9,0,1.32));
letters.add(makeCard("அ","#f4a4cc",.8,1.55,-.6,1.02));
letters.add(makeCard("अ","#b2e5d5",2.55,-1.0,-.4,1.1));
letters.add(makeCard("ఆ","#a3b4ff",-1.25,-1.6,.5,.86));
letters.add(ring(0xffd69a,2.65,0,0,-2.7));
letters.add(sphere(0xfc94c6,.17,3,1.9,-1));
letters.add(sphere(0xfcd27b,.21,-3.5,-1.2,-.5));

const words=new THREE.Group();scene.add(words);
const apple=sphere(0xea5264,1.06,-1.3,.25,.4);apple.scale.set(1,.94,.91);words.add(apple);
const stem=new THREE.Mesh(new THREE.CylinderGeometry(.065,.095,.55,10),new THREE.MeshStandardMaterial({color:0x4e8245,roughness:.74}));stem.position.set(-1.22,1.42,.45);stem.rotation.z=.24;words.add(stem);
const leaf=new THREE.Mesh(new THREE.SphereGeometry(.36,12,12),new THREE.MeshStandardMaterial({color:0x78c77f,roughness:.8}));leaf.position.set(-.85,1.48,.45);leaf.scale.set(1,.26,.56);words.add(leaf);
words.add(sphere(0xf5c15f,.77,1.7,1.24,-.1));
words.add(sphere(0x7fc7eb,.53,2.55,-1.45,.1));
words.add(makeCard("🍎","#ffe9bd",.5,-2,-1.4,.76));
words.add(ring(0x7bd4b4,3.0,.2,.15,-3));

const maths=new THREE.Group();scene.add(maths);
maths.add(makeCard("1","#d3dbff",-2.2,1.25,.0,1.15));
maths.add(makeCard("+","#ffd98e",.1,.4,-.1,.82));
maths.add(makeCard("2","#f8b8d7",2.2,1.45,-.3,1.09));
maths.add(makeCard("3","#b5e5d2",.3,-1.75,.8,1.12));
for(let i=0;i<5;i++){
 const q=new THREE.Mesh(new THREE.BoxGeometry(.48,.48,.48),new THREE.MeshStandardMaterial({color:[0xffcf77,0x92c9fa,0xf6a9b7][i%3],roughness:.38,metalness:.12,transparent:true}));
 q.position.set(-2.3+i*1.15,-2.8+.18*Math.sin(i),-2.5);
 q.userData.originY=q.position.y;q.userData.phase=i*.5;maths.add(q);
}
maths.add(ring(0x8eacfc,2.75,0,0,-3));
const explore=new THREE.Group();scene.add(explore);
const colors=[0xf8b6d0,0x8ad7ca,0xffd58c,0xa2b8fc];
for(let i=0;i<7;i++){
 const a=i/7*Math.PI*2,rr=2+(i%2)*.5;
 const o=i%2===0?sphere(colors[i%4],.5+(.12*(i%3)),rr*Math.cos(a),rr*Math.sin(a),-1):makeCard(["★","◆","●","▲"][i%4],["#ffe3c4","#c8eade","#dfd4fa","#ffc4c8"][i%4],rr*Math.cos(a),rr*Math.sin(a),-.4,.75);
 explore.add(o);
}
explore.add(ring(0xf4c5ec,1.4,0,0,-1.8));

/* Original emulator screenshots: Home and seven learning screens.
   Secondary promotional cards reuse Codex-created Little Learner artwork. */
letters.add(makeImagePanel("screenshots/letters_english.png",.6,.1,1.13,2.32,4.13,-.04));
letters.add(makeImagePanel("screenshots/letters_tamil.png",-2.05,-.5,-.62,1.35,2.4,.14));
letters.add(makeImagePanel("assets/letters.png",2.2,1.48,-2.3,1.9,1.15,-.14));
words.add(makeImagePanel("screenshots/words.png",.9,.05,1.15,2.4,4.27,-.07));
words.add(makeImagePanel("assets/words.png",-2.1,1.05,-1.7,2.2,1.32,.18));
maths.add(makeImagePanel("screenshots/maths.png",.6,.10,1.16,2.3,4.1,-.05));
maths.add(makeImagePanel("screenshots/numbers.png",-2.15,-.5,-.7,1.3,2.31,.12));
maths.add(makeImagePanel("assets/numbers_maths.png",2.15,1.32,-2.1,1.8,1.12,-.15));
explore.add(makeImagePanel("screenshots/explore.png",.5,.05,1.14,2.39,4.25,-.08));
explore.add(makeImagePanel("assets/explore_play.png",-2.05,1.17,-1.8,2.1,1.28,.16));

const groups=[letters,words,maths,explore];
groups.forEach(g=>g.traverse(o=>{
 if(o.isMesh){
   if(Array.isArray(o.material)){o.material=o.material.map(m=>m.clone());o.material.forEach(m=>{m.transparent=true;m.userData.originalOpacity=m.opacity;});}
   else{o.material=o.material.clone();o.material.transparent=true;o.material.userData.originalOpacity=o.material.opacity;}
   o.material.depthWrite=false;
 }
}));
phone.traverse(o=>{if(o.isMesh && o!==screen){o.material=o.material.clone();o.material.transparent=true;o.material.userData.originalOpacity=o.material.opacity;}});
screenMat.transparent=true;screenMat.userData.originalOpacity=1;

const particles=new THREE.Group();scene.add(particles);
const ballGeo=new THREE.IcosahedronGeometry(.036,1);
for(let i=0;i<(mobile?52:100);i++){
 const m=new THREE.Mesh(ballGeo,new THREE.MeshBasicMaterial({color:i%3===0?0xffd899:0xc7d9ff,transparent:true,opacity:.35,depthWrite:false}));
 m.position.set((Math.random()-.5)*17,(Math.random()-.5)*11,-6-Math.random()*18);
 m.userData.originY=m.position.y;m.userData.phase=i*.38;particles.add(m);
}

function opacity(group,a) {
 group.traverse(o=>{
   if(!o.isMesh)return;
   const mats=Array.isArray(o.material)?o.material:[o.material];
   for(const m of mats){m.opacity=(m.userData.originalOpacity??1)*a;m.visible=a>.001;}
 });
 group.visible=a>.001;
}
const keyframes=[
 {p:0,cam:[0,0,14.3],focus:[.2,0,0]},
 {p:.10,cam:[-1.4,.4,13],focus:[1.35,.1,0]},
 {p:.18,cam:[1,-.1,7.4],focus:[0,0,0]},
 {p:.26,cam:[-.95,.6,10.8],focus:[0,0,0]},
 {p:.42,cam:[1.35,-.45,11.8],focus:[0,0,0]},
 {p:.58,cam:[-1.1,1.2,10.7],focus:[0,0,0]},
 {p:.75,cam:[1.1,-.8,11],focus:[0,0,0]},
 {p:.87,cam:[-1,0,10.3],focus:[0,0,0]},
 {p:1,cam:[.25,.12,14.2],focus:[0,0,0]}
];
function cameraPose(p){
 let i=0;while(i<keyframes.length-2 && p>keyframes[i+1].p)i++;
 const a=keyframes[i],b=keyframes[i+1],t=smooth(a.p,b.p,p);
 return {cam:a.cam.map((v,k)=>mix(v,b.cam[k],t)),focus:a.focus.map((v,k)=>mix(v,b.focus[k],t))};
}
let goal=0,now=0,frame=0,mouseX=0,mouseY=0,pulse=0;
function updateProgress(){
 goal=clamp(window.scrollY/Math.max(1,document.documentElement.scrollHeight-window.innerHeight),0,1);
 progressBar.style.width=(goal*100).toFixed(2)+"%";
}
window.addEventListener("scroll",updateProgress,{passive:true});updateProgress();
window.addEventListener("pointermove",e=>{
 mouseX=(e.clientX/window.innerWidth-.5);
 mouseY=(e.clientY/window.innerHeight-.5);
},{passive:true});
window.addEventListener("pointerdown",e=>{if(!e.target.closest("a,button"))pulse=.35;},{passive:true});
function resize(){
 const w=window.innerWidth,h=window.innerHeight;
 camera.aspect=w/h;camera.fov=w<700?42:35;camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,w<700?1.35:1.8));
 renderer.setSize(w,h,false);
}
window.addEventListener("resize",resize,{passive:true});
let last=performance.now();
function render(t){
 const dt=Math.min((t-last)/1000,.05);last=t;frame+=dt;
 now=mix(now,goal,1-Math.exp(-5.2*dt));
 const pose=cameraPose(now);
 camera.position.set(...pose.cam);
 const isMobile=window.innerWidth<700;
 camera.position.x+=mouseX*(isMobile?.10:.34);
 camera.position.y-=mouseY*(isMobile?.1:.23);
 camera.lookAt(...pose.focus);
 // The phone approaches the camera, fills the frame, then becomes the letter world.
 const enter=smooth(.12,.24,now);
 const comeback=smooth(.85,.98,now);
 const phoneAlpha=1-smooth(.20,.27,now)+comeback;
 const visiblePhone=clamp(phoneAlpha,0,1);
 opacity(phone,visiblePhone);
 phone.position.x=mix(isMobile?0:2.15,0,enter)*(1-comeback)+(isMobile?0:1.8)*comeback;
 phone.position.y=.06+Math.sin(frame*.8)*.09;
 const zoom=1+3.0*smooth(.16,.235,now)*(1-smooth(.225,.28,now));
 phone.scale.setScalar(zoom*(1-comeback)+1*comeback);
 phone.rotation.y=mix(-.28,.13,enter)+.25*comeback+Math.sin(frame*.4)*.018;
 phone.rotation.z=mix(.08,-.035,enter);
 const alphas=[
  between(now,.23,.28,.35,.45),
  between(now,.37,.43,.53,.63),
  between(now,.54,.61,.70,.79),
  between(now,.71,.77,.85,.92)
 ];
 groups.forEach((g,i)=>{
  opacity(g,alphas[i]);
  g.rotation.y=Math.sin(frame*.22+i)*.08+(now-.45)*.25;
  g.rotation.z=Math.sin(frame*.16+i)*.035;
  g.position.x=isMobile?0:(i%2===0?2.05:-2.05);
  g.position.y=isMobile?1.45:0;
  g.scale.setScalar((isMobile?.62:1)*(1+pulse*.1));
  g.children.forEach((o,j)=>{
   if(o.userData.originY!==undefined)o.position.y=o.userData.originY+Math.sin(frame*(.7+(j%4)*.11)+o.userData.phase)*.09;
   if(o.geometry?.type==="BoxGeometry")o.rotation.y+=dt*.15;
  });
 });
 particles.children.forEach((o,j)=>{o.position.y=o.userData.originY+Math.sin(frame*.4+o.userData.phase)*.1;});
 pulse=Math.max(0,pulse-dt*.6);
 rim.color.setHSL(.62-(now*.22),.55,.67);
 renderer.render(scene,camera);
 if(!window.__littleLearner3dReady){window.__littleLearner3dReady=true;window.dispatchEvent(new CustomEvent("littlelearner:webglready"));}
 requestAnimationFrame(render);
}
requestAnimationFrame(render);
window.addEventListener("webglcontextlost",e=>{e.preventDefault();fallback();},{once:true});
}

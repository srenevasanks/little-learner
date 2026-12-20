(function(){
"use strict";
const root=document.documentElement;
const phone=document.querySelector(".fallback-phone");
const world=document.querySelector(".fallback-world");
const screen=document.getElementById("fallback-screen-image");
const scene=document.getElementById("fallback-scene-image");
const captions=document.getElementById("fallback-chapter");
const chapters=[...document.querySelectorAll(".chapter")];
const titles=["Welcome to Little Learner","Letters in 23 languages","A world of words","Maths & numbers","Explore & Play","Little Learner"];
const shots=["screenshots/home.png","screenshots/letters_english.png","screenshots/words.png","screenshots/maths.png","screenshots/explore.png","screenshots/home.png"];
const scenes=["assets/hero.png","assets/letters.png","assets/words.png","assets/numbers_maths.png","assets/explore_play.png","assets/hero.png"];
const all=[...new Set([...shots,...scenes])];
all.forEach(src=>{const im=new Image();im.src=src;});
let current=-1,scroll=0,req=0;
function refresh(){
 req=0;
 const center=window.innerHeight*.52;
 let n=0,dist=Infinity;
 chapters.forEach((el,i)=>{
   const b=el.getBoundingClientRect();
   const d=Math.abs((b.top+b.bottom)*.5-center);
   if(d<dist){dist=d;n=i;}
 });
 const range=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
 const progress=Math.min(1,Math.max(0,window.scrollY/range));
 const offset=window.innerWidth<700?0:1;
 const angles=[-15,19,-17,22,-16,3];
 // Local progress makes the camera orbit and push in as the user scrolls.
 const b=chapters[n].getBoundingClientRect();
 const local=Math.min(1,Math.max(0,(center-b.top)/Math.max(1,b.height)));
 const spin=angles[n]+(local-.5)*30;
 const scale=(n===0?1:n===5?.99:1.11)+(local-.5)*.12;
 const x=window.innerWidth<700?0:(n%2===0?1:-1)*16;
 phone.style.transform="translate3d("+x+"px,0,0) rotateY("+spin.toFixed(2)+"deg) rotateX("+((.5-local)*10).toFixed(2)+"deg) rotateZ("+((local-.5)*5).toFixed(2)+"deg) scale("+scale.toFixed(3)+")";
 world.style.transform="translate3d("+(Math.sin(progress*Math.PI*4)*13).toFixed(2)+"px,"+((.5-local)*18).toFixed(2)+"px,0)";
 root.style.setProperty("--scene-glow",n===1?"#ffc48a":n===2?"#f29abb":n===3?"#a9bfff":n===4?"#9df0d1":"#a8baff");
 if(current!==n){
   current=n;
   if(screen)screen.src=shots[n];
   if(scene)scene.src=scenes[n];
   if(captions)captions.textContent=titles[n];
 }
 document.querySelectorAll(".chapter-content").forEach((el,i)=>{
   const r=chapters[i].getBoundingClientRect();
   const visible=r.bottom>window.innerHeight*.13 && r.top<window.innerHeight*.87;
   if(visible){el.style.opacity="1";el.style.transform="translateY(0)";}
 });
 const bar=document.getElementById("progress-bar");
 if(bar)bar.style.width=(100*progress).toFixed(2)+"%";
}
function schedule(){if(!req)req=requestAnimationFrame(refresh);}
window.addEventListener("scroll",schedule,{passive:true});
window.addEventListener("resize",schedule,{passive:true});
window.addEventListener("load",schedule,{once:true});
window.addEventListener("littlelearner:webglready",()=>document.body.classList.add("webgl-ready"),{once:true});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",refresh,{once:true});else refresh();
})();

"use strict";
(()=>{
 const canvas=document.getElementById("playground-canvas"),ctx=canvas?.getContext("2d");
 const panel=document.getElementById("effects-panel"),toggle=document.getElementById("effects-toggle"),close=document.getElementById("effects-close"),density=document.getElementById("effects-density"),densityValue=document.getElementById("density-value"),burstButton=document.getElementById("effect-burst"),symbol=document.getElementById("effects-symbol"),state=document.getElementById("effects-state");
 if(!ctx||!panel||!toggle)return;
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
 const prefKey="ay-portfolio-effects-v1";
 let prefs={};try{prefs=JSON.parse(localStorage.getItem(prefKey)||"{}")||{};}catch{}
 let mode=reduced.matches?"off":(["snow","stars","off"].includes(prefs.mode)?prefs.mode:"snow");
 let level=[1,2,3].includes(prefs.level)?prefs.level:2;
 const modes={snow:{label:"Snow",icon:"❄"},stars:{label:"Stardust",icon:"✦"},off:{label:"Off",icon:"◌"}};
 let w=0,h=0,dpr=1,frame=0,last=0,particles=[],bursts=[],pointer={x:-9999,y:-9999,active:false,t:0};
 const rand=(a,b)=>a+Math.random()*(b-a);
 function save(){try{localStorage.setItem(prefKey,JSON.stringify({mode,level}));}catch{}}
 function resize(){
   w=window.innerWidth;h=window.innerHeight;dpr=Math.min(window.devicePixelRatio||1,1.75);
   canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));ctx.setTransform(dpr,0,0,dpr,0,0);
   syncParticles();
 }
 function count(){const base=Math.min(92,Math.max(17,Math.round(w*h/19000)));return Math.round(base*([.6,1,1.6][level-1]));}
 function makeParticle(first){
   if(mode==="stars")return{x:rand(0,w),y:rand(0,h),vx:rand(-.19,.19),vy:rand(-.17,.17),radius:rand(.65,1.9),phase:rand(0,Math.PI*2),alpha:rand(.3,.65),variant:Math.random(),angle:rand(0,Math.PI*2)};
   return{x:rand(0,w),y:first?rand(0,h):rand(-65,-8),vx:rand(-.25,.25),vy:rand(.28,.82),radius:rand(.75,2.35),phase:rand(0,Math.PI*2),alpha:rand(.32,.74),variant:Math.random(),angle:rand(0,Math.PI*2)};
 }
 function syncParticles(){if(mode==="off"){particles=[];return;}const n=count();while(particles.length<n)particles.push(makeParticle(true));if(particles.length>n)particles.length=n;}
 function flake(x,y,r,a,angle){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.strokeStyle="rgba(220,235,255,"+a+")";ctx.lineWidth=.72;ctx.lineCap="round";ctx.beginPath();for(let i=0;i<6;i++){let t=i*Math.PI/3;let ex=Math.cos(t)*r,ey=Math.sin(t)*r;ctx.moveTo(0,0);ctx.lineTo(ex,ey);for(let s of [-1,1]){const q=t+s*2*Math.PI/3;ctx.moveTo(Math.cos(t)*r*.62,Math.sin(t)*r*.62);ctx.lineTo(Math.cos(t)*r*.62+Math.cos(q)*r*.34,Math.sin(t)*r*.62+Math.sin(q)*r*.34);}}ctx.stroke();ctx.restore();}
 function star(x,y,r,a){ctx.fillStyle="rgba(194,182,255,"+a+")";ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x+r*.25,y-r*.25,x+r,y);ctx.quadraticCurveTo(x+r*.25,y+r*.25,x,y+r);ctx.quadraticCurveTo(x-r*.25,y+r*.25,x-r,y);ctx.quadraticCurveTo(x-r*.25,y-r*.25,x,y-r);ctx.fill();}
 function dot(x,y,r,a,blue=false){ctx.fillStyle=(blue?"rgba(155,211,255,":"rgba(240,242,255,")+a+")";ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
 function draw(now){
   frame=0;if(mode==="off"||document.hidden)return;
   const dt=last?Math.min(2.2,(now-last)/16.667):1;last=now;
   ctx.clearRect(0,0,w,h);
   const active=pointer.active&&now-pointer.t<1900;
   for(let i=0;i<particles.length;i++){
     const p=particles[i];
     p.phase+=.014*dt;
     let dx=0,dy=0;
     if(active){let x=p.x-pointer.x,y=p.y-pointer.y,dist=Math.hypot(x,y);if(dist<125&&dist>1){let strength=(1-dist/125)*2.4;dx=x/dist*strength;dy=y/dist*strength;if(mode==="stars"){dx-=y/dist*strength*.45;dy+=x/dist*strength*.45;}}}
     p.x+=(p.vx+Math.sin(p.phase)*.21+dx)*dt;p.y+=(p.vy+dy)*dt;p.angle+=.005*dt;
     if(mode==="snow"){
       if(p.y>h+12){particles[i]=makeParticle(false);continue;}
       if(p.y<-100)p.y=h;if(p.x>w+12)p.x=-12;if(p.x<-12)p.x=w+12;
       if(p.variant>.91)flake(p.x,p.y,p.radius*2.6,p.alpha*.75,p.angle);else dot(p.x,p.y,p.radius,p.alpha*(.83+Math.sin(p.phase)*.17));
     }else{
       if(p.x>w+12)p.x=-12;if(p.x<-12)p.x=w+12;if(p.y>h+12)p.y=-12;if(p.y<-12)p.y=h+12;
       const alpha=p.alpha*(.65+.35*Math.sin(p.phase));
       p.variant>.8?star(p.x,p.y,p.radius*2.7,alpha):dot(p.x,p.y,p.radius,alpha,true);
       if(active&&Math.hypot(p.x-pointer.x,p.y-pointer.y)<100){ctx.strokeStyle="rgba(155,178,240,.10)";ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(pointer.x,pointer.y);ctx.stroke();}
     }
   }
   for(let i=bursts.length-1;i>=0;i--){
     const p=bursts[i];p.life-=dt;if(p.life<=0){bursts.splice(i,1);continue;}
     p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.965,dt);p.vy=p.vy*Math.pow(.965,dt)+(p.type==="snow"?.027:0)*dt;
     const a=Math.min(1,p.life/p.max);
     if(p.type==="stars")star(p.x,p.y,p.r*(.55+a),a*.9);else if(p.variant>.7)flake(p.x,p.y,p.r*1.6,a*.85,p.angle+=.05*dt);else dot(p.x,p.y,p.r,a*.86);
   }
   frame=requestAnimationFrame(draw);
 }
 function start(){if(!frame&&mode!=="off"&&!document.hidden){last=0;frame=requestAnimationFrame(draw);}}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;ctx.clearRect(0,0,w,h);}
 function updateControls(){for(const b of panel.querySelectorAll("[data-effect]"))b.setAttribute("aria-pressed",String(b.dataset.effect===mode));symbol.textContent=modes[mode].icon;state.textContent=modes[mode].label;density.value=String(level);densityValue.value=["Light","Medium","High"][level-1];densityValue.textContent=densityValue.value;density.disabled=mode==="off";burstButton.disabled=mode==="off";canvas.hidden=mode==="off";}
 function setMode(next){mode=next;particles=[];bursts=[];stop();updateControls();syncParticles();save();start();}
 function burst(x,y){if(mode==="off")return;let n=level===3?48:level===2?35:24;for(let i=0;i<n;i++){let t=rand(0,Math.PI*2),speed=rand(1.3,6.3),life=rand(26,58);bursts.push({x,y,vx:Math.cos(t)*speed,vy:Math.sin(t)*speed,r:rand(1.3,3.5),life,max:life,type:mode,variant:Math.random(),angle:t});}if(bursts.length>240)bursts.splice(0,bursts.length-240);start();}
 function setOpen(open){panel.hidden=!open;toggle.setAttribute("aria-expanded",String(open));}
 toggle.addEventListener("click",()=>setOpen(panel.hidden));close.addEventListener("click",()=>{setOpen(false);toggle.focus();});
 for(const b of panel.querySelectorAll("[data-effect]"))b.addEventListener("click",()=>setMode(b.dataset.effect));
 density.addEventListener("input",()=>{level=Number(density.value);updateControls();syncParticles();save();});
 burstButton.addEventListener("click",()=>{let x=w*.5,y=h*.42;const rect=panel.getBoundingClientRect();if(x>=rect.left&&y>=rect.top)x=Math.max(40,rect.left-45);burst(x,y);});
 document.addEventListener("pointermove",e=>{if(e.pointerType==="touch")return;pointer={x:e.clientX,y:e.clientY,active:true,t:performance.now()};},{passive:true});
 document.addEventListener("pointerdown",e=>{if(e.button!==0||e.target.closest("button,a,input,label,select,textarea,dialog,.playground"))return;const selection=window.getSelection();if(selection&&selection.toString())return;burst(e.clientX,e.clientY);},{passive:true});
 document.addEventListener("pointerout",e=>{if(!e.relatedTarget)pointer.active=false;},{passive:true});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){setOpen(false);toggle.focus();}});
 window.addEventListener("resize",resize,{passive:true});
 document.addEventListener("visibilitychange",()=>{document.hidden?stop():start();});
 reduced.addEventListener?.("change",e=>{if(e.matches)setMode("off");});
 resize();updateControls();start();
})();

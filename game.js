(() => {
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const W=960,H=540,overlay=document.getElementById('overlay'),startBtn=document.getElementById('start');
const keys={};let state='title',last=0,elapsed=0,score=0,shots=0,flash=0,toast='',toastTime=0;
const floorY=430,gravity=1750;
const player={x:105,y:0,vx:0,vy:0,w:62,h:54,onGround:true,face:1};
const cat={x:700,y:0,vx:95,vy:0,w:42,h:36,onGround:true,dir:-1,think:0};
const platforms=[{x:0,y:430,w:960,h:110},{x:180,y:350,w:140,h:18},{x:420,y:300,w:150,h:18},{x:680,y:355,w:125,h:18}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)};
function reset(){elapsed=0;score=0;shots=0;player.x=90;player.y=370;player.vx=player.vy=0;player.onGround=false;cat.x=760;cat.y=394;cat.vx=-90;cat.vy=0;cat.dir=-1;cat.onGround=false;state='play';overlay.classList.add('hidden')}
function drawBackground(){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#172d2b');g.addColorStop(.7,'#344b3c');g.addColorStop(1,'#19251e');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // distant city
 for(let i=0;i<18;i++){let x=i*58-15,h=95+(i*37%95);rect(x,270-h,44,h,'#20372e');for(let yy=285-h;yy<265;yy+=19)for(let xx=x+9;xx<x+38;xx+=16)rect(xx,yy,5,7,'#89966a')}
 // moon and clouds
 ctx.fillStyle='#d4dbad';ctx.beginPath();ctx.arc(810,93,31,0,Math.PI*2);ctx.fill();rect(765,65,35,5,'#253a31');rect(825,113,28,5,'#253a31');
}
function drawPlatforms(){
 for(const p of platforms){rect(p.x,p.y,p.w,p.h,'#18231e');rect(p.x,p.y,p.w,5,'#c3cc91');rect(p.x,p.y+7,p.w,p.h-7,'#394b3d');for(let x=p.x+10;x<p.x+p.w;x+=28)rect(x,p.y+10,13,3,'#68755a')}
 // rooftop antennas
 rect(80,392,5,38,'#b1b98b');rect(72,393,21,3,'#b1b98b');rect(550,263,4,37,'#b1b98b');rect(542,263,20,3,'#b1b98b');
}
function drawCamera(x,y,face=1){
 ctx.save();ctx.translate(x+31,y+27);ctx.scale(face,1);
 // little legs
 rect(-17,22,8,9,'#d6d9bf');rect(9,22,8,9,'#d6d9bf');rect(-20,29,12,4,'#151b18');rect(8,29,12,4,'#151b18');
 // arms
 rect(-29,-4,9,5,'#d6d9bf');rect(20,-4,9,5,'#d6d9bf');
 // Leica body, silhouette
 rect(-27,-19,54,39,'#101412');rect(-23,-16,46,32,'#232c27');rect(-20,-20,13,5,'#0a0d0b');rect(8,-20,11,5,'#0a0d0b');
 // top plate and controls
 rect(-25,-18,50,7,'#090d0b');rect(-13,-23,12,5,'#b4b99b');rect(16,-23,6,5,'#c2c6a5');
 // lens
 ctx.fillStyle='#080d0c';ctx.beginPath();ctx.arc(1,1,15,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#aeb69a';ctx.lineWidth=3;ctx.stroke();ctx.fillStyle='#536f66';ctx.beginPath();ctx.arc(1,1,8,0,Math.PI*2);ctx.fill();ctx.fillStyle='#c1d5ae';ctx.beginPath();ctx.arc(-2,-2,3,0,Math.PI*2);ctx.fill();
 // red Leica dot
 rect(-22,-7,4,4,'#e34f45');ctx.fillStyle='#d7ddc3';ctx.font='bold 6px monospace';ctx.fillText('LEICA',-22,13);
 ctx.restore();
}
function drawCat(x,y,dir=1){
 ctx.save();ctx.translate(x+21,y+18);ctx.scale(dir,1);
 // tail
 ctx.strokeStyle='#111715';ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-16,6);ctx.quadraticCurveTo(-31,-8,-24,-18);ctx.stroke();
 // body
 ctx.fillStyle='#101513';ctx.beginPath();ctx.ellipse(0,7,19,11,0,0,Math.PI*2);ctx.fill();
 // legs
 rect(-12,13,6,8,'#101513');rect(7,13,6,8,'#101513');
 // head and ears
 ctx.fillStyle='#101513';ctx.beginPath();ctx.arc(13,-5,11,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(5,-12);ctx.lineTo(6,-25);ctx.lineTo(15,-15);ctx.fill();ctx.beginPath();ctx.moveTo(15,-15);ctx.lineTo(23,-25);ctx.lineTo(24,-10);ctx.fill();
 // tuxedo patch and face
 ctx.fillStyle='#f0f0dc';ctx.beginPath();ctx.ellipse(4,8,6,8,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#f0f0dc';ctx.fillRect(7,-9,12,5);ctx.fillStyle='#c8ed75';ctx.fillRect(12,-7,2,2);ctx.fillRect(19,-7,2,2);
 ctx.restore();
}
function drawHUD(){
 rect(16,14,928,43,'#0b1511cc');ctx.fillStyle='#e6ebd2';ctx.font='bold 18px monospace';ctx.fillText('CAT CHASE',29,42);
 ctx.font='12px monospace';ctx.fillStyle='#c4ef73';ctx.fillText('TIME',650,31);ctx.fillStyle='#f0efd9';ctx.fillText(Math.max(0,60-elapsed).toFixed(1)+'s',700,31);
 ctx.fillStyle='#c4ef73';ctx.fillText('SCORE',790,31);ctx.fillStyle='#f0efd9';ctx.fillText(String(score).padStart(4,'0'),860,31);
 // escape bar
 rect(650,39,270,5,'#435448');rect(650,39,270*clamp(elapsed/60,0,1),5,'#e65b4f');
}
function draw(){
 drawBackground();drawPlatforms();
 // decorative roof detail
 rect(0,425,960,5,'#c4cd96');rect(0,435,960,105,'#29382d');for(let x=0;x<960;x+=48)rect(x,465,25,2,'#40503d');
 drawCat(cat.x,cat.y,cat.dir);drawCamera(player.x,player.y,player.face);drawHUD();
 if(flash>0){rect(0,0,W,H,'#f6f7df');}
 if(toastTime>0){ctx.fillStyle='#f2f2d9';ctx.font='bold 18px monospace';ctx.textAlign='center';ctx.fillText(toast,W/2,95);ctx.textAlign='left'}
 if(state==='win'||state==='lose'){ctx.fillStyle='#0b1511df';ctx.fillRect(0,0,W,H);ctx.textAlign='center';ctx.fillStyle=state==='win'?'#d5f27c':'#f07868';ctx.font='900 58px sans-serif';ctx.fillText(state==='win'?'NICE SHOT!':'THE CAT ESCAPED',W/2,220);ctx.fillStyle='#f1f1dc';ctx.font='18px monospace';ctx.fillText('SCORE  '+score+'   ·   PHOTOS  '+shots,W/2,270);ctx.font='14px monospace';ctx.fillText('PRESS ENTER TO PLAY AGAIN',W/2,330);ctx.textAlign='left'}
}
function land(entity,oldY){
 entity.onGround=false;
 for(const p of platforms){if(entity.vy>=0 && oldY+entity.h<=p.y+3 && entity.y+entity.h>=p.y && entity.x+entity.w>p.x && entity.x<p.x+p.w){entity.y=p.y-entity.h;entity.vy=0;entity.onGround=true}}
}
function shoot(){
 if(state!=='play'||flash>0)return;shots++;flash=.12;
 const dx=Math.abs((player.x+31)-(cat.x+21)),dy=Math.abs((player.y+18)-(cat.y+10));
 const aligned=dx<125&&dy<95;
 if(aligned){const quality=Math.max(1,Math.round(100-(dx*.35+dy*.25)));score+=quality;toast='CLICK!  '+quality+' POINTS';toastTime=1.3;if(quality>60){state='win';toast='';}}
 else{toast='MISSED FRAME';toastTime=.8}
}
function update(dt){
 if(state!=='play')return;elapsed+=dt;if(elapsed>=60){state='lose';return}
 const oldY=player.y;const move=(keys.ArrowRight||keys.d?1:0)-(keys.ArrowLeft||keys.a?1:0);
 player.vx=move*245;if(move)player.face=move;player.x=clamp(player.x+player.vx*dt,0,W-player.w);
 if((keys[' ']||keys.ArrowUp||keys.w)&&player.onGround){player.vy=-650;player.onGround=false}
 player.vy+=gravity*dt;player.y+=player.vy*dt;land(player,oldY);
 const cold=cat.y;cat.think-=dt;
 if(cat.think<=0){cat.think=.6+Math.random()*1.2;cat.dir=(Math.random()<.25?-1:Math.sign((player.x-cat.x))||cat.dir)}
 cat.vx=cat.dir*(90+Math.min(elapsed,30)*2);cat.x+=cat.vx*dt;if(cat.x<10||cat.x>W-55)cat.dir*=-1;
 cat.vy+=gravity*dt;cat.y+=cat.vy*dt;land(cat,cold);
 // cat occasionally jumps between rooftops
 if(cat.onGround && Math.random()<dt*.7 && Math.abs(player.x-cat.x)<260){cat.vy=-500;cat.onGround=false}
 if(flash>0)flash=Math.max(0,flash-dt);if(toastTime>0)toastTime-=dt;
}
function loop(t){const dt=Math.min((t-last)/1000||0,.033);last=t;if(state==='play')update(dt);draw();requestAnimationFrame(loop)}
startBtn.addEventListener('click',reset);
window.addEventListener('keydown',e=>{if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();keys[e.key]=true;if(e.key.toLowerCase()==='x')shoot();if(e.key==='Enter'&&(state==='win'||state==='lose'))reset()});
window.addEventListener('keyup',e=>keys[e.key]=false);
canvas.addEventListener('pointerdown',()=>{if(state==='play')shoot()});
requestAnimationFrame(loop);
})();
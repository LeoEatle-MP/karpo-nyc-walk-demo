// Continuous doorway entry and human-scale first-person walking in one cafe.
window.makeCafeWalk=function({T,camera,renderer,door,reduced,note}){
 const $=id=>document.getElementById(id),position=new T.Vector3(1.05,1.75,1.8),keys={};
 let active=false,entry=null,yaw=0,pitch=0,aim=null,lastShadowAngle=0,step=0,previousNow=performance.now(),seat=null,route=null;
 const blocked=()=>!$('reference-dialog').hidden||!$('action-dialog').hidden;
 const pad=$('walk-pad');
 const smooth=t=>t*t*(3-2*t);
 const eyeHeight=z=>1.75+.31*T.MathUtils.clamp((-z-2.35)/.85,0,1);
 function canWalk(x,z,planning=false){
  if(x< -5.7||x>5.7||z< -8||z>5.8)return false;
  if(z< -3.15&&(x< -3.65||x>3.65))return false;
  if(z< -2.48&&z> -3.55&&(x<.5||x>1.66||(!planning&&door.rotation.y<.8)))return false;
  if(z< -6.5&&z> -7.95&&x> -3.55&&x<.52)return false;
  if(z< -7.13&&x> .95&&x<3.72)return false;
  for(const [cx,cz,r] of [[2.3,-6.7,.72],[2.3,-5.9,.4],[-2.15,-.82,.76],[2.75,.6,.76],[-3.85,-1.87,.5],[3.85,-2.05,.5]])if(Math.hypot(x-cx,z-cz)<r)return false;
  return true;
 }
 function lookAt(target,instant=false){
  const dx=position.x-target.x,dz=position.z-target.z;
  const next={yaw:Math.atan2(dx,dz),pitch:Math.atan2(target.y-position.y,Math.hypot(dx,dz))};
  if(instant){yaw=next.yaw;pitch=next.pitch;aim=null;}else aim=next;
 }
 function finish(){entry=null;position.set(1.05,2.06,-4.6);camera.position.copy(position);lookAt(new T.Vector3(-1.3,1.65,-7.1),true);note.textContent=innerWidth<700?'已经进店 · 拖动转头，按住方向键走动':'已经进店 · WASD 走动，拖动转头 · 可以走回门外';}
 function start(){
  if(active)return;
  active=true;document.body.classList.add('walking','exploring');
  position.copy(camera.position);camera.rotation.order='YXZ';const direction=camera.getWorldDirection(new T.Vector3());yaw=Math.atan2(-direction.x,-direction.z);pitch=Math.asin(T.MathUtils.clamp(direction.y,-1,1));
  const start=position.clone(),staging=new T.Vector3(1.05,1.75,-1.25),end=new T.Vector3(1.05,2.06,-4.6);
  entry={start,staging,end,startTime:performance.now(),duration:T.MathUtils.clamp(start.distanceTo(staging)/2.7*1000+1800,3500,6500)};
  note.textContent='走向门口…';if(reduced.matches){door.rotation.y=1.36;finish();}
 }
 function sitAt(point,target,chair){
  if(!active||entry||seat)return false;
  seat={origin:position.clone(),start:position.clone(),point:point.clone(),target:target.clone(),chair,time:performance.now()};
  Object.keys(keys).forEach(k=>delete keys[k]);lookAt(target);note.textContent='坐下了 · 点桌上的杯子可以拿起';return true;
 }
 function stand(){if(!seat)return;position.copy(seat.origin);seat=null;position.y=eyeHeight(position.z);note.textContent='站起来了 · WASD 或方向键走动';}
 function approach(destination,target,onArrival){
   if(!active||entry)return false;if(seat)stand();route=null;
   const size=.2,key=(x,z)=>x+','+z,start=[Math.round(position.x/size),Math.round(position.z/size)],goal=[Math.round(destination.x/size),Math.round(destination.z/size)],queue=[start],parents=new Map([[key(...start),null]]);let end=null;
   for(let i=0;i<queue.length&&i<10000;i++){const cell=queue[i];if(Math.hypot(cell[0]-goal[0],cell[1]-goal[1])<1.5){end=cell;break;}for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const next=[cell[0]+dx,cell[1]+dz],id=key(...next);if(parents.has(id)||!canWalk(next[0]*size,next[1]*size,true))continue;parents.set(id,cell);queue.push(next);}}
   if(!end){note.textContent='这里暂时走不过去，请先回到店内再试。';return false;}
   const points=[];for(let cell=end;cell;cell=parents.get(key(...cell)))points.unshift(new T.Vector3(cell[0]*size,0,cell[1]*size));points.shift();route={points,target:target.clone(),onArrival};Object.keys(keys).forEach(k=>delete keys[k]);return true;
  }
  function stop(){route=null;seat=null;active=false;entry=null;aim=null;Object.keys(keys).forEach(k=>delete keys[k]);document.body.classList.remove('walking');pad.hidden=true;}
 function turn(dx,dy){if(!active||entry)return;yaw-=dx*.0035;pitch=T.MathUtils.clamp(pitch-dy*.003,-1.05,.8);aim=null;}
 function update(now,dt){
  const elapsed=Math.max(0,now-previousNow);previousNow=now;if(entry&&blocked())entry.startTime+=elapsed;
  $('inside-zones').hidden=!active||!!entry;
  const opening=!!(active&&((entry&&(now-entry.startTime)/entry.duration>.35)||(!entry&&Math.hypot(position.x-1.05,position.z+2.78)<2.8)));
  door.rotation.y=T.MathUtils.lerp(door.rotation.y,opening?1.36:0,reduced.matches?1:Math.min(1,dt*5));
  if(Math.abs(door.rotation.y-lastShadowAngle)>.17){renderer.shadowMap.needsUpdate=true;lastShadowAngle=door.rotation.y;}
  pad.hidden=!active||innerWidth>700||blocked()||!!entry||!!seat;
  if(!active)return false;
  if(entry){
   const progress=T.MathUtils.clamp((now-entry.startTime)/entry.duration,0,1);
   if(progress<.67)position.lerpVectors(entry.start,entry.staging,smooth(progress/.67));else position.lerpVectors(entry.staging,entry.end,smooth((progress-.67)/.33));
   lookAt(progress<.85?new T.Vector3(1.05,1.75,-5.2):new T.Vector3(-1.3,1.65,-7.1),true);
   note.textContent=progress<.35?'走向门口…':progress<.67?'推开门，进去坐坐…':'跨过门槛，走进咖啡馆…';
   if(progress>=1)finish();
  }else if(!blocked()){
   if(route){const next=route.points[0];if(next){const dx=next.x-position.x,dz=next.z-position.z,length=Math.hypot(dx,dz),travel=Math.min(length,1.8*dt);position.x+=dx/(length||1)*travel;position.z+=dz/(length||1)*travel;lookAt(route.target);if(length<.06)route.points.shift();}else{const arrived=route;route=null;lookAt(arrived.target,reduced.matches);arrived.onArrival();}}
    if(seat){position.lerpVectors(seat.start,seat.point,reduced.matches?1:smooth(T.MathUtils.clamp((now-seat.time)/500,0,1)));if(now-seat.time<600)lookAt(seat.target,reduced.matches);}
   let f=Number(!!(keys.KeyW||keys.ArrowUp))-Number(!!(keys.KeyS||keys.ArrowDown)),s=Number(!!(keys.KeyD||keys.ArrowRight))-Number(!!(keys.KeyA||keys.ArrowLeft));
   if(seat){f=0;s=0;}
   const norm=Math.hypot(f,s)||1,speed=keys.ShiftLeft?2.3:1.55,dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed*dt/norm,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed*dt/norm;
   if(canWalk(position.x+dx,position.z))position.x+=dx;if(canWalk(position.x,position.z+dz))position.z+=dz;
   step+=(f||s)?dt*10:0;if(!seat)position.y=eyeHeight(position.z);
   if(aim){const delta=Math.atan2(Math.sin(aim.yaw-yaw),Math.cos(aim.yaw-yaw));const blend=reduced.matches?1:Math.min(1,dt*6);yaw+=delta*blend;pitch+=(aim.pitch-pitch)*blend;if(Math.abs(delta)<.005&&Math.abs(pitch-aim.pitch)<.005)aim=null;}
  }
  camera.position.copy(position);if(!entry&&!reduced.matches&&(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD))camera.position.y+=Math.sin(step)*.015;
  camera.rotation.set(pitch,yaw,0,'YXZ');return true;
 }
 window.addEventListener('keydown',event=>{if(!active||blocked()||(event.target instanceof Element&&event.target.closest('input,textarea,[contenteditable]')))return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft'].includes(event.code)){event.preventDefault();route=null;keys[event.code]=true;aim=null;}});
 window.addEventListener('keyup',event=>delete keys[event.code]);window.addEventListener('blur',()=>Object.keys(keys).forEach(k=>delete keys[k]));
 pad.querySelectorAll('button').forEach(button=>{button.onpointerdown=event=>{keys[button.dataset.key]=true;route=null;aim=null;button.setPointerCapture(event.pointerId);};button.onpointerup=button.onpointercancel=()=>delete keys[button.dataset.key];});
 function cancelApproach(){if(!route)return;route=null;aim=null;Object.keys(keys).forEach(k=>delete keys[k]);note.textContent='停下来了 · 可以自由走动，或重新选择互动';}
  return {start,stop,turn,update,lookAt,canWalk,sitAt,stand,approach,cancelApproach,get active(){return active;},get chair(){return seat?.chair;},get seatOrigin(){return seat?.origin;},getState:()=>({active,entering:!!entry,approaching:!!route,seated:!!seat,position:position.toArray(),yaw,pitch,doorAngle:door.rotation.y})};
};

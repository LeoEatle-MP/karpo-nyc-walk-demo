// One physical cup follows the guest. Its home saucer never leaves the counter.
window.makeCafeInteractions=function({T,scene,camera,objects,walk,reduced,fill,renderer,onEnter,note}){
 const $=id=>document.getElementById(id),dialog=$('action-dialog'),V=T.Vector3;
 const roots=[];objects.traverse(o=>{if(o.userData.action)roots.push(o);});
 const byKind=kind=>roots.find(o=>o.userData.action===kind);
 const counter=roots.find(o=>o.userData.role==='pickup'),rests=roots.filter(o=>o.userData.action==='rest');
 const drinks={espresso:'浓缩咖啡',cappuccino:'卡布奇诺',latte:'拿铁'};
 const labels={cup:'拿起咖啡',chair:'坐下',bench:'坐下',machine:'点咖啡',menu:'看菜单',rest:'放到桌上'};
 const ray=new T.Raycaster(),pointer=new T.Vector2(),world=new V();
 let carried=null,parked=null,transfer=null,sipTime=null,focus=null,lastFocus=-Infinity;
 let brewing=null,ready=false,selected='cappuccino',returnFocus=null,quiet=false;
 const blocked=()=>!dialog.hidden||!$('reference-dialog').hidden;
 const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
 const announce=value=>{note.textContent=value;};
 const invalidate=()=>{lastFocus=-Infinity;renderer.shadowMap.needsUpdate=true;};
 scene.add(camera);
 function nearestRest(chair){
  const p=chair.getWorldPosition(new V());
  return rests.reduce((a,b)=>a.position.distanceToSquared(p)<b.position.distanceToSquared(p)?a:b);
 }
 function available(root){
  if(!walk.active)return root.userData.action==='door';
  if(blocked()||brewing||transfer||sipTime!==null)return false;
  switch(root.userData.action){
   case 'door':return false;
   case 'cup':return !carried&&(!parked||root===parked.cup);
   case 'rest':return !!carried&&!!walk.chair&&nearestRest(walk.chair)===root;
   case 'chair':case 'bench':return !walk.chair;
   default:return !carried&&!parked;
  }
 }
 function pick(x,y){
  pointer.set(x/innerWidth*2-1,-y/innerHeight*2+1);ray.setFromCamera(pointer,camera);
  const targets=roots.filter(available);
  for(const hit of ray.intersectObjects(targets,true)){
   let root=hit.object;while(root&&!root.userData.action)root=root.parent;
   if(!root)continue;
   const action=root.userData.action;
   if(hit.distance<=(action==='door'?20:['machine','menu'].includes(action)?4.5:3.2))return root;
  }
  let closest=null,best=innerWidth<700?30:18;
  for(const root of targets){
   if(root.userData.action!=='cup')continue;
   root.getWorldPosition(world);if(camera.position.distanceTo(world)>3.2)continue;
   world.y+=.07;world.project(camera);if(Math.abs(world.z)>1)continue;
   const d=Math.hypot((world.x+1)*innerWidth/2-x,(1-world.y)*innerHeight/2-y);
   if(d<best){best=d;closest=root;}
  }
  return closest;
 }
 function openMenu(){returnFocus=document.activeElement;dialog.hidden=false;$('close-action').focus();}
 function closeMenu(){dialog.hidden=true;returnFocus?.focus();}
 $('close-action').onclick=closeMenu;
 dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){closeMenu();return;}if(event.key!=='Tab')return;const nodes=[...dialog.querySelectorAll('button:not(:disabled)')],first=nodes[0],last=nodes.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}});
 for(const button of dialog.querySelectorAll('[data-drink]'))button.onclick=()=>{selected=button.dataset.drink;dialog.querySelectorAll('[data-drink]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));};
 const steamCanvas=document.createElement('canvas');steamCanvas.width=steamCanvas.height=64;const ctx=steamCanvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,1,32,32,31);gradient.addColorStop(0,'#fff9');gradient.addColorStop(1,'#fff0');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);const steamTexture=new T.CanvasTexture(steamCanvas),steam=[];
 for(let i=0;i<5;i++){const sprite=new T.Sprite(new T.SpriteMaterial({map:steamTexture,transparent:true,depthWrite:false,opacity:0}));sprite.scale.set(.18,.25,1);sprite.visible=false;scene.add(sprite);steam.push(sprite);}

 $('brew-drink').onclick=()=>{
  if(brewing||carried||parked)return;
  ready=false;brewing={time:performance.now(),drink:selected};closeMenu();
  $('brew-progress').hidden=false;$('brew-progress').value=0;text('brew-message','正在做'+drinks[selected]+'…');
 };
 function updateBrew(now){
  const progress=T.MathUtils.clamp((now-brewing.time)/3000,0,1);
  $('brew-progress').value=Math.round(progress*100);
  steam.forEach((sprite,i)=>{
   const t=(progress*2+i*.2)%1;sprite.visible=!reduced.matches;
   sprite.position.set(-2.2+Math.sin(now*.002+i)*.045,1.9+t*.5,-7.08);sprite.material.opacity=Math.sin(t*Math.PI)*.34;
  });
  if(progress<1)return;
  const {drink}=brewing;
  Object.assign(counter.userData,{sips:3,drink});fill(counter);
  brewing=null;ready=true;steam.forEach(s=>s.visible=false);$('brew-progress').hidden=true;
  text('brew-message',drinks[drink]+'好了，来取杯吧');invalidate();
 }
 function handPosition(){
  const halfWidth=.53*Math.tan(camera.fov*Math.PI/360)*camera.aspect;
  return new V(Math.min(.195,halfWidth*.39),-.205,-.53);
 }
 // Reparent with world transforms intact, then ease into the destination frame.
 function moveCup(cup,parent,position,scale,rotation){
  parent.attach(cup);
  transfer={cup,start:performance.now(),from:cup.position.clone(),size:cup.scale.x,orientation:cup.quaternion.clone(),position,scale,rotation};
  invalidate();
 }
 function updateTransfer(now){
  const {cup,start,from,size,orientation,position,scale,rotation}=transfer;
  const t=reduced.matches?1:T.MathUtils.clamp((now-start)/430,0,1),u=t*t*(3-2*t);
  cup.position.lerpVectors(from,position,u);cup.position.y+=.062*Math.sin(t*Math.PI);
  cup.quaternion.slerpQuaternions(orientation,rotation,u);cup.scale.setScalar(T.MathUtils.lerp(size,scale,u));
  if(t===1){transfer=null;invalidate();}
 }
 const handRotation=new T.Quaternion().setFromEuler(new T.Euler(.12,-.25,0));
 function takeCup(cup){
  if(carried||transfer||(parked&&parked.cup!==cup))return;
  carried=parked||{cup,home:cup.position.clone(),scale:cup.scale.x,rotation:cup.quaternion.clone()};parked=null;
  if(cup===counter)ready=false;
  cup.traverse(o=>{if(o.isMesh)o.castShadow=false;});
  moveCup(cup,camera,handPosition(),.91,handRotation);
  announce('拿起了'+drinks[cup.userData.drink]);
 }
 function setDown(){
  if(!carried||!walk.chair||transfer||sipTime!==null)return;
  const rest=nearestRest(walk.chair),{cup}=carried;
  parked={...carried,rest,chair:walk.chair,origin:walk.seatOrigin.clone()};carried=null;
  cup.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  moveCup(cup,objects,rest.position,rest.scale.x,rest.quaternion);
  announce('杯子放在面前了，点杯子就能拿起来。');
 }
 function returnHome(){
  const item=carried||parked;if(!item)return;
  const {cup,home,scale,rotation}=item;
  objects.add(cup);cup.position.copy(home);cup.quaternion.copy(rotation);cup.scale.setScalar(scale);
  cup.traverse(o=>{if(o.isMesh)o.castShadow=true;});fill(cup);
  carried=parked=transfer=sipTime=null;invalidate();announce('杯子已归还。');
 }
 function sip(){
  if(!carried||transfer||sipTime!==null||!carried.cup.userData.sips)return;
  carried.cup.userData.sips--;sipTime=performance.now();
 }
 function updateHand(now){
  const {cup}=carried,p=handPosition();
  const t=sipTime===null||reduced.matches?1:T.MathUtils.clamp((now-sipTime)/1050,0,1),lift=Math.sin(t*Math.PI);
  cup.position.set(p.x*(1-lift*.87),p.y+lift*.113,p.z+lift*.31);cup.rotation.set(.12+lift*.42,-.25,0);
  if(sipTime!==null&&t>=1){fill(cup);sipTime=null;}
 }
 function sit(chair){
  const point=chair.getWorldPosition(new V()),rest=nearestRest(chair);
  if(chair.userData.action==='bench')point.set(2.35,1.69,-7.6);else point.y+=1.33;
  const target=rest.position.clone();target.y+=.11;
  if(rest.position.z< -5)target.set(2.30,1.32,-6.76);
  walk.sitAt(point,target,chair);
  $('inside-seat').setAttribute('aria-pressed','true');$('inside-bar').setAttribute('aria-pressed','false');
 }
 function resume(){
  if(!parked||transfer)return;
  const {chair,cup,origin}=parked;
  if(walk.chair&&nearestRest(walk.chair)===parked.rest){takeCup(cup);return;}
  walk.approach(origin,cup.position,()=>{sit(chair);takeCup(cup);});
 }
 function doAction(root){
  const state=walk.getState();
  if(!root||!available(root)||state.entering||state.approaching)return false;
  switch(root.userData.action){
   case 'door':onEnter();break;
   case 'menu':case 'machine':openMenu();break;
   case 'rest':setDown();break;
   case 'cup':takeCup(root);break;
   case 'chair':case 'bench':sit(root);break;
   default:return false;
  }
  return true;
 }
 function guided(kind){
  const state=walk.getState(),seat=kind==='bench',root=kind==='cup'?counter:byKind(kind);
  if(!walk.active||state.approaching||state.entering||!available(root))return;
  const destination=seat?new V(1.25,2.06,-5.9):new V(-1.2,2.06,-5.85);
  const target=root.getWorldPosition(new V());target.y+=seat?.7:kind==='cup'?.1:0;
  $('inside-seat').setAttribute('aria-pressed',String(seat));$('inside-bar').setAttribute('aria-pressed',String(!seat));
  walk.approach(destination,target,()=>doAction(root));
 }
 $('order-coffee').onclick=()=>guided('machine');$('find-cup').onclick=()=>guided('cup');$('find-seat').onclick=()=>guided('bench');
 $('cancel-walk').onclick=walk.cancelApproach;$('use-object').onclick=()=>doAction(focus);
 $('sip-coffee').onclick=sip;$('stand-up').onclick=walk.stand;$('resume-cup').onclick=resume;
 $('return-cup').onclick=()=>{if(carried&&walk.chair)setDown();else returnHome();};
 function setQuiet(value){
  quiet=value;document.body.classList.toggle('quiet',quiet);
  const button=$('quiet');button.title=quiet?'显示界面':'隐藏界面';button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(quiet));
 }
 $('quiet').onclick=()=>setQuiet(!quiet);
 window.addEventListener('keydown',event=>{
  if(blocked()||!walk.active||event.repeat)return;
  if(event.key==='Escape'){if(quiet)setQuiet(false);else walk.cancelApproach();}
  if(event.code==='KeyE'){event.preventDefault();doAction(pick(innerWidth/2,innerHeight/2));}
  if(event.code==='Space'&&walk.chair&&!event.target.closest?.('button,a')){event.preventDefault();walk.stand();}
 });
 const markers=['machine','cup','bench'].map(kind=>{
  const root=kind==='cup'?counter:byKind(kind),button=document.createElement('button');
  button.className='scene-action';button.textContent=kind==='machine'?'点单':kind==='cup'?'取咖啡':'坐这里';
  button.hidden=true;button.onclick=()=>guided(kind);$('scene-actions').append(button);return {root,button,kind};
 });
 function updateFocus(state){
  const enabled=!state.approaching&&!quiet&&!brewing&&!transfer;
  focus=enabled&&!carried?pick(innerWidth/2,innerHeight/2):null;
  $('use-object').hidden=!focus||!!parked;
  if(focus)text('use-object',labels[focus.userData.action]+(innerWidth<700?'':' · E'));
  const placed=[];
  for(const {root,button,kind} of markers){
   button.hidden=true;
   if(!enabled||state.seated||parked||!available(root)||(kind==='cup'&&!ready)||(ready&&kind==='machine'))continue;
   const point=root.getWorldPosition(new V());point.y+=kind==='bench'?.85:kind==='cup'?.22:.47;
   const distance=camera.position.distanceTo(point);point.project(camera);
   if(distance<1||distance>7||Math.abs(point.z)>1)continue;
   const x=(point.x+1)*innerWidth/2,y=(1-point.y)*innerHeight/2;
   if(x<48||x>innerWidth-48||y<130||y>innerHeight-135||(innerWidth<=700&&x<210&&y>innerHeight-245))continue;
   if(placed.some(p=>Math.abs(p.x-x)<94&&Math.abs(p.y-y)<60))continue;
   ray.setFromCamera(pointer.set(point.x,point.y),camera);
   const hits=ray.intersectObjects(objects.children,true);if(hits.length&&hits[0].distance<distance-.65)continue;
   placed.push({x,y});button.style.left=x+'px';button.style.top=y+'px';button.hidden=false;
  }
 }
 function display(state){
  const {approaching,seated}=state,item=carried||parked,hasCup=!!item;
  const brewingNow=!!brewing,free=!approaching&&!brewingNow,busy=!!transfer||sipTime!==null;
  const show=(id,visible,disabled=false)=>{const button=$(id);button.hidden=!visible;button.disabled=disabled;};
  const atTable=parked&&walk.chair&&parked.rest===nearestRest(walk.chair);
  const empty=counter.userData.sips===0;
  show('order-coffee',free&&!hasCup);show('find-cup',free&&!hasCup&&!empty);
  show('find-seat',free&&!seated&&!parked,busy);show('stand-up',free&&seated,busy);
  show('cancel-walk',approaching);show('resume-cup',free&&!!parked,busy);
  show('return-cup',free&&hasCup,busy);
  const data=item?.cup.userData;
  show('sip-coffee',free&&!!carried,busy||!data?.sips);
  text('find-seat',carried?'端着坐下':'坐到店里');text('find-cup',ready?'拿起'+drinks[counter.userData.drink]:'拿吧台咖啡');
  text('resume-cup',atTable?'拿起'+drinks[data.drink]:'回座取杯');
  text('return-cup',carried&&seated?'放到桌上':'归还杯子');
  text('sip-coffee',sipTime!==null?'正在喝…':data?.sips?'喝一口':'喝完了');
  $('brew-status').hidden=approaching||hasCup||(!brewingNow&&!ready);
  $('cup-status').hidden=!hasCup||approaching;
  if(hasCup)text('cup-status',drinks[data.drink]+' · '+(data.sips?'还剩 '+data.sips+' 口':'喝完了'));
  $('journey-title').hidden=!approaching&&(hasCup||ready||brewingNow);
  text('journey-title',approaching?'正在走过去…':seated?'坐好了，慢慢来':'想喝点什么？');
  text('action-hint',!free?'':parked?'杯子在桌上':carried?(seated?'已入座':'端在手里'):ready?'':seated?'点桌上的杯子拿起':innerWidth<700?'拖动环顾 · 点物品互动':'WASD 走动 · 拖动环顾 · E 互动');
  const primary=parked?'resume-cup':carried?(seated&&data.sips?'sip-coffee':!seated&&data.sips?'find-seat':'return-cup'):ready?'find-cup':'order-coffee';
  for(const btn of $('cafe-actions').querySelectorAll('button'))btn.classList.toggle('recommended',btn.id===primary);
 }
 function update(now){
  const state=walk.getState();
  if(!walk.active){if(carried)returnHome();if(quiet)setQuiet(false);}
  if(brewing)updateBrew(now);
  if(transfer)updateTransfer(now);else if(carried)updateHand(now);
  const active=walk.active&&!state.entering&&!blocked();
  $('quiet').hidden=!active;$('cafe-actions').hidden=!active||quiet;$('scene-actions').hidden=!active||quiet||state.approaching;
  if(!active||quiet){$('use-object').hidden=true;return;}
  display(state);
  if(now-lastFocus>125){lastFocus=now;camera.updateMatrixWorld();updateFocus(state);}
 }
 return {update,activate:(x,y)=>doAction(pick(x,y)),roots,getState:()=>({
  holding:!!carried,onTable:!!parked,sips:(carried||parked)?.cup.userData.sips??null,
  transferring:!!transfer,brewing:!!brewing,selected,seated:!!walk.chair,quiet
 })};
};

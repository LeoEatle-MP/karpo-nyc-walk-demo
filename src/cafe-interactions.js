// Object interactions inside the single-shop prototype. No real order is sent.
window.makeCafeInteractions=function({T,scene,camera,objects,walk,reduced,onEnter,note}){
 const $=id=>document.getElementById(id),dialog=$('action-dialog'),hud=$('object-hud');
 const roots=[];objects.traverse(o=>{if(o.userData.action)roots.push(o);});
 const ray=new T.Raycaster(),pointer=new T.Vector2(),world=new T.Vector3();
 let held=null,sipStart=0,sipping=false,brewing=null,ready=false,focus=null,lastFocusUpdate=0,previousFocus=null,selected='cappuccino',returnFocus=null;
 let servedCup=roots.filter(o=>o.userData.action==='cup').sort((a,b)=>a.getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(-2.2,1.6,-6.8))-b.getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(-2.2,1.6,-6.8)))[0];
 const labels={cup:'咖啡杯 · 拿起',chair:'椅子 · 坐下',bench:'长椅 · 坐下',machine:'咖啡机 · 做一杯',menu:'菜单 · 选咖啡',door:'推门进店'};
 const drinks={espresso:'浓缩咖啡',cappuccino:'卡布奇诺',latte:'拿铁'};
 scene.add(camera);
 function announce(text){note.textContent=text;}
 function pick(x,y){
  pointer.set(x/innerWidth*2-1,-y/innerHeight*2+1);ray.setFromCamera(pointer,camera);
  const candidates=ray.intersectObjects(roots,true);
  for(const hit of candidates){let root=hit.object;while(root&&!root.userData.action)root=root.parent;if(!root||!root.visible||root===held?.original)continue;if(hit.distance>(root.userData.action==='door'?20:['machine','menu'].includes(root.userData.action)?4.5:3.2))continue;return root;}
  // Cups are small: allow a modest screen-space hit area on touch screens.
  const radius=innerWidth<700?30:18;let closest=null,best=radius;
  for(const root of roots){if(root.userData.action!=='cup'||!root.visible||root===held?.original)continue;root.getWorldPosition(world);if(camera.position.distanceTo(world)>3.2)continue;const p=world.clone().add(new T.Vector3(0,.07,0)).project(camera);if(p.z>1||p.z< -1)continue;const d=Math.hypot((p.x+1)*innerWidth/2-x,(-p.y+1)*innerHeight/2-y);if(d<best){best=d;closest=root;}}
  return closest;
 }
 function openMenu(){returnFocus=document.activeElement;dialog.hidden=false;$('close-action').focus();}
 function closeMenu(){dialog.hidden=true;returnFocus?.focus();}
 $('close-action').onclick=closeMenu;
 dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){closeMenu();return;}if(event.key!=='Tab')return;const nodes=[...dialog.querySelectorAll('button:not(:disabled)')],first=nodes[0],last=nodes.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}});
 for(const button of dialog.querySelectorAll('[data-drink]'))button.onclick=()=>{selected=button.dataset.drink;dialog.querySelectorAll('[data-drink]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));};
 const steamCanvas=document.createElement('canvas');steamCanvas.width=steamCanvas.height=64;const ctx=steamCanvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,1,32,32,31);gradient.addColorStop(0,'#fff9');gradient.addColorStop(1,'#fff0');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);const steamTexture=new T.CanvasTexture(steamCanvas),steam=[];
 for(let i=0;i<5;i++){const sprite=new T.Sprite(new T.SpriteMaterial({map:steamTexture,transparent:true,depthWrite:false,opacity:0}));sprite.scale.set(.18,.25,1);sprite.visible=false;scene.add(sprite);steam.push(sprite);}
 function brew(){if(brewing)return;ready=false;brewing={time:performance.now(),drink:selected};closeMenu();$('brew-status').hidden=false;$('brew-progress').hidden=false;$('brew-progress').value=0;$('brew-message').textContent='正在做'+drinks[selected]+'…';announce('咖啡机开始工作了，稍等一会儿。');}
 $('brew-drink').onclick=brew;
 function refill(drink){
  const cups=roots.filter(o=>o.userData.action==='cup');cups.sort((a,b)=>a.getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(-2.2,1.6,-6.8))-b.getWorldPosition(new T.Vector3()).distanceTo(new T.Vector3(-2.2,1.6,-6.8)));
  const cup=cups.find(o=>o!==held?.original);if(cup){servedCup=cup;cup.userData.sips=3;cup.userData.drink=drink;cup.traverse(o=>{if(o.userData.liquid){o.visible=true;o.position.y=.12;o.material.color.set(drink==='espresso'?0x503526:drink==='latte'?0xaf8e64:0x9a7046).convertSRGBToLinear();}if(o.userData.crema)o.visible=true;});}
 }
 function takeCup(root){
  if(held){announce('先把手里的杯子放回去，再拿另一杯。');return;}
   ready=false;$('brew-status').hidden=true;
  const clone=root.clone(true);clone.visible=true;clone.scale.setScalar(1.05);clone.position.set(innerWidth<700?.12:.23,-.18,-.55);clone.rotation.set(0,-.25,0);clone.traverse(o=>{o.castShadow=false;o.receiveShadow=false;if(o.userData.support)o.visible=false;});camera.add(clone);root.traverse(o=>{if(o.isMesh&&!o.userData.support){o.userData.prePickVisible=o.visible;o.visible=false;}});held={original:root,model:clone};announce('拿起了'+drinks[root.userData.drink||'cappuccino']+' · 可以喝一口或放回原位');
 }
 function putBack(){if(!held)return;held.original.traverse(o=>{if(o.isMesh&&!o.userData.support)o.visible=(o.userData.liquid||o.userData.crema)?(held.original.userData.sips??3)>0:o.userData.prePickVisible!==false;});camera.remove(held.model);held=null;sipping=false;announce('杯子放回原位了。');}
 function sip(){if(!held||sipping)return;const root=held.original;if((root.userData.sips??3)<=0){announce('杯子已经喝空了，可以放回，再去咖啡机做一杯。');return;}root.userData.sips=(root.userData.sips??3)-1;sipping=true;sipStart=performance.now();announce('慢慢喝一口。');}
 function doAction(root){
  if(!root)return false;const action=root.userData.action;
  if(action==='door'){if(!walk.active)onEnter();return true;}
  if(!walk.active||walk.getState().entering){announce('先点「走进店里」，再靠近店里的物品。');return true;}
  if(action==='machine'||action==='menu'){openMenu();return true;}
  if(action==='cup'){takeCup(root);return true;}
  if(action==='chair'||action==='bench'){
   root.getWorldPosition(world);const point=world.clone();let target;
   if(action==='bench'){point.set(2.35,1.58,-7.55);target=new T.Vector3(2.3,1.15,-6.7);}else{point.y+=1.25;const tables=[new T.Vector3(-2.15,.95,-.82),new T.Vector3(2.75,.95,.6),new T.Vector3(2.3,1.2,-6.7)];tables.sort((a,b)=>a.distanceTo(world)-b.distanceTo(world));target=tables[0];}
   walk.sitAt(point,target);return true;
  }
  return false;
 }
 function guided(kind){
   if(!walk.active||walk.getState().entering||brewing)return;
   if(held&&kind!=='bench'){announce('先喝咖啡或放回杯子，再去下一个地方。');return;}
   const isSeat=kind==='bench',isCup=kind==='cup',root=(isCup&&servedCup)||roots.find(o=>o.userData.action===kind&&(!isCup||o.position.z< -6));if(!root)return;
   const destination=isSeat?new T.Vector3(1.25,2.06,-5.9):new T.Vector3(-1.2,2.06,-5.85),target=root.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,isSeat?.7:isCup?.1:0,0));
   announce(isSeat?'走到座位旁…':'走到咖啡吧台…');
   walk.approach(destination,target,()=>{doAction(root);$('action-hint').textContent=isSeat?'已经坐下，可以拿杯或站起来':isCup?'咖啡拿好了，点「喝一口」':'选好饮品，再点「做一杯」';});
  }
  $('order-coffee').onclick=()=>guided('machine');$('find-cup').onclick=()=>guided('cup');$('find-seat').onclick=()=>guided('bench');$('cancel-walk').onclick=()=>walk.cancelApproach();
   const markers=['machine','cup','bench'].map(kind=>{
    const root=(kind==='cup'&&servedCup)||roots.find(o=>o.userData.action===kind&&(kind!=='cup'||o.position.z< -6));
    const button=document.createElement('button');button.className='scene-action';button.textContent=kind==='machine'?'☕ 点单':kind==='cup'?'取咖啡':'坐这里';button.hidden=true;button.onclick=()=>guided(kind);$('scene-actions').append(button);return {root,button,kind};
   });
  $('use-object').onclick=()=>doAction(focus);$('sip-coffee').onclick=sip;$('return-cup').onclick=putBack;$('stand-up').onclick=()=>walk.stand();
 window.addEventListener('keydown',event=>{if(event.code==='KeyE'&&dialog.hidden&&$('reference-dialog').hidden&&walk.active){event.preventDefault();doAction(pick(innerWidth/2,innerHeight/2));}if(event.code==='Space'&&walk.getState().seated&&dialog.hidden){event.preventDefault();walk.stand();}});
 function update(now){
  const blocked=!dialog.hidden||!$('reference-dialog').hidden;
   const state=walk.getState();$('brew-status').hidden=!walk.active||blocked||(!brewing&&!ready);$('cafe-actions').hidden=!walk.active||state.entering||blocked;
   for(const id of ['order-coffee','find-cup','find-seat'])$(id).disabled=state.approaching||!!brewing||(!!held&&id!=='find-seat')||(state.seated&&id==='find-seat');
    $('cancel-walk').hidden=!state.approaching;
    const title=held?(state.seated?'坐好了，慢慢喝一杯':'端着咖啡，找个位置坐下'):brewing?'咖啡正在制作':ready?'咖啡好了，去吧台取杯':'先选一杯喜欢的咖啡';
    if($('journey-title').textContent!==title)$('journey-title').textContent=title;
    $('find-seat').textContent=held?'端着咖啡坐下':'坐到店里';$('find-cup').classList.toggle('recommended',ready);
    if(held){const sips=held.original.userData.sips??3;$('cup-status').textContent=drinks[held.original.userData.drink||'cappuccino']+' · '+(sips?'还剩 '+sips+' 口':'喝完了');$('sip-coffee').disabled=sipping||sips===0;$('sip-coffee').textContent=sipping?'正在喝…':sips?'喝一口':'这杯喝完了';}
    if(now-lastFocusUpdate>120)for(const {root,button,kind} of markers){
     button.hidden=true;if(!root||!walk.active||blocked||state.entering||state.approaching||brewing||state.seated||(held&&kind!=='bench'))continue;
     const anchor=root.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,kind==='bench'?.85:kind==='cup'?.25:.55,0)),distance=camera.position.distanceTo(anchor),p=anchor.clone().project(camera);
     if(distance<1||distance>7||p.z< -1||p.z>1)continue;
     const x=(p.x+1)*innerWidth/2,y=(1-p.y)*innerHeight/2;if(x<innerWidth*.25||x>innerWidth-60||y<165||y>innerHeight*(innerWidth<700?.48:.8))continue;
     ray.setFromCamera(new T.Vector2(p.x,p.y),camera);const hits=ray.intersectObjects(objects.children,true);if(hits.length&&hits[0].distance<distance-.65)continue;
     button.style.left=x+'px';button.style.top=y+'px';button.hidden=false;
    }
   if(state.approaching)$('action-hint').textContent='正在走过去… 点「停止走动」可取消';
    else if(held)$('action-hint').textContent=state.seated?'可以喝一口，也可以站起来继续走':'可以端着杯子走动，或点「端着咖啡坐下」';
    else if(brewing)$('action-hint').textContent='咖啡机正在制作，请看上方进度';
    else if(ready)$('action-hint').textContent='制作完成 · 点「拿起吧台咖啡」';
   else if(!held&&!brewing&&dialog.hidden)$('action-hint').textContent='点按钮走过去，也可以直接点场景里的物品';
  if(!walk.active&&held)putBack();
  if(now-lastFocusUpdate>120){lastFocusUpdate=now;focus=blocked||held||walk.getState().entering?null:pick(innerWidth/2,innerHeight/2);if(focus!==previousFocus){$('use-object').textContent=focus?labels[focus.userData.action]+(innerWidth<700?'':' / E'):'';previousFocus=focus;}}
  $('use-object').hidden=!focus||!walk.active;$('held-actions').hidden=!held;$('stand-up').hidden=!walk.getState().seated;hud.hidden=blocked||(!held&&!walk.getState().seated&&(!focus||!walk.active));
  if(held&&sipping){const t=T.MathUtils.clamp((now-sipStart)/(reduced.matches?10:1100),0,1),lift=Math.sin(t*Math.PI);held.model.position.set((innerWidth<700?.12:.23)*(1-lift*.8),-.18+lift*.1,-.55+lift*.3);held.model.rotation.x=lift*.55;
   if(t>=1){sipping=false;const remaining=held.original.userData.sips;for(const root of [held.original,held.model])root.traverse(o=>{if(o.userData.liquid){o.position.y=.06+.02*remaining;o.visible=remaining>0;}if(o.userData.crema)o.visible=remaining>0;});announce(remaining?'还剩'+remaining+'口 · 可以继续喝，或把杯子放回去。':'这杯喝完啦 · 可以放回，再做一杯。');}
  }
  if(brewing){const progress=Math.min(1,(now-brewing.time)/3000);$('brew-progress').value=Math.round(progress*100);steam.forEach((sprite,i)=>{const t=(progress*2+i*.2)%1;sprite.visible=true;sprite.position.set(-2.2+Math.sin(now*.002+i)*.045,1.9+t*.5,-7.08);sprite.material.opacity=Math.sin(t*Math.PI)*.34;});
   if(progress>=1){const drink=brewing.drink;refill(drink);brewing=null;ready=true;steam.forEach(s=>s.visible=false);$('brew-progress').hidden=true;$('brew-message').textContent=drinks[drink]+'好了 · 点「拿起吧台咖啡」';announce('咖啡做好了，在吧台上。点咖啡杯拿起来试试。');}
  }
 }
 return {update,activate:(x,y)=>doAction(pick(x,y)),getState:()=>({holding:!!held,sips:held?(held.original.userData.sips??3):null,brewing:!!brewing,selected,seated:walk.getState().seated}),roots};
};

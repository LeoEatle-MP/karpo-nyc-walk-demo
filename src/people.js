// Textured, animated virtual pedestrians. Models/animation source: Mixamo via three.js.
(()=>{
if(!scene||!renderer)return;
const T=window.THREE,debug={ready:false,count:0,error:null,people:[],paused:false};
window.nycPeople=debug;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const parse=data=>new Promise((resolve,reject)=>{
 const binary=atob(data),bytes=new Uint8Array(binary.length);
 for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
 new T.GLTFLoader().parse(bytes.buffer,'',resolve,reject);
});
const normalizeName=name=>name.replace(/[^a-zA-Z0-9_]/g,'');
// Retarget world-space rotation deltas, preserving the destination's bind pose
// and limb lengths. The two Mixamo exports use different root orientations.
function retarget(source,target,clip,sourceRest,targetRest){
 const setRest=(root,rest)=>{const m=new T.AnimationMixer(root);m.clipAction(rest).play();m.update(0);root.updateMatrixWorld(true);return m;};
 const sourceRestMixer=setRest(source,sourceRest),targetRestMixer=setRest(target,targetRest);
 const sourceBones=[],targetBones=[];
 source.traverse(o=>{if(o.isBone)sourceBones.push(o);});
 target.traverse(o=>{if(o.isBone)targetBones.push(o);});
 const sourceByName=new Map(sourceBones.map(b=>[normalizeName(b.name),b]));
 source.updateMatrixWorld(true);target.updateMatrixWorld(true);
 const sourceBind=new Map(sourceBones.map(b=>[b.name,b.getWorldQuaternion(new T.Quaternion()).invert()]));
 const targetBind=new Map(targetBones.map(b=>[b.name,b.getWorldQuaternion(new T.Quaternion())]));
 const sourceHip=sourceBones.find(b=>normalizeName(b.name)==='mixamorigHips'),targetHip=targetBones.find(b=>normalizeName(b.name)==='mixamorigHips');
 const alignment=targetBind.get(targetHip.name).clone().multiply(sourceBind.get(sourceHip.name)),inverseAlignment=alignment.clone().invert();
 const bindings=targetBones.filter(b=>sourceByName.has(normalizeName(b.name))).map(b=>({
  bone:b,source:sourceByName.get(normalizeName(b.name)),values:[],times:[]
 }));
 const mixer=new T.AnimationMixer(source);mixer.clipAction(clip).play();
 const count=Math.ceil(clip.duration*30),q=new T.Quaternion(),parentQ=new T.Quaternion();
 for(let frame=0;frame<=count;frame++){
  const time=Math.min(frame/30,clip.duration-0.00001);mixer.setTime(time);source.updateMatrixWorld(true);
  // Traverse in hierarchy order so parents already carry the retargeted rotation.
  target.traverse(b=>{
   if(!b.isBone)return;const s=sourceByName.get(normalizeName(b.name));if(!s)return;
   q.copy(s.getWorldQuaternion(new T.Quaternion())).multiply(sourceBind.get(s.name));
   q.premultiply(alignment).multiply(inverseAlignment).multiply(targetBind.get(b.name));
   b.parent.getWorldQuaternion(parentQ);b.quaternion.copy(parentQ.invert().multiply(q));b.updateMatrixWorld(true);
  });
  for(const binding of bindings){binding.times.push(frame===count?clip.duration:time);binding.bone.quaternion.toArray(binding.values,binding.values.length);}
 }
 mixer.stopAllAction();mixer.uncacheRoot(source);
 return new T.AnimationClip(clip.name,clip.duration,bindings.map(b=>new T.QuaternionKeyframeTrack(b.bone.name+'.quaternion',b.times,b.values)));
}
const fountain=project(-73.99745,40.73085);
function clearPoint(p){return canWalk(p.x,p.z)&&Math.hypot(p.x-fountain.x,p.z-fountain.z)>16.5;}
function clearSegment(a,b){const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.6);for(let i=0;i<=n;i++){const t=i/n;if(!clearPoint({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}))return false;}return true;}
function parkPoint(x,z){return {x:x*Math.cos(.25)+z*Math.sin(.25),z:-x*Math.sin(.25)+z*Math.cos(.25)};}
const paths=[
 [parkPoint(13,24),parkPoint(13,62)],
 [parkPoint(17,26),parkPoint(17,60)],
 [{x:42,z:27},{x:64,z:27}],
 [{x:39,z:46},{x:58,z:46}],
 [parkPoint(-62,9),parkPoint(-25,9)],
 [parkPoint(-58,13),parkPoint(-26,13)],
].filter(([a,b])=>clearSegment(a,b));
const facade=window.exteriorDebug?.facade;
if(facade){const {x,z,nx,nz}=facade;for(const offset of [4.5,7]){
 const a={x:x+nx*offset-nz*7,z:z+nz*offset+nx*7},b={x:x+nx*offset+nz*7,z:z+nz*offset-nx*7};
 if(clearSegment(a,b))paths.push([a,b]);
}}
const group=new T.Group();group.name='virtual-pedestrians';scene.add(group);
const groundSurfaces=scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&((o.geometry.type==='PlaneGeometry'&&Math.abs(o.rotation.x+Math.PI/2)<.01)||(o.geometry.type==='BoxGeometry'&&o.geometry.parameters.height<.4&&o.geometry.parameters.width>10)));
const groundRay=new T.Raycaster(),down=new T.Vector3(0,-1,0);
function groundHeight(x,z){groundRay.set(new T.Vector3(x,2,z),down);return (groundRay.intersectObjects(groundSurfaces,false)[0]?.point.y||0)+.025;}
// Soft contact shadows follow feet; the city's expensive static shadow map stays cached.
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;
const g=shadowCanvas.getContext('2d'),gradient=g.createRadialGradient(32,32,2,32,32,31);
gradient.addColorStop(0,'rgba(22,20,18,.35)');gradient.addColorStop(1,'rgba(22,20,18,0)');g.fillStyle=gradient;g.fillRect(0,0,64,64);
const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false});
const shadowGeo=new T.PlaneGeometry(1.05,.72);
const tour=document.createElement('button');tour.id='people-tour';tour.type='button';tour.className='soft';tour.textContent='街上行人';tour.disabled=true;byId('home').after(tour);
tour.style.cssText='margin:8px 0 0 5px;padding:7px 10px;min-height:32px';
const mobileTour=tour.cloneNode(true);mobileTour.id='people-tour-mobile';mobileTour.style.cssText='position:absolute;left:15px;top:200px;z-index:4;min-height:44px;font-size:10px';mobileTour.hidden=true;document.body.append(mobileTour);
tour.onclick=()=>{
 if(!entered)enter();closeDetail();byId('panel').classList.remove('open');byId('panel').classList.add('collapsed');
 const p=debug.people[0];if(!p)return;
 let spot=null;for(const d of [6,8,10]){const a={x:p.root.position.x+d,z:p.root.position.z+3};if(clearPoint(a)){spot=a;break;}}
 if(spot){pos=spot;yaw=Math.atan2(pos.x-p.root.position.x,pos.z-p.root.position.z);pitch=.04;}
 toast('广场上的虚拟行人 · 可以靠近看看');
};
mobileTour.onclick=()=>tour.click();
Promise.all([parse('__HUMAN_MODEL__'),parse('__WALK_SOURCE__')]).then(([human,animations])=>{
 const sourceRest=animations.animations.find(a=>a.name==='TPose'),targetRest=human.animations.find(a=>a.name==='TPose');
 const original=T.SkeletonUtils.clone(human.scene),restMixer=new T.AnimationMixer(original);
 restMixer.clipAction(targetRest).play();restMixer.update(0);original.updateMatrixWorld(true);
 const walk=retarget(T.SkeletonUtils.clone(animations.scene),T.SkeletonUtils.clone(human.scene),animations.animations.find(a=>a.name==='Walk'),sourceRest,targetRest);
 const idle=retarget(T.SkeletonUtils.clone(animations.scene),T.SkeletonUtils.clone(human.scene),animations.animations.find(a=>a.name==='Idle'),sourceRest,targetRest);
 const probe=T.SkeletonUtils.clone(original),probeMixer=new T.AnimationMixer(probe);
 probeMixer.clipAction(walk).play();probeMixer.update(0);probe.updateMatrixWorld(true);
 // r128 Box3 ignores skin deformation; measure the posed vertices instead.
 const heightBox=new T.Box3();probe.traverse(o=>{if(!o.isSkinnedMesh)return;const v=new T.Vector3();for(let i=0;i<o.geometry.attributes.position.count;i++){v.fromBufferAttribute(o.geometry.attributes.position,i);o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld);heightBox.expandByPoint(v);}});
 const height=heightBox.max.y-heightBox.min.y;probeMixer.stopAllAction();
 // Keep a modest population so phones can still render the surrounding buildings.
 paths.slice(0,8).forEach(([a,b],i)=>{
  const root=new T.Group(),model=T.SkeletonUtils.clone(original),scale=(1.65+(i%4)*.045)/height;
  model.scale.multiplyScalar(scale);model.position.y=-heightBox.min.y*scale;
  // Vary clothing while preserving the photograph texture's skin and facial detail.
  model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false;o.material=o.material.clone();
   const colors=[0x38424d,0x716859,0x495240,0x857956,0x3f4148,0x5c4751,0x424c60,0x72654b];
   o.material.onBeforeCompile=shader=>{shader.uniforms.trouserColor={value:new T.Color(colors[i%colors.length])};shader.fragmentShader='uniform vec3 trouserColor;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(diffuseColor.r>.18 && diffuseColor.g>diffuseColor.r*.65 && diffuseColor.b<min(diffuseColor.r,diffuseColor.g)*.55){float fabric=max(diffuseColor.r,diffuseColor.g);diffuseColor.rgb=trouserColor*fabric;}');};
   o.material.customProgramCacheKey=()=> 'pedestrian-trousers-v1';
  }});
  root.add(model);const shadow=new T.Mesh(shadowGeo,shadowMat);shadow.rotation.x=-Math.PI/2;shadow.position.y=.025;root.add(shadow);group.add(root);
  const mixer=new T.AnimationMixer(model),walking=mixer.clipAction(walk),standing=mixer.clipAction(idle);
  walking.play();walking.time=(i*.29)%walk.duration;standing.play();standing.weight=0;
  const t=(i*.193+.16)%1;const startX=a.x+(b.x-a.x)*t,startZ=a.z+(b.z-a.z)*t;root.position.set(startX,groundHeight(startX,startZ),startZ);
  const p={root,mixer,walking,standing,a,b,t,direction:i%2?-1:1,speed:.95+(i%3)*.1,wait:0,elapsed:0};
  root.rotation.y=Math.atan2((b.x-a.x)*p.direction,(b.z-a.z)*p.direction);
  debug.people.push(p);
 });
 debug.count=debug.people.length;debug.ready=true;tour.disabled=mobileTour.disabled=!debug.count;
 byId('world').dataset.people=String(debug.count);
}).catch(error=>{debug.error=String(error);tour.textContent='行人暂未加载';console.error('Pedestrians:',error);});
let last=performance.now();
function frame(now){
 requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.06);last=now;
 mobileTour.hidden=!entered||innerWidth>650||!byId('detail').hidden||!byId('help').hidden;
 if(document.hidden||!entered||!byId('detail').hidden||byId('help')&&!byId('help').hidden)return;
 const paused=reduced.matches||debug.paused;
 for(const p of debug.people){
  if(Math.hypot(p.root.position.x-pos.x,p.root.position.z-pos.z)>110){p.root.visible=false;continue;}p.root.visible=true;
  if(paused){p.walking.weight=0;p.standing.weight=1;p.mixer.update(0);continue;}
  p.elapsed+=dt;let moving=p.wait<=0;
  if(p.wait>0)p.wait-=dt;
  const length=Math.hypot(p.b.x-p.a.x,p.b.z-p.a.z);
  if(moving){const next=Math.max(0,Math.min(1,p.t+p.direction*p.speed*dt/length));const x=p.a.x+(p.b.x-p.a.x)*next,z=p.a.z+(p.b.z-p.a.z)*next;
   const cameraDistance=Math.hypot(x-pos.x,z-pos.z);
   const occupied=debug.people.some(other=>other!==p&&Math.hypot(x-other.root.position.x,z-other.root.position.z)<.65);
   if(cameraDistance>.85&&!occupied){p.t=next;p.root.position.set(x,groundHeight(x,z),z);}else moving=false;
   if(p.t<=0||p.t>=1){p.direction*=-1;p.wait=1.4+(debug.people.indexOf(p)%3);moving=false;}
  }
  const desired=Math.atan2((p.b.x-p.a.x)*p.direction,(p.b.z-p.a.z)*p.direction);
  const delta=Math.atan2(Math.sin(desired-p.root.rotation.y),Math.cos(desired-p.root.rotation.y));p.root.rotation.y+=delta*Math.min(1,dt*5);
  p.walking.weight=T.MathUtils.lerp(p.walking.weight,moving?1:0,Math.min(1,dt*7));p.standing.weight=1-p.walking.weight;
  p.walking.timeScale=p.speed/1.15;p.mixer.update(dt);
 }
}
requestAnimationFrame(frame);
})();

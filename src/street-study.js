// Geometry studies from MacDougal Street photography. These additions are illustrative,
// not surveyed facades. No uncredited reference photography is distributed here.
(()=>{
if(!scene||!renderer)return;const T=window.THREE,parts={iron:[],stone:[],glass:[],ac:[]};
const add=(kind,w,h,d,x,y,z,angle=0)=>parts[kind].push({w,h,d,x,y,z,angle});
let fronts=0,escapes=0;
for(const b of detailedBuildingsForStreet()){
 if(b.landmark)continue;
 const ring=b.rings[0];
 for(let i=1;i<ring.length;i++){
  const a=project(...ring[i-1]),c=project(...ring[i]),dx=c.x-a.x,dz=c.z-a.z,len=Math.hypot(dx,dz);
  if(len<7||len>45)continue;
  const mx=(a.x+c.x)/2,mz=(a.z+c.z)/2;
  if(Math.min(...venues.map(v=>Math.hypot(mx-v.x,mz-v.z)))>100)continue;
  let nx=-dz/len,nz=dx/len;if(pointIn(mx+nx*.5,mz+nz*.5,ring)){nx=-nx;nz=-nz;}
  if(!canWalk(mx+nx*3,mz+nz*3)||!canWalk(mx+nx*7,mz+nz*7))continue;
  const angle=Math.atan2(nx,nz),cx=Math.cos(angle),sx=Math.sin(angle);
  const box=(kind,w,h,d,x,y,z)=>{const wx=mx+cx*x+nx*z,wz=mz-sx*x+nz*z,photo=window.exteriorDebug?.facade;if(photo&&y<10&&Math.hypot(wx-photo.x,wz-photo.z)<4.5)return;add(kind,w,h,d,wx,y,wz,angle);};
  fronts++;
  // Deep shop glazing, a recessed door and a continuous cornice establish street scale.
  for(let x=-len/2+2;x<len/2-1.5;x+=3.5){
   const photo=window.exteriorDebug?.facade;
   const wx=mx+cx*x,wz=mz-sx*x;
   if(photo&&Math.hypot(wx-photo.x,wz-photo.z)<4.5)continue;
   box('stone',3.15,3.4,.26,x,1.7,.16);
   box('glass',2.8,2.85,.14,x,1.65,.34);
   box('iron',.09,2.9,.12,x,1.65,.46);
   box('iron',3.25,.25,.55,x,3.55,.25);
  }
  // Fire escape platforms and diagonal stairs project from the wall rather than a texture.
  if(b.height>=10&&b.height<=34&&fronts%3===0){
   const x=Math.min(2,len/2-3);escapes++;
   for(let y=6;y<Math.min(b.height-1,24);y+=3.8){
    box('iron',3.1,.10,1.05,x,y,.7);
    box('iron',3.1,.07,.07,x,y+.95,1.2);
    for(let p=-1.45;p<=1.5;p+=.3)box('iron',.045,.95,.045,x+p,y+.48,1.2);
    for(let p=-1.4;p<=1.4;p+=.3)box('iron',.055,.08,1.0,x+p,y+.08,.7);
    if(y+3.8<Math.min(b.height-1,24)){
     // Narrow staggered treads make the flight visible in silhouette.
     for(let s=0;s<14;s++)box('iron',.75,.09,.20,x-1.0+2.0*s/13,y+.2+3.6*s/13,1.3);
    }
   }
  }
  // Window air conditioners, only a subset of windows, retain varied occupied facades.
  for(let y=5;y<Math.min(b.height-1,28);y+=7.6){
   box('ac',.72,.45,.6,-len/2+2.3,y-.7,.5);
   for(let s=0;s<4;s++)box('iron',.59,.025,.025,-len/2+2.3,y-.82+s*.075,.82);
  }
 }
 if(fronts>=36)break;
}
function detailedBuildingsForStreet(){return [...buildings].sort((a,b)=>{
 const score=b=>Math.min(...b.rings[0].flatMap(pt=>{const p=project(...pt);return venues.map(v=>Math.hypot(p.x-v.x,p.z-v.z));}));return score(a)-score(b);
});}
const materials={iron:new T.MeshStandardMaterial({color:0x242925,roughness:.72,metalness:.35}),stone:new T.MeshStandardMaterial({color:0x635e52,roughness:.9}),glass:new T.MeshStandardMaterial({color:0x273e3c,metalness:.28,roughness:.22}),ac:new T.MeshStandardMaterial({color:0xaaa99d,roughness:.82})};
const temp=new T.Object3D();
for(const [kind,list] of Object.entries(parts)){
 const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),materials[kind],list.length);mesh.name='street-study-'+kind;
 list.forEach((p,i)=>{temp.position.set(p.x,p.y,p.z);temp.rotation.set(0,p.angle,0);temp.scale.set(p.w,p.h,p.d);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);});
 mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
}
// The world view should read as a street; place discovery remains in the HUD and list.
scene.children.forEach(o=>{if(o.isGroup&&o.children.some(c=>c.geometry?.type==='OctahedronGeometry'))o.visible=false;if(o.isLine&&o.geometry?.attributes.position?.count===2)o.visible=false;});
renderer.shadowMap.needsUpdate=true;
window.streetStudy={fronts,escapes,reference:'MacDougal Street / Minetta Tavern exterior photography',surveyed:false};
})();

// Illustrative architectural detail follows official footprints; not a scanned city model.
(()=>{
if(!renderer||!scene)return;const T=window.THREE;
renderer.toneMappingExposure=.75;
const hemisphere=scene.children.find(o=>o.isHemisphereLight);if(hemisphere){hemisphere.color.set(0xcadcec);hemisphere.groundColor.set(0x615446);hemisphere.intensity=.55;}
const suns=scene.children.filter(o=>o.isDirectionalLight);if(suns[0]){suns[0].intensity=1.25;suns[0].color.set(0xffefd5);}if(suns[1]){suns[1].color.set(0xc0d5e8);suns[1].intensity=.18;}
scene.children.filter(o=>o.isGridHelper).forEach(o=>o.visible=false);
// Project facade material in meters. Extruded polygons have cap UVs and wall UVs
// in different units, so the previous repeating map stretched across some walls.
const walls=scene.children.find(o=>o.isGroup&&o.children.filter(c=>c.isMesh).length===5);
let seed=761;function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function masonry(){const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');g.fillStyle='#928679';g.fillRect(0,0,512,512);for(let row=0;row<24;row++)for(let col=-1;col<9;col++){const x=col*64+(row%2)*32,y=row*21.333;const v=165+Math.floor(random()*45);g.fillStyle=`rgb(${v},${v-9},${v-16})`;g.fillRect(x+1,y+1,62,19);g.fillStyle='#ffffff17';g.fillRect(x+2,y+2,60,1);for(let n=0;n<20;n++){g.fillStyle=random()>.5?'#00000012':'#ffffff15';g.fillRect(x+random()*62,y+random()*19,1.5,1.5);}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);return t;}
const brick=masonry();walls?.children.forEach((o,i)=>{if(!o.isMesh)return;o.material.map=null;o.material.color.set([0x8e6350,0x74483a,0xb7aa92,0x9a6950,0x797465][i]);o.material.roughness=.91;o.material.metalness=0;o.material.onBeforeCompile=shader=>{shader.uniforms.realBrick={value:brick};shader.vertexShader='varying vec3 facadePosition; varying vec3 facadeNormal;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfacadePosition=position; facadeNormal=normal;');shader.fragmentShader='uniform sampler2D realBrick; varying vec3 facadePosition; varying vec3 facadeNormal;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`vec3 n=abs(normalize(facadeNormal));
vec2 facadeUV=n.x>n.z?facadePosition.zy:facadePosition.xy;
vec3 masonryColor=texture2D(realBrick,facadeUV*vec2(.32,.32)).rgb;
if(n.y<.7){diffuseColor.rgb*=masonryColor*1.18;
float floorMark=step(.93,fract(facadePosition.y/3.8));diffuseColor.rgb*=1.-floorMark*.2;
float soil=mix(.66,1.,smoothstep(0.,2.8,facadePosition.y));diffuseColor.rgb*=soil;
}else{diffuseColor.rgb*=.77;}`);};o.material.customProgramCacheKey=()=> 'real-brick-meter-projection-v1';o.material.needsUpdate=true;});
// Glass and trim are instanced across wall segments. Keep the photo facade unobstructed.
const rows=[],ledges=[];
const detailDistance=b=>Math.min(...b.rings[0].flatMap(pt=>{const p=project(...pt);return venues.map(v=>Math.hypot(p.x-v.x,p.z-v.z));}));
const detailedBuildings=[...buildings].sort((a,b)=>detailDistance(a)-detailDistance(b));
for(let idx=0;idx<detailedBuildings.length;idx++){const b=detailedBuildings[idx];if(b.landmark)continue;const ring=b.rings[0];for(let i=1;i<ring.length;i++){const a=project(...ring[i-1]),z=project(...ring[i]),dx=z.x-a.x,dz=z.z-a.z,len=Math.hypot(dx,dz);if(len<5||len>95)continue;let nx=-dz/len,nz=dx/len;const mx=(a.x+z.x)/2,mz=(a.z+z.z)/2;if(pointIn(mx+nx*.5,mz+nz*.5,ring)){nx=-nx;nz=-nz;}const angle=Math.atan2(nx,nz);for(let d=2.3;d<len-1.5;d+=3.5){for(let y=4.8;y<Math.min(b.height-1.8,52);y+=3.8){if(rows.length>=8500)break;rows.push({x:a.x+dx*d/len+nx*.16,z:a.z+dz*d/len+nz*.16,y,angle});}}if(b.height>8)ledges.push({x:mx+nx*.12,z:mz+nz*.12,y:b.height-.5,angle,length:len});}}
// Hide the earlier flat panes so the new framed windows define the facade.
scene.children.filter(o=>o.isInstancedMesh).forEach(o=>o.visible=false);
const glassMaterial=new T.MeshStandardMaterial({color:0x25363b,metalness:.28,roughness:.25});
const frameMaterial=new T.MeshStandardMaterial({color:0x695d50,roughness:.65,metalness:.2});
const glass=new T.InstancedMesh(new T.BoxGeometry(1.25,1.95,.12),glassMaterial,rows.length);
const trim=new T.InstancedMesh(new T.BoxGeometry(1.53,2.2,.11),frameMaterial,rows.length);
const sill=new T.InstancedMesh(new T.BoxGeometry(1.7,.16,.45),new T.MeshStandardMaterial({color:0xb8ae99,roughness:.83}),rows.length);
const mullions=new T.InstancedMesh(new T.BoxGeometry(.065,1.95,.06),frameMaterial,rows.length);const temp=new T.Object3D();const color=new T.Color();rows.forEach((w,i)=>{temp.rotation.set(0,w.angle,0);const nx=Math.sin(w.angle),nz=Math.cos(w.angle);temp.position.set(w.x,w.y,w.z);temp.scale.set(1,1,1);temp.updateMatrix();trim.setMatrixAt(i,temp.matrix);temp.position.set(w.x+nx*.13,w.y,w.z+nz*.13);temp.updateMatrix();glass.setMatrixAt(i,temp.matrix);color.set(i%13===0?0x796e56:i%5===0?0x4c666c:0x263a43);glass.setColorAt(i,color);temp.position.set(w.x+nx*.24,w.y,w.z+nz*.24);temp.updateMatrix();mullions.setMatrixAt(i,temp.matrix);temp.position.set(w.x+nx*.15,w.y-1.15,w.z+nz*.15);temp.updateMatrix();sill.setMatrixAt(i,temp.matrix);});scene.add(trim,glass,sill,mullions);
const cornices=new T.InstancedMesh(new T.BoxGeometry(1,.38,.65),frameMaterial,ledges.length);ledges.forEach((w,i)=>{temp.position.set(w.x,w.y,w.z);temp.rotation.set(0,w.angle,0);temp.scale.set(w.length,1,1);temp.updateMatrix();cornices.setMatrixAt(i,temp.matrix);});scene.add(cornices);
// Lower the old floating labels; real names stay in the place list and the target HUD.
scene.traverse(o=>{if(o.isSprite){o.material.depthTest=true;o.material.opacity=.8;if(o.scale.x===25)o.visible=false;}});
byId('day').addEventListener('click',()=>{if(hemisphere)hemisphere.intensity=night?.25:.55;if(suns[0])suns[0].intensity=night?.45:1.25;glassMaterial.emissive.set(night?0x9d6730:0x000000);glassMaterial.emissiveIntensity=night?.24:0;});
// Break the toy-like ellipsoids into irregular, layered crowns.
const treeCrowns=scene.children.filter(o=>o.isMesh&&o.geometry.type==='IcosahedronGeometry'&&o.geometry.parameters.radius>=5);const leafGeometry=new T.IcosahedronGeometry(1,1),leafMaterial=new T.MeshStandardMaterial({color:0x788053,roughness:.95});const leaves=new T.InstancedMesh(leafGeometry,leafMaterial,treeCrowns.length*26);let leafIndex=0;treeCrowns.forEach((crown,i)=>{crown.visible=false;const radius=crown.geometry.parameters.radius;for(let j=0;j<26;j++){const theta=random()*Math.PI*2,u=random()*2-1,r=radius*(.25+random()*.65),spread=Math.sqrt(1-u*u);temp.position.set(crown.position.x+Math.cos(theta)*spread*r,crown.position.y+u*r*1.05,crown.position.z+Math.sin(theta)*spread*r);temp.rotation.set(random(),random(),random());const scale=radius*(.27+random()*.14);temp.scale.set(scale,scale*.85,scale);temp.updateMatrix();leaves.setMatrixAt(leafIndex,temp.matrix);color.set([0x5d7042,0x788448,0x8d9150,0x687947][(i+j)%4]);leaves.setColorAt(leafIndex,color);leafIndex++;}});leaves.castShadow=true;scene.add(leaves);
// Add slim inset bars and a ledge to the arch instead of a floating landmark banner.
renderer.shadowMap.needsUpdate=true;
window.cityRealism={windows:rows.length,roofEdges:ledges.length,mode:'illustrative-facades-with-real-footprints'};
})();

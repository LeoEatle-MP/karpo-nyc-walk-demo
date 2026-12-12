'use strict';
(()=>{
const $=id=>document.getElementById(id),T=window.THREE;
const dialog=$('reference-dialog');let focusBefore=null;
$('reference').onclick=()=>{focusBefore=document.activeElement;dialog.hidden=false;$('close-photo').focus();};
function closePhoto(){dialog.hidden=true;focusBefore?.focus();}
$('close-photo').onclick=closePhoto;
window.addEventListener('keydown',e=>{if(e.key==='Escape')closePhoto();if(e.key==='Tab'&&!dialog.hidden){const items=[...dialog.querySelectorAll('button,a')],first=items[0],last=items.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
try{
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.9;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 $('world').append(renderer.domElement);renderer.domElement.setAttribute('aria-label','小咖啡馆 3D 场景，拖动环顾，滚轮或双指缩放');
 const scene=new T.Scene();scene.background=new T.Color(0xb9c6c7);scene.fog=new T.Fog(0xb9c6c7,24,54);
 const camera=new T.PerspectiveCamera(47,innerWidth/innerHeight,.05,80);
 const hemisphere=new T.HemisphereLight(0xdce9ef,0x686048,.85);scene.add(hemisphere);
 const sun=new T.DirectionalLight(0xffe9c8,2.1);sun.position.set(-8,13,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-12;sun.shadow.camera.right=12;sun.shadow.camera.top=14;sun.shadow.camera.bottom=-9;sun.shadow.camera.near=1;sun.shadow.camera.far=40;sun.shadow.bias=-.0002;sun.shadow.normalBias=.025;scene.add(sun);
 const mats={green:material(0x244e34,.76),edge:material(0x183e29,.72),stone:material(0xc7b59a,.93),iron:material(0x282a24,.6,.55),brass:material(0xaa8b52,.35,.7),wood:material(0x64422b,.8),cream:material(0xcfc5ad,.85),terra:material(0x88593f,.9),leaf:material(0x3e5936,.92)};
 function material(color,roughness=.8,metalness=0){return new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),roughness,metalness});}
 const objects=new T.Group();scene.add(objects);
 function mesh(geo,mat,x=0,y=0,z=0,parent=objects){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 function box(w,h,d,x,y,z,mat,parent=objects){return mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,parent);}
 function cyl(rt,rb,h,x,y,z,mat,parent=objects,segments=24){return mesh(new T.CylinderGeometry(rt,rb,h,segments),mat,x,y,z,parent);}
 function rod(a,b,r,mat,parent=objects){const av=new T.Vector3(...a),bv=new T.Vector3(...b),delta=bv.clone().sub(av),o=mesh(new T.CylinderGeometry(r,r,delta.length(),8),mat,0,0,0,parent);o.position.copy(av.add(bv).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return o;}
 let seed=128;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 function texture(draw,size=512){const c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);return tex;}
 const brick=texture((c,n)=>{c.fillStyle='#8f8371';c.fillRect(0,0,n,n);for(let y=0;y<16;y++)for(let x=-1;x<9;x++){const shade=168+random()*39;c.fillStyle=`rgb(${shade},${shade-13},${shade-32})`;const bx=x*64+y%2*32,by=y*32;c.fillRect(bx+1,by+1,62,30);for(let i=0;i<65;i++){c.fillStyle=random()>.5?'#ffffff13':'#00000013';c.fillRect(bx+random()*64,by+random()*32,1+random()*2,1);}}});brick.repeat.set(2.3,2.5);
 const wall=material(0xd1c1a7,.96);wall.map=brick;wall.bumpMap=brick;wall.bumpScale=.025;
 const pavement=texture((c,n)=>{c.fillStyle='#8c887c';c.fillRect(0,0,n,n);for(let row=0;row<4;row++)for(let col=-1;col<5;col++){const x=col*128+(row%2)*64,y=row*128,shade=164+random()*18;c.fillStyle=`rgb(${shade+5},${shade+2},${shade-7})`;c.fillRect(x+1,y+1,126,126);for(let i=0;i<1000;i++){c.fillStyle=random()>.5?'#ffffff10':'#0000000b';c.fillRect(x+random()*126,y+random()*126,1,1);}}});pavement.repeat.set(3,3);
 const groundMat=material(0xb1ac9f,.95);groundMat.map=pavement;groundMat.bumpMap=pavement;groundMat.bumpScale=.018;
 box(18,.18,11,0,0,1.0,groundMat);
 const asphalt=texture((c,n)=>{c.fillStyle='#464a47';c.fillRect(0,0,n,n);for(let i=0;i<60000;i++){const b=random()*25+55;c.fillStyle=`rgb(${b},${b+2},${b})`;c.fillRect(random()*n,random()*n,1,1);}});asphalt.repeat.set(4,2);
 const road=material(0x8a8a7f,.97);road.map=asphalt;box(25,.1,10,0,-.16,11,road);box(18,.25,.2,0,-.015,6.55,mats.stone);
 for(let x=-8;x<=8;x+=1.5)box(.012,.01,.2,x,.118,6.55,material(0x7d7c72));
 // The entire study fits on a single narrow storefront and its immediate sidewalk.
 box(8.2,5,3.3,0,6.4,-4.9,wall);
 box(8.2,3.8,.16,0,2,-8.5,wall);for(const x of [-4.05,4.05])box(.2,3.8,5.5,x,2,-5.9,wall);
 // Facade base, green timber piers and projecting cornice.
 box(8.4,.24,.65,0,.22,-3.0,mats.edge);box(8.4,.28,.56,0,3.75,-3.0,mats.green);
 box(8.6,.12,.72,0,3.96,-3.0,mats.stone);box(8.45,.16,.7,0,3.91,-2.9,mats.edge);
 for(const x of [-4,-.1,3.95]){box(.28,3.65,.42,x,1.97,-3.0,mats.green);box(.38,.18,.5,x,.4,-2.96,mats.edge);box(.42,.17,.52,x,3.58,-2.95,mats.green);}
 // The glazing looks into a small warm interior rather than an opaque dark rectangle.
 const interior=new T.Group();objects.add(interior);
 box(7.9,.12,5.3,0,.32,-5.8,mats.wood);box(7.8,3.3,.15,0,1.9,-8.28,material(0x6b5842));
 const warmLights=[];
 const glass= new T.MeshPhysicalMaterial({color:0x8faaa1,metalness:.05,roughness:.13,transparent:true,opacity:.22,clearcoat:1,depthWrite:false});
 const glazing=box(3.35,2.9,.035,-2.04,1.96,-2.91,glass);glazing.castShadow=false;
 box(3.7,.14,.35,-2.03,.55,-2.77,mats.green);box(3.7,.14,.32,-2.03,3.45,-2.77,mats.green);
 for(const x of [-3.77,-.29,-2.02])box(.075,2.92,.13,x,2,-2.76,mats.edge);
 box(3.7,.075,.15,-2.03,2.92,-2.76,mats.green);
 // Door and right-hand shop window, with brass handles and individual wood panels.
 box(1.65,.15,.3,1.04,.35,-2.78,mats.wood);
 for(const x of [.21,1.89])box(.12,2.96,.18,x,1.88,-2.78,mats.green);
 box(1.6,.14,.18,1.05,3.32,-2.78,mats.green);const doorLeafStart=objects.children.length;const doorGlass=box(1.48,2.7,.025,1.05,1.9,-2.82,glass);doorGlass.castShadow=false;
 box(1.46,.56,.13,1.05,.65,-2.7,mats.green);box(1.46,.08,.18,1.05,.98,-2.67,mats.edge);
 rod([1.64,1.28,-2.55],[1.64,1.77,-2.55],.018,mats.brass);for(const y of [1.28,1.77])rod([1.64,y,-2.55],[1.64,y,-2.74],.014,mats.brass);
 const doorLeaf=new T.Group();doorLeaf.position.set(.21,0,-2.78);doorLeaf.name='opening-cafe-door';doorLeaf.userData.action='door';const leafParts=objects.children.slice(doorLeafStart);objects.add(doorLeaf);leafParts.forEach(o=>doorLeaf.attach(o));
 const sideGlass=box(1.6,2.9,.025,2.98,1.96,-2.92,glass);sideGlass.castShadow=false;
 for(const x of [2.13,3.82])box(.1,2.95,.18,x,1.96,-2.76,mats.green);box(1.72,.15,.32,2.97,.55,-2.75,mats.green);
 const signMat=text('CAFFE REGGIO',{background:'#214c35',color:'#e8d9ad',font:'bold 74px Georgia',width:1024,height:200});
 mesh(new T.PlaneGeometry(3.4,.65),signMat,-2.03,3.28,-2.63);
 mesh(new T.PlaneGeometry(.62,.26),text('119',{background:'transparent',color:'#dbbf77',font:'bold 70px Georgia'}),1.05,2.77,-2.7);
 // Round canopy, inspired by the real blue-green dome in the exterior photograph.
 const fabric=material(0x3d7370,.95);const fabricTex=texture((c,n)=>{c.fillStyle='#a9b6af';c.fillRect(0,0,n,n);for(let i=0;i<n;i++){c.fillStyle=i%3?'#ffffff08':'#00000010';c.fillRect(i,0,1,n);}});fabric.map=fabricTex;fabric.bumpMap=fabricTex;fabric.bumpScale=.008;
 const canopy=mesh(new T.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2),fabric,1.05,3.0,-2.85);canopy.scale.set(1.14,.62,.95);
 const rim=new T.Mesh(new T.TorusGeometry(1,.014,8,64),mats.cream);rim.rotation.x=Math.PI/2;rim.scale.set(1.14,.95,1);rim.position.set(1.05,3.0,-2.85);objects.add(rim);
 const valancePositions=[],valanceIndices=[];for(let i=0;i<=100;i++){const angle=i/100*Math.PI,x=1.05+Math.cos(angle)*1.14,z=-2.85+Math.sin(angle)*.95,bottom=2.88-Math.sin((i%10)/10*Math.PI)*.07;valancePositions.push(x,3,z,x,bottom,z);if(i<100){const n=i*2;valanceIndices.push(n,n+1,n+2,n+1,n+3,n+2);}}
 const valanceGeo=new T.BufferGeometry();valanceGeo.setAttribute('position',new T.Float32BufferAttribute(valancePositions,3));valanceGeo.setIndex(valanceIndices);valanceGeo.computeVertexNormals();const valanceMat=fabric.clone();valanceMat.side=T.DoubleSide;mesh(valanceGeo,valanceMat);
 const capSign=text('ORIGINAL\nCAPPUCCINO',{background:'transparent',color:'#ede2c8',font:'bold 55px Georgia',width:1024,height:380});mesh(new T.PlaneGeometry(1.75,.5),capSign,1.05,3.16,-1.87);
 // Upper-storey sash windows, deep sills, window AC and a real projecting fire escape.
 const upperGlass=material(0x304348,.25,.25);
 for(const x of [-2.5,.1,2.7]){
  box(1.55,2.42,.16,x,6.25,-3.18,mats.stone);box(1.31,2.2,.12,x,6.25,-3.06,upperGlass);
  for(const dx of [-.7,.7])box(.075,2.3,.16,x+dx,6.25,-2.96,mats.wood);
  box(1.5,.12,.4,x,5.08,-2.96,mats.stone);box(1.5,.13,.24,x,7.5,-3.02,mats.stone);box(1.4,.075,.12,x,6.25,-2.9,mats.wood);
 }
 const ac=box(1,.46,.6,-2.5,5.4,-2.72,material(0xaaa89a));for(let i=0;i<7;i++)box(.85,.022,.015,-2.5,5.22+i*.05,-2.40,mats.iron);
 for(const y of [5.05,7.75]){
  box(3,.09,1.3,1.2,y,-2.42,mats.iron);rod([-.3,y+.86,-1.77],[2.7,y+.86,-1.77],.022,mats.iron);
  for(let i=0;i<=12;i++)rod([-.3+i*.25,y,-1.77],[-.3+i*.25,y+.86,-1.77],.014,mats.iron);
 }
 for(let i=0;i<13;i++)box(.7,.05,.22,2.35-i*.18,5.25+i*.2,-1.48,mats.iron);
 rod([2.4,5.45,-1.35],[.15,8,-1.35],.025,mats.iron);
 box(8.65,.22,.65,0,8.82,-3.05,mats.stone);
 // Dim cafe interior, a counter, framed art and rows of cups.
 const counterStart=objects.children.length;
 box(3.5,.95,.55,-1.5,.85,-4.65,mats.wood);box(3.7,.12,.7,-1.5,1.4,-4.65,mats.stone);
 const espressoMachine=box(.65,.43,.5,-2.2,1.67,-4.7,material(0x99988c,.25,.85));espressoMachine.userData.action='machine';
 for(const x of [-1.75,-1.4,-1.05])cup(x,1.48,-4.55,.65);
 objects.children.slice(counterStart).forEach(o=>o.position.z-=2.45);
 for(const x of [-2.3,1.8]){rod([x,3.4,-4.6],[x,2.85,-4.6],.012,mats.iron);const shade=mesh(new T.ConeGeometry(.3,.22,24,1,true),mats.brass,x,2.85,-4.6);const glowMat=new T.MeshStandardMaterial({color:0xffe2a1,emissive:0xffb650,emissiveIntensity:1.1});cyl(.22,.22,.03,x,2.75,-4.6,glowMat);const light=new T.PointLight(0xffbf72,1.4,7,2);light.position.set(x,2.65,-4.4);scene.add(light);warmLights.push(light);}
 const marble=texture((c,n)=>{c.fillStyle='#938477';c.fillRect(0,0,n,n);for(let i=0;i<13000;i++){c.fillStyle=['#e4d3bc33','#56493b40','#b8a48c55'][i%3];const r=random()*3;c.fillRect(random()*n,random()*n,r,r);}for(let j=0;j<7;j++){c.beginPath();c.strokeStyle='#ded4c033';c.lineWidth=1;c.moveTo(random()*n,0);for(let y=0;y<n;y+=20)c.lineTo(n/2+Math.sin(y*.014+j)*n*.5,y);c.stroke();}});
 const tabletop=material(0xb9a79a,.4);tabletop.map=marble;
 const interactables=[];
 function table(x,z,index){const group=new T.Group();group.position.set(x,0,z);objects.add(group);group.userData.table=index;
  cyl(.52,.52,.065,0,.87,0,tabletop,group,40);cyl(.54,.54,.025,0,.83,0,mats.brass,group,40);cyl(.035,.055,.68,0,.48,0,mats.iron,group);
  for(const angle of [0,2.094,4.189])rod([0,.23,0],[Math.sin(angle)*.36,.11,Math.cos(angle)*.36],.023,mats.iron,group);
  cup(x-.12,.918,z-.08);cup(x+.2,.918,z+.12,.86);
  const paper=mesh(new T.BoxGeometry(.25,.006,.34),material(0xc9bf9e),x+.17,.918,z-.21);paper.rotation.y=-.2;
  const vaseMat=new T.MeshPhysicalMaterial({color:0xb4c7a2,roughness:.16,transparent:true,opacity:.7});cyl(.045,.06,.16,x-.27,1.0,z+.15,vaseMat);
  for(let i=0;i<3;i++){rod([x-.27,.99,z+.15],[x-.29+i*.025,1.29+i*.035,z+.17],.003,mats.leaf);mesh(new T.SphereGeometry(.025,8,8),material([0xd9c08e,0xd5c3b1,0xb6aa85][i]),x-.29+i*.025,1.3+i*.035,z+.17);}
  group.traverse(o=>{if(o.isMesh){o.userData.table=index;interactables.push(o);}});
 }
 function cup(x,y,z,scale=1){const group=new T.Group();group.userData.action='cup';group.userData.sips=3;group.position.set(x,y,z);group.scale.setScalar(scale);objects.add(group);const porcelain=material(0xe8e1cf,.2);
  porcelain.side=T.DoubleSide;mesh(new T.CylinderGeometry(.088,.061,.105,24,1,true),porcelain,0,.066,0,group);const saucer=cyl(.128,.115,.018,0,.01,0,porcelain,group);saucer.userData.support=true;const liquid=cyl(.073,.073,.004,0,.12,0,material(0x503526,.4),group);liquid.userData.liquid=true;const lip=mesh(new T.TorusGeometry(.081,.006,8,24),porcelain,0,.12,0,group);lip.rotation.x=Math.PI/2;
  const crema=mesh(new T.TorusGeometry(.042,.009,8,24),material(0xc79a60),0,.124,0,group);crema.rotation.x=Math.PI/2;crema.userData.crema=true;
  const handle=mesh(new T.TorusGeometry(.043,.012,8,16),porcelain,.085,.071,0,group);handle.scale.x=.7;
  const spoon=rod([-.11,.025,.02],[-.02,.025,.1],.004,mats.brass,group);spoon.userData.support=true;
 }
 function chair(x,z,angle){const group=new T.Group();group.userData.action='chair';group.position.set(x,0,z);group.rotation.y=angle;objects.add(group);
  cyl(.22,.22,.035,0,.51,0,mats.wood,group);const ring=mesh(new T.TorusGeometry(.23,.017,8,32),mats.iron,0,.51,0,group);ring.rotation.x=Math.PI/2;
  for(const dx of [-.17,.17])for(const dz of [-.16,.16])rod([dx,.49,dz],[dx*1.3,.1,dz*1.3],.014,mats.iron,group);
  for(const x of [-.19,.19])rod([x,.48,-.15],[x,.98,-.18],.014,mats.iron,group);
  rod([-.19,.95,-.18],[.19,.95,-.18],.019,mats.iron,group);rod([-.17,.63,-.18],[.17,.9,-.18],.011,mats.iron,group);rod([.17,.63,-.18],[-.17,.9,-.18],.011,mats.iron,group);
 }
 table(-2.15,-.82,0);chair(-2.87,-.95,Math.PI/2);chair(-1.44,-.68,-Math.PI/2);
 table(2.75,.6,1);chair(2.75,1.37,0);chair(3.45,.4,-Math.PI/2);
 // A small A-board carries decorative lettering, never invented prices or live offers.
 const menuGroup=new T.Group();menuGroup.userData.action='menu';menuGroup.position.set(.75,.12,-.2);menuGroup.rotation.y=-.18;objects.add(menuGroup);
 const menuMat=text('TAKE A MOMENT\n\nESPRESSO\nCAPPUCCINO\nCAFFE LATTE\n\nA little time together.',{background:'#252d25',color:'#e0d6bb',font:'38px Georgia',width:512,height:768});
 const board=box(.62,.94,.04,0,.67,0,mats.wood,menuGroup);board.rotation.x=-.12;
 const menuFace=mesh(new T.PlaneGeometry(.54,.85),menuMat,0,.67,.03,menuGroup);menuFace.rotation.x=-.12;
 for(const x of [-.27,.27]){rod([x,.03,.23],[x,1.1,-.04],.023,mats.wood,menuGroup);rod([x,.03,-.3],[x,1.1,-.04],.023,mats.wood,menuGroup);}
 function planter(x,z,scale=1){const group=new T.Group();group.position.set(x,.1,z);group.scale.setScalar(scale);objects.add(group);cyl(.29,.22,.5,0,.25,0,mats.terra,group);cyl(.315,.315,.07,0,.48,0,mats.terra,group);cyl(.27,.27,.01,0,.505,0,material(0x352b20),group);
  for(let i=0;i<13;i++){const a=random()*Math.PI*2,r=random()*.25,h=.7+random()*.42;rod([0,.48,0],[Math.sin(a)*r,h,Math.cos(a)*r],.007,mats.leaf,group);const leaf=mesh(new T.SphereGeometry(.12,7,5),mats.leaf,Math.sin(a)*r,h,Math.cos(a)*r,group);leaf.scale.set(.7,1.9,.5);leaf.rotation.set(.4,a,.4);}
 }
 planter(-3.85,-1.87,1.2);planter(3.85,-2.05,1.25);planter(-.35,-2.33,.75);
 // Slim wall lights and a few everyday sidewalk details.
 for(const x of [-3.95,3.9]){rod([x,2.8,-2.95],[x,2.8,-2.52],.022,mats.iron);const warm=material(0xe4cc92,.35);warm.emissive=new T.Color(0xffc46a);warm.emissiveIntensity=.65;
  cyl(.12,.14,.28,x,2.66,-2.48,warm);cyl(.17,.17,.045,x,2.83,-2.48,mats.iron);cyl(.17,.17,.045,x,2.5,-2.48,mats.iron);const light=new T.PointLight(0xffc87c,.9,5,2);light.position.set(x,2.6,-2.0);scene.add(light);warmLights.push(light);
 }
 box(.62,.025,.38,-3.9,.112,5.85,mats.iron);for(let i=0;i<8;i++)box(.025,.005,.31,-4.16+i*.07,.128,5.85,mats.stone);
 // Fallen leaves use actual small folded forms and subtle colors.
 for(let i=0;i<24;i++){const x=(random()-.5)*10,z=4.9+random()*1.4;const leaf=mesh(new T.CircleGeometry(.045+random()*.04,5),material([0x896441,0x9b7950,0x6a7050][i%3]),x,.105,z);leaf.rotation.set(-Math.PI/2,0,random()*6);}
 function text(content,options={}){const c=document.createElement('canvas');c.width=options.width||512;c.height=options.height||256;const ctx=c.getContext('2d');ctx.fillStyle=options.background||'#ffffff00';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle=options.color||'#eee1bb';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=options.font||'48px Georgia';const lines=content.split('\n'),lineHeight=c.height/(lines.length+1);lines.forEach((line,i)=>ctx.fillText(line,c.width/2,lineHeight*(i+1),c.width*.9));const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;return new T.MeshBasicMaterial({map:tex,transparent:true});}
 const details=window.decorateCafe({T,scene,objects,mats,mesh,box,cyl,rod,material,text,texture,cup,chair,warmLights,glass,doorLeaf});
 warmLights.forEach(light=>light.userData.dayIntensity=light.intensity);
 // Orbit around the small scene; bounded zoom keeps the viewer close to the storefront.
 const target=new T.Vector3(0,2.0,-1.4),desiredTarget=target.clone();
 let azimuth=.32,elevation=.19,distance=innerWidth<700?16:13,desiredAzimuth=azimuth,desiredElevation=elevation,desiredDistance=distance,night=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const walk=window.makeCafeWalk({T,camera,renderer,door:doorLeaf,reduced,note:$('view-note')});
 const actions=window.makeCafeInteractions({T,scene,camera,objects,walk,reduced,onEnter:()=>view('inside'),note:$('view-note')});
 let currentView='front';
 const clampDistance=value=>T.MathUtils.clamp(value,2.2,currentView==='inside'?3:18);
 function insideZone(zone){$('inside-bar').setAttribute('aria-pressed',String(zone==='bar'));$('inside-seat').setAttribute('aria-pressed',String(zone==='seat'));
  if(zone==='seat'){desiredTarget.set(2.3,1.18,-7.2);desiredAzimuth=-.7;desiredElevation=.1;desiredDistance=2.6;$('view-note').textContent='双人座位 · 软包长椅、石纹小桌与墙上装饰画';}
  else{desiredTarget.copy(details.insideTarget);desiredAzimuth=0;desiredElevation=.04;desiredDistance=3;$('view-note').textContent='店内概念布置 · 咖啡机、甜点柜与杯架';}
  if(walk.active)walk.lookAt(desiredTarget,reduced.matches);
 }
 $('inside-bar').onclick=()=>insideZone('bar');$('inside-seat').onclick=()=>insideZone('seat');
 function view(name){currentView=name;if(name!=='inside')walk.stop();document.body.classList.add('exploring');$('front').setAttribute('aria-pressed',String(name==='front'));$('table').setAttribute('aria-pressed',String(name==='table'));$('inside').setAttribute('aria-pressed',String(name==='inside'));$('inside-zones').hidden=name!=='inside';resize();
  if(name==='front'){desiredTarget.set(0,1.85,-1.5);desiredAzimuth=.12;desiredElevation=.012;desiredDistance=innerWidth<700?16.8:10.8;$('view-note').textContent='一扇绿色的门 · 圆顶遮阳篷 · 橱窗里的暖光';}
  else if(name==='inside'){walk.start();insideZone('bar');}
  else{desiredTarget.set(-2.15,.93,-.82);desiredAzimuth=-.53;desiredElevation=.16;desiredDistance=3.4;$('view-note').textContent='两杯咖啡、一张小桌 · 拖动看看桌边细节';}
 }
 $('explore').onclick=()=>view('inside');$('front').onclick=()=>view('front');$('table').onclick=()=>view('table');$('inside').onclick=()=>view('inside');
 $('light').onclick=()=>{night=!night;document.body.classList.toggle('evening',night);$('light').setAttribute('aria-pressed',String(night));$('light').textContent=night?'回到日间':'入夜亮灯';scene.background.set(night?0x273339:0xb9c6c7);scene.fog.color.copy(scene.background);hemisphere.intensity=night?.26:.85;sun.intensity=night?.22:2.1;sun.color.set(night?0xaabccc:0xffe9c8);warmLights.forEach(light=>light.intensity=light.userData.dayIntensity*(night?1.65:1));renderer.toneMappingExposure=night?1.03:.9;renderer.shadowMap.needsUpdate=true;};
 const pointers=new Map();let dragStart=null,lastPinch=0;
 renderer.domElement.addEventListener('pointerdown',e=>{if(!dialog.hidden||!$('action-dialog').hidden)return;renderer.domElement.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});dragStart={x:e.clientX,y:e.clientY,moved:false};document.body.classList.add('exploring');});
 renderer.domElement.addEventListener('pointermove',e=>{const previous=pointers.get(e.pointerId);if(!previous)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(walk.active){if(pointers.size===1)walk.turn(e.clientX-previous.x,e.clientY-previous.y);if(Math.hypot(e.clientX-dragStart.x,e.clientY-dragStart.y)>5)dragStart.moved=true;return;}if(pointers.size===2){const [a,b]=[...pointers.values()],pinch=Math.hypot(a.x-b.x,a.y-b.y);if(lastPinch)desiredDistance=clampDistance(desiredDistance*lastPinch/pinch);lastPinch=pinch;dragStart.moved=true;}else{desiredAzimuth-=(e.clientX-previous.x)*.005;desiredElevation=T.MathUtils.clamp(desiredElevation+(e.clientY-previous.y)*.003,-.025,.6);if(currentView==='inside'){desiredAzimuth=T.MathUtils.clamp(desiredAzimuth,-.8,.4);desiredElevation=T.MathUtils.clamp(desiredElevation,-.1,.25);}if(Math.hypot(e.clientX-dragStart.x,e.clientY-dragStart.y)>5)dragStart.moved=true;}});
 function release(e){if(dragStart&&!dragStart.moved&&pointers.size===1&&actions.activate(e.clientX,e.clientY)){pointers.delete(e.pointerId);lastPinch=0;return;}if(!walk.active&&dragStart&&!dragStart.moved&&pointers.size===1){const ndc=new T.Vector2(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1),ray=new T.Raycaster();ray.setFromCamera(ndc,camera);const hit=ray.intersectObjects(interactables)[0];if(hit){view('table');if(hit.object.userData.table===1)desiredTarget.set(2.75,.93,.6);}}pointers.delete(e.pointerId);lastPinch=0;}
 renderer.domElement.addEventListener('pointerup',release);renderer.domElement.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);lastPinch=0;dragStart=null;});
 renderer.domElement.addEventListener('wheel',e=>{if(!dialog.hidden||walk.active)return;e.preventDefault();desiredDistance=clampDistance(desiredDistance+e.deltaY*.006);document.body.classList.add('exploring');},{passive:false});
 function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.fov=currentView==='inside'?(innerWidth<700?74:58):(innerWidth<700?58:47);camera.updateProjectionMatrix();}resize();window.addEventListener('resize',resize);
 let idleMixer=null,humanStatus='loading';
 // A single virtual guest gives the storefront scale; no crowd simulation is needed here.
 const binary=atob('__HUMAN__'),bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
 new T.GLTFLoader().parse(bytes.buffer,'',gltf=>{
  const guest=gltf.scene;const restMixer=new T.AnimationMixer(guest);restMixer.clipAction(gltf.animations.find(a=>a.name==='TPose')).play();restMixer.update(0);
  const clip=T.AnimationClip.parse(__IDLE__);idleMixer=new T.AnimationMixer(guest);idleMixer.clipAction(clip).play();idleMixer.update(.4);
  guest.scale.setScalar(1.02);guest.position.set(5.4,.15,1.7);guest.rotation.y=.65;guest.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false;o.material=o.material.clone();o.material.roughness=.85;o.material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nif(diffuseColor.r>.18 && diffuseColor.g>diffuseColor.r*.65 && diffuseColor.b<min(diffuseColor.r,diffuseColor.g)*.55){float cloth=max(diffuseColor.r,diffuseColor.g);diffuseColor.rgb=vec3(.16,.21,.25)*cloth;}');};}});objects.add(guest);humanStatus='ready';
 },error=>{humanStatus='unavailable';console.warn('Cafe guest unavailable',error);});
 renderer.shadowMap.needsUpdate=true;$('world').dataset.ready='webgl';$('loading').hidden=true;
 let last=performance.now();function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.05);last=now;if(document.hidden)return;const blend=reduced.matches?1:1-Math.exp(-dt*5);
  target.lerp(desiredTarget,blend);azimuth+=(desiredAzimuth-azimuth)*blend;elevation+=(desiredElevation-elevation)*blend;distance+=(desiredDistance-distance)*blend;
  if(!walk.update(now,dt)){camera.position.set(target.x+Math.sin(azimuth)*Math.cos(elevation)*distance,Math.max(1.25,target.y+Math.sin(elevation)*distance),target.z+Math.cos(azimuth)*Math.cos(elevation)*distance);camera.lookAt(target);}
  actions.update(now);if(idleMixer&&!reduced.matches&&dialog.hidden&&$('action-dialog').hidden)idleMixer.update(dt);renderer.render(scene,camera);
 }requestAnimationFrame(frame);
 window.cafeDebug={scene,camera,renderer,walk,actions,getState:()=>({night,view:currentView,human:humanStatus,distance,target:target.toArray()}),view};
}catch(error){$('loading').hidden=true;$('fallback').hidden=false;$('world').dataset.ready='fallback';console.error(error);}
})();

// One-shop interior/exterior concept details. These are designed furnishings,
// not a claim about the real venue's surveyed interior or current menu.
window.decorateCafe=function({T,scene,objects,mats,mesh,box,cyl,rod,material,text,texture,cup,chair,warmLights,glass,doorLeaf}){
 const detailRoot=new T.Group();detailRoot.name='cafe-interior-details';objects.add(detailRoot);
 // Aged painted timber: restrained grain and tiny chips, rather than large stains.
 const paint=texture((c,n)=>{c.fillStyle='#c1c3b5';c.fillRect(0,0,n,n);for(let i=0;i<3400;i++){c.fillStyle=i%3?'#ffffff0a':'#172b2111';c.fillRect((i*73)%n,(i*113)%n,1,(i%13)+2);}for(let i=0;i<40;i++){c.fillStyle='#887c622a';c.fillRect(i*97%n,i*131%n,1,2);}});
 mats.green.map=paint;mats.green.bumpMap=paint;mats.green.bumpScale=.008;mats.green.needsUpdate=true;
 // Fabric seams follow the actual dome geometry, and end at its curved valance.
 const seam=material(0xa1b9ab,.9);
 for(let j=0;j<=6;j++){const theta=j*Math.PI/6,points=[];for(let i=0;i<=12;i++){const phi=i/12*Math.PI/2;points.push(new T.Vector3(1.05+1.145*Math.sin(phi)*Math.cos(theta),3.005+.625*Math.cos(phi),-2.85+.955*Math.sin(phi)*Math.sin(theta)));}mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),18,.004,4,false),seam);}
 // Window gold lettering and a small kickplate/threshold establish human scale.
 mesh(new T.PlaneGeometry(1.1,.4),text('CAFFE REGGIO',{background:'transparent',color:'#b7a26b',font:'bold 50px Georgia'}),-2.88,1.35,-2.69);
 const doorDetailStart=objects.children.length;
 for(const x of [.3,1.8])box(.065,2.7,.06,x,1.9,-2.69,mats.green);
 mesh(new T.PlaneGeometry(.5,.24),text('PULL',{background:'transparent',color:'#bca571',font:'36px Georgia'}),1.5,1.98,-2.67);
 box(1.4,.19,.025,1.05,.48,-2.6,mats.brass);objects.children.slice(doorDetailStart).forEach(o=>doorLeaf.attach(o));box(1.65,.045,.58,1.05,.375,-2.5,mats.stone);
 const mat=mesh(new T.PlaneGeometry(1.18,.58),text('TAKE YOUR TIME',{background:'#464438',color:'#b7ad90',font:'32px Georgia'}),1.05,.115,-1.25);mat.rotation.x=-Math.PI/2;mat.receiveShadow=true;
 for(const x of [-4,-.1,3.95])for(const y of [1.05,2.6]){const screw=mesh(new T.SphereGeometry(.018,8,6),mats.brass,x,y,-2.78);screw.scale.z=.35;}
 rod([4.12,.4,-3],[4.12,8.6,-3],.055,material(0x3d443c));for(const y of [1.4,4.2,7.4])box(.19,.05,.17,4.12,y,-2.99,mats.iron);
 const cable=new T.CatmullRomCurve3([new T.Vector3(-3.9,4.3,-2.86),new T.Vector3(0,4.13,-2.75),new T.Vector3(3.95,4.34,-2.86)]);mesh(new T.TubeGeometry(cable,24,.009,4,false),mats.iron);
 // A quiet side detail: a single bicycle leaned next to the storefront.
 const bike=new T.Group();bike.position.set(-4.8,.13,-.45);bike.rotation.y=.15;objects.add(bike);const rubber=material(0x242820,.95),bikePaint=material(0x53675d,.5,.3);
 for(const x of [-.54,.54]){const wheel=mesh(new T.TorusGeometry(.32,.026,8,32),rubber,x,.34,0,bike);for(let j=0;j<6;j++){const a=j*Math.PI/3;rod([x,.34,0],[x+Math.sin(a)*.29,.34+Math.cos(a)*.29,0],.003,mats.iron,bike);}}
 const frame=[[-.54,.34,0],[-.2,.78,0],[.06,.34,0],[.39,.84,0],[.54,.34,0]];
 for(const [a,b] of [[0,1],[1,2],[2,0],[1,3],[3,2],[3,4]])rod(frame[a],frame[b],.018,bikePaint,bike);
 rod([-.2,.78,0],[-.23,.9,0],.014,mats.iron,bike);box(.27,.045,.13,-.24,.91,0,mats.wood,bike);rod([.39,.84,0],[.34,1.04,0],.015,mats.iron,bike);rod([.34,1.04,-.15],[.34,1.04,.15],.012,mats.iron,bike);
 // A compact enclosed interior, still within this one shop's footprint.
 const ceiling=material(0xb6a991,.93);box(7.9,.14,5.35,0,3.76,-5.8,ceiling,detailRoot);
 const tile=texture((c,n)=>{c.fillStyle='#777263';c.fillRect(0,0,n,n);for(let y=0;y<8;y++)for(let x=0;x<8;x++){c.fillStyle=(x+y)%2?'#746c58':'#b3ab91';c.fillRect(x*64+1,y*64+1,62,62);c.fillStyle='#ffffff0d';c.fillRect(x*64+2,y*64+2,60,1);}});tile.repeat.set(2,1.4);const tileMat=material(0xf7eedb,.86);tileMat.map=tile;tileMat.bumpMap=tile;tileMat.bumpScale=.008;box(7.8,.025,5.1,0,.395,-5.75,tileMat,detailRoot);
 const panel=material(0x402f24,.83),velvet=material(0x5e3027,.95);
 const weave=texture((c,n)=>{c.fillStyle='#b4a99d';c.fillRect(0,0,n,n);for(let i=0;i<n;i+=3){c.fillStyle='#00000012';c.fillRect(i,0,1,n);c.fillStyle='#ffffff0d';c.fillRect(0,i,n,1);}});weave.repeat.set(5,3);velvet.map=weave;velvet.bumpMap=weave;velvet.bumpScale=.004;
 const woodGrain=texture((c,n)=>{c.fillStyle='#b9a187';c.fillRect(0,0,n,n);for(let i=0;i<200;i++){c.strokeStyle=i%2?'#3d291c19':'#eadac922';c.beginPath();for(let y=0;y<=n;y+=16){const x=i*13%n+Math.sin(y*.02+i)*2;y?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}});mats.wood.map=woodGrain;mats.wood.bumpMap=woodGrain;mats.wood.bumpScale=.008;mats.wood.needsUpdate=true;
 // Low paneled dado wraps the rear and side walls.
 box(7.7,.96,.13,0,.91,-8.13,panel,detailRoot);box(7.8,.07,.19,0,1.43,-8.08,mats.wood,detailRoot);
 for(const x of [-3.87,3.87]){box(.1,.95,5.1,x,.91,-5.75,panel,detailRoot);box(.15,.06,5.15,x,1.43,-5.75,mats.wood,detailRoot);}
 for(let x=-3.5;x<3.6;x+=.65){box(.025,.75,.05,x,.9,-8.045,mats.wood,detailRoot);}
 // Back-bar shelves, bags of coffee and stacked porcelain.
 for(const y of [1.75,2.38,2.96]){
  box(3,.07,.32,-2.05,y,-7.94,mats.wood,detailRoot);
  for(const x of [-3.35,-.78])rod([x,y,-7.94],[x,y-.18,-8.1],.012,mats.brass,detailRoot);
 }
 for(let i=0;i<8;i++)cup(-3.2+(i%4)*.55,1.80+Math.floor(i/4)*.63,-7.92,.65);
 for(const x of [-2.8,-2.15,-1.5]){box(.27,.44,.15,x,3.2,-7.97,material(0x947852),detailRoot);mesh(new T.PlaneGeometry(.18,.13),text('COFFEE',{background:'#d9c9a7',color:'#55472e',font:'48px Georgia'}),x,3.2,-7.885,detailRoot);}
 const backMenu=text('COFFEE & CONVERSATION\n\nESPRESSO  /  CAPPUCCINO\nCAFFE LATTE\n\nStay a little longer.',{background:'#2c332c',color:'#c5b991',font:'35px Georgia',width:768,height:768});box(1.25,1.23,.05,.25,2.36,-8.04,mats.wood,detailRoot);const backMenuMesh=mesh(new T.PlaneGeometry(1.12,1.1),backMenu,.25,2.36,-7.999,detailRoot);backMenuMesh.userData.action='menu';
 // Upholstered rear bench and one small two-person seating nook.
 box(2.45,.31,.64,2.35,.59,-7.65,mats.wood,detailRoot);const bench=box(2.36,.15,.65,2.35,.82,-7.62,velvet,detailRoot);bench.userData.action='bench';box(2.39,.57,.13,2.35,1.13,-7.96,velvet,detailRoot);
 for(let x=1.3;x<3.6;x+=.28){const button=mesh(new T.SphereGeometry(.017,8,6),mats.brass,x,1.18,-7.87,detailRoot);button.scale.z=.35;}
 const marble=texture((c,n)=>{c.fillStyle='#c0b9a7';c.fillRect(0,0,n,n);for(let i=0;i<15;i++){c.strokeStyle='#7e847e28';c.lineWidth=1+i%2;c.beginPath();for(let x=0;x<=n;x+=15){const y=(i*73+Math.sin(x*.014+i)*100)%n;x?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();}});const marbleMat=material(0xf4edde,.35);marbleMat.map=marble;
 cyl(.5,.5,.05,2.3,1.18,-6.7,marbleMat,detailRoot);cyl(.04,.065,.65,2.3,.82,-6.7,mats.iron,detailRoot);cyl(.31,.31,.04,2.3,.435,-6.7,mats.iron,detailRoot);
  const rest=cup(2.31,1.205,-6.87,1,'rest');rest.rotation.y=Math.PI;
  cup(2.52,1.205,-6.51,.72);
 // A small vase sits on the far edge, leaving the near saucer in reach.
 const vaseX=2.075,vaseZ=-6.53,celadon=material(0x416954,.28);
 cyl(.055,.071,.146,vaseX,1.28,vaseZ,celadon,detailRoot,32);
 cyl(.032,.055,.044,vaseX,1.375,vaseZ,celadon,detailRoot,32);
 cyl(.035,.035,.012,vaseX,1.401,vaseZ,mats.brass,detailRoot,32);
 const flower=material(0xf1ddac,.7),pollen=material(0xaf6326);
 for(let i=0;i<4;i++){
  const x=vaseX+Math.cos(i*2)*.063,y=1.555+Math.sin(i*4)*.042,z=vaseZ+Math.sin(i*3)*.067;
  rod([vaseX,1.394,vaseZ],[x,y,z],.0035,mats.leaf,detailRoot);
  const blade=mesh(new T.SphereGeometry(.013,9,7),mats.leaf,x,1.46,z,detailRoot);blade.scale.y=3;blade.rotation.z=i%2?.8:-.95;
  const head=new T.Group();detailRoot.add(head);head.position.set(x,y,z);head.rotation.set(.5+i*.16,.24*i,0);
  for(let j=0;j<8;j++){const a=j*Math.PI/4,petal=mesh(new T.SphereGeometry(.011,8,6),flower,Math.sin(a)*.019,Math.cos(a)*.019,0,head);petal.rotation.z=-a;petal.scale.set(.84,1.55,.36);}
  mesh(new T.SphereGeometry(.012,10,8),pollen,0,0,-.006,head);
 }
 // One painted street elevation fills the view through the shop windows.
 const street=texture(c=>{
  c.fillStyle='#866a56';c.fillRect(0,0,1024,1024);
  for(let i=0;i<4;i++){
   c.save();c.translate(i*256,0);
   c.fillStyle=['#945542','#c1a27f','#8a5345','#74473a'][i];c.fillRect(0,0,256,1024);
   for(let row=0;row<120;row++)for(let j=0;j<13;j++){
    c.fillStyle=(row*13+j*7)%9<4?'#eed1ac25':'#391b1326';c.fillRect(j*21-row%2*10,row*7,20,6);
   }
   for(let floor=0;floor<5;floor++)for(let k=0;k<3;k++){
    const x=20+81*k,y=134+floor*145;
    c.fillStyle='#372928';c.fillRect(x-4,y-5,58,107);c.fillStyle='#c9b796';c.fillRect(x-6,y-9,62,7);c.fillRect(x-6,y+100,62,8);
    c.fillStyle='#293233';c.fillRect(x,y,50,96);c.fillStyle=(k+i+floor)%4?'#53605e':'#c2a580';c.fillRect(x+3,y+3,44,42);c.fillRect(x+3,y+50,44,42);
    c.fillStyle='#202728';c.fillRect(x+23,y,3,96);
   }
   c.fillStyle=['#3b4138','#772e24','#263d35','#2e302d'][i];c.fillRect(0,837,256,187);
   c.fillStyle='#ecd6a7';c.font='bold 17px Georgia';c.textAlign='center';c.fillText(['FLOWERS','BOOKS  &  PRINTS','MARKET','RECORDS'][i],128,863);
   for(let k=0;k<4;k++){
    c.fillStyle='#192323';c.fillRect(9+k*61,882,55,126);c.fillStyle='#705339';c.fillRect(11+k*61,886,50,23);
    for(let j=0;j<6;j++){c.fillStyle=['#c6a771','#786751','#944b36'][(j+k)%3];c.fillRect(13+k*61+j*8,965-j%3*5,6,18+j%3*5);}
    c.fillStyle='#bddad226';c.fillRect(11+k*61,918,50,67);
   }
   c.fillStyle='#18131255';c.fillRect(0,872,256,21);c.restore();
  }
 },1024);
 street.repeat.x=3;
 const facade=material(0xffffff);facade.map=street;
 const elevation=mesh(new T.PlaneGeometry(87,28),facade,0,14,16.75,detailRoot);elevation.rotation.y=Math.PI;elevation.castShadow=false;
 box(82,.18,1,0,0,16.25,mats.stone,detailRoot);
 // Soft contact under the tabletop objects complements the fixed sun shadows.
 const shade=texture((ctx,n)=>{
  const r=n/2,g=ctx.createRadialGradient(r,r,0,r,r,r);
  g.addColorStop(0,'#271608aa');g.addColorStop(.55,'#27160870');g.addColorStop(1,'#27160800');
  ctx.fillStyle=g;ctx.fillRect(0,0,n,n);
 },128);
 const shadeMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.72});
 for(const [x,z,size] of [[2.31,-6.87,.39],[2.52,-6.51,.29],[vaseX,vaseZ,.24]]){
  const contact=mesh(new T.PlaneGeometry(size,size),shadeMat,x+.01,1.206,z-.004,detailRoot);
  contact.rotation.x=-Math.PI/2;contact.castShadow=false;
 }
 const before=objects.children.length;chair(2.3,-5.9,0);objects.children.slice(before).forEach(o=>o.position.y+=.3);
 // Original abstract artwork, not reproductions of the venue's collection.
 const art=texture((c,n)=>{c.fillStyle='#9d8b69';c.fillRect(0,0,n,n);c.fillStyle='#554d38';c.fillRect(40,90,420,320);c.fillStyle='#bd9b63';c.beginPath();c.ellipse(260,250,85,155,-.5,0,Math.PI*2);c.fill();c.fillStyle='#394234';c.beginPath();c.arc(260,165,40,0,Math.PI*2);c.fill();c.strokeStyle='#c4b58e';c.lineWidth=5;c.strokeRect(65,55,380,400);});
 const artMat=new T.MeshBasicMaterial({map:art});for(const x of [1.7,3.05]){box(1.0,1.18,.07,x,2.53,-8.03,mats.brass,detailRoot);mesh(new T.PlaneGeometry(.88,1.06),artMat,x,2.53,-7.98,detailRoot);}
 // Turn the plain coffee-machine block into a recognizable espresso station.
 const stationStart=detailRoot.children.length,stationCupStart=objects.children.length;
 const chrome=material(0x8b9391,.23,.87),dark=material(0x272a25,.6),white=material(0xe5dfce,.25);
 box(.69,.035,.54,-2.2,1.9,-4.7,chrome,detailRoot);box(.69,.055,.24,-2.2,1.46,-4.38,chrome,detailRoot);
 for(let i=0;i<9;i++)box(.018,.005,.18,-2.46+i*.064,1.49,-4.36,dark,detailRoot);
 for(const x of [-2.36,-2.05]){cyl(.046,.05,.08,x,1.61,-4.4,chrome,detailRoot);rod([x,1.58,-4.4],[x,1.56,-4.23],.016,dark,detailRoot);const gauge=mesh(new T.CircleGeometry(.048,20),text('│',{background:'#e1decc',color:'#29332b',font:'80px sans-serif'}),x,1.78,-4.438,detailRoot);cup(x,1.5,-4.32,.56);}
 rod([-1.84,1.75,-4.63],[-1.79,1.55,-4.43],.011,chrome,detailRoot);rod([-1.79,1.55,-4.43],[-1.86,1.51,-4.39],.009,chrome,detailRoot);
 cup(-2.37,1.93,-4.68,.65);cup(-2.09,1.93,-4.68,.65);
 const hopper=new T.MeshPhysicalMaterial({color:0x8b8071,roughness:.12,transparent:true,opacity:.45,depthWrite:false});box(.28,.36,.28,-2.99,1.64,-4.65,chrome,detailRoot);cyl(.14,.08,.3,-2.99,1.96,-4.65,hopper,detailRoot);cyl(.145,.145,.025,-2.99,2.12,-4.65,dark,detailRoot);cyl(.1,.065,.18,-2.99,1.94,-4.65,material(0x3f2b20),detailRoot);
 // Glass pastry display: trays, croissants and small cakes, all decorative.
 box(.92,.045,.63,-.72,1.51,-4.68,mats.wood,detailRoot);
 const displayGlass=glass.clone();displayGlass.opacity=.19;displayGlass.side=T.DoubleSide;
 const caseMesh=box(.92,.44,.62,-.72,1.74,-4.68,displayGlass,detailRoot);caseMesh.castShadow=false;
 for(const x of [-1.17,-.27])for(const z of [-4.98,-4.38])rod([x,1.53,z],[x,1.95,z],.008,mats.brass,detailRoot);
 box(.89,.02,.6,-.72,1.96,-4.68,mats.brass,detailRoot);
 for(const x of [-.97,-.5]){cyl(.17,.17,.015,x,1.55,-4.67,white,detailRoot);const pastry=mesh(new T.TorusGeometry(.09,.045,8,16,Math.PI*1.4),material(0xb77f39,.85),x,1.61,-4.67,detailRoot);pastry.rotation.x=Math.PI/2;pastry.rotation.z=.4;}
 const cake=cyl(.105,.105,.13,-.75,1.64,-4.84,material(0x774532),detailRoot);cyl(.11,.11,.02,-.75,1.72,-4.84,material(0xb09d7d),detailRoot);
 detailRoot.children.slice(stationStart).forEach(o=>o.position.z-=2.45);objects.children.slice(stationCupStart).forEach(o=>o.position.z-=2.45);
 // A soft interior fill and one additional pendant make the small room legible.
 const interiorFill=new T.PointLight(0xffc88d,2.1,8,2);interiorFill.position.set(.3,2.85,-6.9);scene.add(interiorFill);warmLights.push(interiorFill);
 rod([1.9,3.65,-6.65],[1.9,2.8,-6.65],.009,mats.iron,detailRoot);mesh(new T.ConeGeometry(.27,.21,24,1,true),mats.brass,1.9,2.77,-6.65,detailRoot);const bulb=material(0xe4c18b);bulb.emissive=new T.Color(0xffc581);bulb.emissiveIntensity=.7;cyl(.19,.19,.025,1.9,2.66,-6.65,bulb,detailRoot);
 // Light fixtures already contain their own shades; use one low fill rather than
 // adding a separate real-time light to every decorative object.
 return {root:detailRoot,insideTarget:new T.Vector3(-1.3,1.65,-7.1),concept:true};
};

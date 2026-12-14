// Porcelain stays in the same scale as the tables. Only the vessel travels.
window.makeCafeCups=function({T,objects,mesh,rod,material,mats,texture}){
 const porcelain=material(0xf5efdc,.23),stripe=material(0x275747,.34);
 function lathe(profile){return new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),48);}
 const bowl=lathe([[0,.021],[.037,.021],[.043,.025],[.047,.035],[.065,.046],[.078,.066],[.086,.095],[.087,.118],[.085,.122],[.081,.121],[.08,.114],[.079,.096],[.071,.070],[.06,.055],[.04,.042],[0,.04]]);
 const curve=new T.CatmullRomCurve3([[.08,.103,0],[.119,.104,0],[.126,.085,0],[.111,.062,0],[.069,.051,0]].map(p=>new T.Vector3(...p)));
 const handle=new T.TubeGeometry(curve,22,.009,8,false);
 const saucer=lathe([[0,.002],[.093,.002],[.135,.014],[.136,.02],[.131,.023],[.081,.016],[.048,.021],[0,.021]]);
 function ring(parent,r,y){const band=mesh(new T.TorusGeometry(r,.002,6,48),stripe,0,y,0,parent);band.rotation.x=Math.PI/2;}
 const surfaces={};
 for(const kind of ['latte','espresso','cappuccino']){
  const mat=material(0xffffff,.38);
  mat.map=texture(ctx=>{
   const dark=kind==='espresso',g=ctx.createRadialGradient(125,118,25,128,128,130);
   g.addColorStop(0,dark?'#402010':'#a35b28');g.addColorStop(.83,dark?'#652f13':'#b56b33');g.addColorStop(.96,dark?'#ba8043':'#dfaf69');g.addColorStop(1,'#663714');ctx.fillStyle=g;ctx.fillRect(0,0,256,256);
   for(let i=0;i<320;i++){const a=i*2.4,r=111+i%17;ctx.fillStyle=i%3?'#ffdeaa66':'#51220944';ctx.beginPath();ctx.arc(128+r*Math.cos(a),128+r*Math.sin(a),1+i%3,0,Math.PI*2);ctx.fill();}
   if(dark)return;
   ctx.translate(128,128);ctx.rotate(-.35);ctx.fillStyle='#ffeed2';
   if(kind==='latte'){
    for(let i=0;i<7;i++)for(const side of [-1,1]){ctx.beginPath();ctx.ellipse(side*(41-i*4),42-i*15,52-i*5,8,side*(-.35-i*.045),0,Math.PI*2);ctx.fill();}
    ctx.beginPath();ctx.moveTo(-3,81);ctx.lineTo(-5,-56);ctx.bezierCurveTo(-48,-84,-10,-109,0,-84);ctx.bezierCurveTo(13,-109,42,-83,6,-55);ctx.lineTo(2,81);ctx.fill();
   }else{
    ctx.beginPath();ctx.moveTo(0,84);ctx.bezierCurveTo(-155,-13,-52,-116,0,-52);ctx.bezierCurveTo(52,-116,155,-13,0,84);ctx.fill();
    ctx.strokeStyle='#fff0d4aa';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,99,.6,5.85);ctx.stroke();
   }
  },256);surfaces[kind]=mat;
 }
 function fill(vessel){
  const {drink,sips}=vessel.userData,liquid=vessel.getObjectByName('coffee');
  liquid.visible=sips>0;liquid.material=surfaces[drink];
  liquid.position.y=[.044,.062,.086,.114][sips];liquid.scale.setScalar([0,.86,.96,1][sips]);
 }
 function cup(x,y,z,scale=1,role='guest'){
  const base=new T.Group();base.scale.setScalar(scale);base.position.set(x,y,z);objects.add(base);
  mesh(saucer,porcelain,0,0,0,base);ring(base,.127,.022);
  rod([-.119,.027,-.061],[-.082,.027,.095],.004,mats.brass,base);
  const spoon=mesh(new T.SphereGeometry(.016,14,8),mats.brass,-.084,.027,.085,base);spoon.scale.set(.86,.26,1.48);
  if(role==='rest'){base.userData.action='rest';return base;}
  const vessel=new T.Group();vessel.position.copy(base.position);vessel.scale.copy(base.scale);objects.add(vessel);
  vessel.userData={action:'cup',sips:3,drink:'cappuccino',role};
  mesh(bowl,porcelain,0,0,0,vessel);mesh(handle,porcelain,0,0,0,vessel);ring(vessel,.086,.109);
  const liquid=mesh(new T.CircleGeometry(.08,48),surfaces.cappuccino,0,.114,0,vessel);liquid.rotation.x=-Math.PI/2;liquid.name='coffee';
  return vessel;
 }
 return {cup,fill};
};

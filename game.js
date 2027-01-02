import {RoundedBoxGeometry} from './rounded.js'
import * as T from './three.js'
const $=s=>document.getElementById(s),P=Math.PI,{sin,cos,abs,min,max,random:r}=Math,V=T.Vector3
const scene=new T.Scene,cam=new T.PerspectiveCamera(60,1,.08,420),renderer=$('world').getContext('webgl2',{antialias:true})?new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:false}):software()
const resize=()=>{cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?max(78,Math.atan(.426/cam.aspect)*360/P):57;cam.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,1.6,Math.sqrt(2600000/innerWidth/innerHeight)));renderer.setSize(innerWidth,innerHeight)}
resize();onresize=resize
scene.fog=new T.FogExp2(0xffe8ca,.012)
scene.add(new T.HemisphereLight(0xfff5ea,0x9db1df,1.58))
let sun=new T.DirectionalLight(0xffe4ba,2.45);sun.position.set(6,10,-6);scene.add(sun);let key=new T.DirectionalLight(0xfff1d9,1.32);key.position.set(-4,6,5);scene.add(key)
const moonlight={value:0}
const skyTime={value:0},dusk={value:0},speed={value:0}
function shader(geometry,frag){
 let m=new T.Mesh(geometry,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{moon:moonlight,t:skyTime,k:dusk,s:speed},vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`varying vec3 p;uniform float t,k,s,moon;uniform sampler2D reflectionMap;uniform mat4 reflectionMatrix;
 float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec3 d=normalize(p-cameraPosition);vec3 c;`+frag+`gl_FragColor=vec4(c,1.);}`}))
 scene.add(m);return m
}
shader(new T.SphereGeometry(330,32,24),`
 float h=max(0.,d.y);float a=distance(d,normalize(vec3(mix(.32,.126,moon),mix(.165,.35,moon),-1.)));
 c=mix(vec3(1.,.865,.695),mix(vec3(.06,.62,.83),vec3(.18,.14,.38),k),smoothstep(-.04,.53,h));
 c+=vec3(.42,.19,.06)*exp(-a*5.);
 vec2 uv=d.xz/(h+.035)*vec2(1.4,5.)+t*.02;
 float n=noise(uv)*.56+noise(uv*2.55)*.28+noise(uv*6.)*.16;
 c=mix(c,vec3(1.,.971,.885)-k*vec3(.24,.46,.42),smoothstep(.55,.595,n)*smoothstep(.01,.19,h)*.9);
 c=mix(c,vec3(1.,1.,.91),1.-smoothstep(.079,.081,a));
 if(moon>1.5){
   c=mix(vec3(1.,.35,.12),vec3(.15,.035,.23),smoothstep(0.,.42,h));
   c+=vec3(.45,.14,.05)*smoothstep(.43,.7,n);
   float sun=distance(d,normalize(vec3(.12,.225,-1.)));
   c+=vec3(.5,.28,.08)*exp(-sun*8.);
   c=mix(c,vec3(1.,.82,.42),1.-smoothstep(.075,.077,sun));
 }else if(moon>0.){
   vec2 sky=d.xy*82.;
   float star=step(.972,hash(floor(sky)))*(1.-smoothstep(.02,.145,length(fract(sky)-.5)));
   c=mix(vec3(.48,.64,.89),vec3(.055,.075,.29),smoothstep(0.,.38,h));
   c+=vec3(.23,.35,.36)*exp(-a*5.)+.13*smoothstep(.56,.75,n);
   c+=star*smoothstep(.02,.14,h)*(.7+.3*sin(t*2.+floor(sky.x)));
   c=mix(c,vec3(1.,1.,.86),1.-smoothstep(.069,.071,a));
 }`)
const water=shader(new T.PlaneGeometry(480,450).rotateX(-P/2),`
 vec2 q=p.xz;q.y-=s;
 float n=noise(q*vec2(1.2,10.)+t*.65)*.56+noise(q*vec2(.42,3.)-t*.47)*.44;
 float f=clamp(-d.y,0.,1.);
 c=mix(vec3(.24,.79,.83),vec3(.008,.32,.51),smoothstep(0.,.46,f));
 c+=vec3(.09,.26,.24)*(n-.4)+.18*smoothstep(.63,.65,n);
 c=mix(c,vec3(1.,.88,.69),smoothstep(.0,.98,exp(-f*15.)));
 c*=1.-k*vec3(.22,.47,.36);
 float g=abs(d.x-.3+(n-.5)*f*1.9);
 c+=vec3(1.,.78,.47)*(exp(-g*9.)*.52+step(.59,n)*exp(-g*5.)*1.7);
 if(moon>1.5)c=c.bgr*vec3(.9,.35,.65)+vec3(.12,.02,.12);else if(moon>0.)c=c*vec3(.48,.84,1.)+vec3(.04,.05,.19);
 vec4 proj=reflectionMatrix*vec4(p,1.);
 vec2 coord=.5+.5*proj.xy/proj.w+vec2(.012,.038)*(n-.5);
 vec4 refl=texture2D(reflectionMap,clamp(coord,.001,.999));
 c=mix(c,sqrt(max(vec3(0.),refl.rgb)),refl.a*(.12+.35*exp(-f*4.)));
 c+=.7*step(.788,n);`)
const mirror=new T.PerspectiveCamera(),target=new T.WebGLRenderTarget(640,384),mirrorVP=new T.Matrix4(),clip=new T.Plane(new V(0,1,0),0)
water.material.uniforms.reflectionMap={value:target.texture}
water.material.uniforms.reflectionMatrix={value:mirrorVP}
function reflect(){
 mirror.copy(cam);mirror.position.y*=-1;mirror.rotation.x*=-1;mirror.rotation.z*=-1
 mirror.updateMatrixWorld();mirrorVP.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
 const sky=scene.children.find(o=>o.material?.isShaderMaterial&&o!==water)
 sky.visible=water.visible=false
 renderer.clippingPlanes=[clip];renderer.setRenderTarget(target);renderer.setClearColor(0x000000,0)
 renderer.render(scene,mirror)
 renderer.setRenderTarget(null);renderer.clippingPlanes=[];renderer.setClearColor(0x000000,1)
 sky.visible=water.visible=true
}
const ink=0x304266,red=0xf45a50,orange=0xff8c51,gold=0xffc24d,white=0xfff5dd,teal=0x4bafa0
function group(parent=scene,x=0,y=0,z=0){let o=new T.Group;parent.add(o);o.position.set(x,y,z);return o}
let mats={},cube=new RoundedBoxGeometry(1,1,1,1,.13),ico=new T.SphereGeometry(1,16,10),cone=new T.ConeGeometry(1,1,24),cyl=new T.CylinderGeometry(1,1,1,32)
function mesh(g,b,c,x,y,z,w,h,l,rz=0,rx=0,ry=0){
 let m=new T.Mesh(b,mats[c]??=new T.MeshStandardMaterial({color:c,roughness:c===gold?.25:.65,metalness:c===gold?.26:0}));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,l);m.rotation.set(rx,ry,rz);return m
}
const box=(g,...a)=>mesh(g,cube,...a),rock=(g,...a)=>mesh(g,ico,...a),spike=(g,...a)=>mesh(g,cone,...a)
function bake(g){
 g.updateMatrixWorld(true);let inv=g.matrixWorld.clone().invert(),pos=[],normals=[],colors=[],v=new V
 g.traverse(o=>{if(!o.isMesh)return;let b=o.geometry,c=o.material.color,m=inv.clone().multiply(o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(m)
 for(let i=0;i<(b.index?.count??b.attributes.position.count);i++){v.fromBufferAttribute(b.attributes.position,b.index?b.index.getX(i):i).applyMatrix4(m);pos.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);v.fromBufferAttribute(b.attributes.normal,b.index?b.index.getX(i):i).applyNormalMatrix(nm);normals.push(v.x,v.y,v.z)}})
 let b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setAttribute('color',new T.Float32BufferAttribute(colors,3));b.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.clear();g.add(new T.Mesh(b,new T.MeshLambertMaterial({vertexColors:true})));return g
}
function roof(g,x,y,z,w){
 if(w>20){
 for(let j=0;j<2;j++){
 let b=new T.BoxGeometry(w,w*(j?.025:.046),w*(j?.083:.096),40,1,1),a=b.attributes.position
 for(let i=0;i<a.count;i++)a.setY(i,a.getY(i)+w*.051*(2*a.getX(i)/w)**4)
 b.computeVertexNormals();mesh(g,b,j?red:ink,x,y-j*w*.035,z,1,1,1)
 }
 return
 }
 for(let i=-1;i<=1;i++){let u=abs(i);box(g,ink,x+i*w*.39,y+u*w*.017,z,w*(u?.24:.56),w*.043,w*.095,i*.14);box(g,red,x+i*w*.39,y+u*w*.017-w*.027,z,w*(u?.24:.56),w*.023,w*.086,i*.14)}
}
let gate=group()
for(let i of [-1,1]){
 let x=i*9
 mesh(gate,cyl,red,x,6,0,.68,13,.68);mesh(gate,cyl,ink,x,1,0,.81,3,.81)
 for(let y of [2.5,9.6,11.8])mesh(gate,cyl,gold,x,y,0,.73,.18,.73)
}
roof(gate,0,13,0,26);box(gate,red,0,11.98,0,23,.72,1);box(gate,red,0,9.9,0,22,.57,.71)
box(gate,gold,0,11,.55,1.62,2.38,.3);box(gate,ink,0,11,.77,1.4,2.16,.25);box(gate,gold,0,11,.93,.65,.65,.1,P/4)
for(let j=-9;j<=9;j++){let y=8.1+j*j*.016;box(gate,0xb6833c,j,y,0,1.1,.11,.12,j*.032);if(j%2===0)for(let i=0;i<3;i++)box(gate,white,j+i*.09,y-.21-i*.3,0,.24,.44,.09,i%2?.65:-.5)}
bake(gate);let gates=[gate,...Array.from({length:4},()=>{let o=gate.clone();scene.add(o);return o})]
function island(type){
 let g=group()
 for(let j=0;j<9;j++){let x=r()*14-7,z=r()*12-6,h=r()*7+2;rock(g,j%2?0x577899:0x749cb1,x,0,z,3+r()*3,h,4,r()*.4);rock(g,teal,x,h*.71,z,3,1.1,3)}
 if(type===0){
 box(g,red,0,11,0,3,16,3)
 for(let i=0;i<5;i++){let y=6+i*2.8,w=6-i*.57;box(g,0x592c2b,0,y,0,w,2.2,w)
 for(let a=-2;a<=2;a++)box(g,0xffbb52,a*w*.18,y,w*.51,.45,1,.12)
 spike(g,ink,0,y+1.75,0,w,2.55,w);roof(g,0,y+.6,0,w*1.92)}
 spike(g,gold,0,22,0,.38,6,.38)
 }
 for(let j=0;j<4;j++){let x=r()*14-7,z=r()*8-4,h=5+r()*6
 box(g,ink,x,h/2,z,.45,h,.44,r()*.42-.21)
 for(let a=0;a<7;a++)rock(g,type!==0?[0xff93ac,0xffd2cc,0xf779a1][a%3]:[0x257b7b,0x45ae91,0x74c88c][a%3],x+r()*5-2.5,h+r()*2,z+r()*3,1+r()*2,1+r(),2)}
 return bake(g)
}
let islands=[]
for(let i=0;i<16;i++){let o=i<6?island(i%3):islands[i%6].clone();scene.add(o);o.position.x=(i%2?1:-1)*(20+r()*7);o.userData.z=i*16-10;islands.push(o)}
let ridge=group()
for(let j=0;j<66;j++){let x=r()*390-195,h=10+r()*36;rock(ridge,0x41849d,x,-3,-110-r()*70,20+r()*23,h,32,r()*.45)}
bake(ridge)
let hero=group(),body=group(hero),head=group(body,0,1.94,.06),legs=[],arm=group(body,.39,1.28,0)
const fur=0xffa146,cream=0xfff4d9,blush=0xff8081,plum=0x432539,pink=0xf54f75,robe=0x337a95
const ball=new T.SphereGeometry(1,32,22),soft=(g,...a)=>mesh(g,ball,...a)
function curve(g,c,points,radius){
 let path=new T.CatmullRomCurve3(points.map(a=>new V(...a)))
 return mesh(g,new T.TubeGeometry(path,16,radius,8,false),c,0,0,0,1,1,1)
}
const tail=group(hero,-.12,.74,-.26)
soft(tail,fur,-.45,.1,-.48,.39,.41,.78,.24,.23,.76)
soft(tail,cream,-.92,.39,-.88,.32,.51,.33,-.02,-.46,.4)
soft(body,robe,0,1,0,.55,.59,.43)
soft(body,0x73c6bd,0,1.12,.25,.42,.41,.21)
soft(body,ink,0,.83,0,.56,.15,.47)
soft(body,gold,0,.83,.45,.17,.14,.06)
for(let i of [-1,1]){
 let leg=group(hero,i*.238,.79,0);legs.push(leg)
 soft(leg,ink,0,-.23,0,.24,.38,.25)
 soft(leg,0x663849,0,-.52,-.06,.205,.265,.225)
 soft(leg,gold,0,-.42,-.055,.218,.068,.24)
 soft(leg,plum,0,-.65,.045,.238,.155,.36)
}
soft(body,robe,-.53,1.12,0,.26,.4,.26,-.85)
soft(body,cream,-.811,.91,.04,.18,.19,.184)
soft(arm,robe,.25,-.15,0,.45,.25,.26,-.41)
soft(arm,cream,.64,-.31,.02,.208,.208,.21)
mesh(arm,cyl,plum,.65,-.31,.07,.072,.69,.072,0,P/2)
mesh(arm,cyl,gold,.65,-.31,-.25,.24,.105,.24,0,P/2)
soft(arm,0x93edfa,.65,-.31,-1.33,.058,.145,1.17)
curve(arm,white,[[.65,-.43,-.28],[.65,-.439,-1.41],[.65,-.323,-2.47]],.023)
soft(body,pink,0,1.47,0,.63,.228,.56)
soft(body,0xff7582,0,1.38,.03,.54,.142,.55)
soft(body,gold,0,1.27,.582,.121,.126,.12)
soft(head,fur,0,.13,0,.846,.724,.727)
soft(head,cream,0,-.115,.185,.836,.478,.598)
let eyes=[]
function ear(g,c,x,y,z,w,h,d,a){
 let b=new T.SphereGeometry(1,24,16),p=b.attributes.position
 for(let j=0;j<p.count;j++){let f=1-p.getY(j)*.61;p.setXYZ(j,p.getX(j)*f,p.getY(j),p.getZ(j)*f)}
 b.computeVertexNormals();mesh(g,b,c,x,y,z,w,h,d,a)
}
for(let i of [-1,1]){
 ear(head,fur,i*.56,.654,-.03,.303,.531,.235,-i*.38)
 ear(head,0xf67772,i*.564,.696,.089,.192,.355,.148,-i*.38)
 soft(head,cream,i*.315,.116,.575,.283,.297,.119,0,0,.35*i)
 let eye=group(head,i*.318,.091,.686);eyes.push(eye);eye.rotation.y=i*.38
 soft(eye,plum,0,0,0,.122,.165,.067)
 soft(eye,0x9a5034,0,-.064,.024,.096,.085,.045)
 soft(eye,0x281c31,0,.027,.039,.096,.12,.045)
 soft(eye,0xffffff,-.036,.075,.084,.041,.045,.019)
 soft(eye,white,.047,-.046,.077,.016,.018,.012)
 soft(head,blush,i*.531,-.102,.634,.132,.064,.041,0,0,i*.58)
 soft(head,cream,i*.28,.393,.59,.078,.043,.043,i*.22)
 soft(head,cream,i*.093,-.10,.748,.147,.123,.086)
 curve(head,plum,[[0,-.106,.836],[i*.054,-.142,.841],[i*.118,-.111,.835]],.011)
}
soft(head,plum,0,-.06,.847,.072,.05,.046)
soft(head,0xffffff,-.022,-.042,.89,.014,.009,.006)
let flower=group(head,.603,.448,.384);flower.rotation.y=.64
for(let i=0;i<5;i++)soft(flower,pink,.125*sin(i*1.257),.125*cos(i*1.257),.04,.091,.126,.054,-i*1.257)
soft(flower,gold,0,0,.105,.085,.085,.056)
let board=group(hero,0,.035,0)
soft(board,ink,0,0,0,.55,.115,1.94);soft(board,0x65faff,0,-.04,0,.559,.094,1.97)
let ribbons=[]
function ribbon(color,n){let b=new T.BufferGeometry,points=new T.BufferAttribute(new Float32Array(n*6),3),index=[]
 for(let i=0;i<n-1;i++){let a=i*2;index.push(a,a+1,a+2,a+2,a+1,a+3)}
 b.setAttribute('position',points);b.setIndex(index);let m=new T.Mesh(b,new T.MeshBasicMaterial({color,side:T.DoubleSide}));hero.add(m);m.frustumCulled=false;return points}
ribbons.push(ribbon(0xff5987,26),ribbon(0xdd345a,26))
const arc=new T.Mesh(new T.RingGeometry(2.61,2.84,52,1,-.65,4.5),new T.MeshBasicMaterial({color:0xe1ffff,transparent:true,side:T.DoubleSide}));hero.add(arc);arc.position.y=1
let shadow=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0x062141,transparent:true,opacity:.47}));shadow.rotation.x=-P/2;shadow.scale.set(.7,1.8,1);scene.add(shadow)
let demon=group()
function mask(g,blue=false){
 const brow=0x391931
 soft(g,blue?0x33377b:0x773963,0,0,0,1.46,1.45,1)
 soft(g,blue===3?0x7425b2:blue?0x248dee:0xf25261,0,0,.29,1.34,1.36,.97)
 soft(g,plum,0,-.478,1.139,.564,.288,.19)
 soft(g,0xd54862,0,-.609,1.287,.263,.091,.044)
 for(let i of [-1,1]){
  spike(g,gold,i*.94,1.21,0,.39,1.65,.37,-i*.42)
  // Tilt the eye sockets and brow ridges in towards the nose.
  soft(g,brow,i*.56,.213,1.112,.395,.237,.149,i*.31)
  soft(g,0xffcb46,i*.555,.19,1.216,.299,.153,.068,i*.31)
  soft(g,plum,i*.492,.175,1.274,.066,.121,.038)
  soft(g,white,i*.492-.031,.227,1.306,.022,.024,.014)
  soft(g,brow,i*.531,.437,1.189,.49,.107,.101,i*.43,0,i*.24)
  soft(g,0xc23652,i*.828,-.117,1.041,.209,.067,.064,i*.31)
  spike(g,white,i*.349,-.46,1.318,.104,.354,.098,P-i*.16)
 }
 box(g,gold,0,.91,1,.31,.31,.1,P/4);return bake(g)
}
mask(demon)
let boss=group(),face=demon.clone();boss.add(face);face.scale.setScalar(4)
const king=mask(group(boss),3)
king.scale.setScalar(4.8);king.visible=false
// Keep the procedural model available until the portrait has decoded.
const portraitArt=new Image()
let kingArt=null
portraitArt.onload=()=>{
 const texture=new T.Texture(portraitArt)
 texture.colorSpace=T.SRGBColorSpace;texture.needsUpdate=true
 kingArt=new T.Mesh(new T.PlaneGeometry(19,19),new T.MeshBasicMaterial({
  map:texture,alphaTest:.35,fog:false
 }))
 kingArt.position.z=1
 boss.add(kingArt)
}
portraitArt.src='./oni-king.webp'
const blueFace=mask(group(boss),true)
blueFace.scale.setScalar(4);blueFace.visible=false
let halo=group(boss,0,0,-1)
mesh(halo,new T.TorusGeometry(8,.14,6,72),gold,0,0,0,1,1,1)
for(let j=0;j<16;j++){let a=j*P/8;box(halo,gold,8*sin(a),8*cos(a),0,.8,.8,.27,P/4-a);spike(halo,ink,9.6*sin(a),9.6*cos(a),0,.51,2.3,.5,-a)}
bake(halo)
let orb=group()
mesh(orb,new T.TorusGeometry(.53,.089,12,40),gold,0,0,0,1,1,1);soft(orb,0xffdf48,0,0,0,.29,.44,.26);bake(orb)
// A pale rim keeps the heart visible against the sunset.
const heart=group(),shape=new T.Shape()
shape.moveTo(0,.56)
shape.bezierCurveTo(.47,1.29,1.45,.52,.83,-.22)
shape.quadraticCurveTo(.62,-.5,0,-1)
shape.quadraticCurveTo(-.62,-.5,-.83,-.22)
shape.bezierCurveTo(-1.45,.52,-.47,1.29,0,.56)
const heartGeo=new T.ExtrudeGeometry(shape,{depth:.19,bevelThickness:.08,bevelSize:.08,bevelSegments:3})
mesh(heart,heartGeo,white,0,0,-.19,1.16,1.16,1)
mesh(heart,heartGeo,0xff1655,0,0,.04,1,1,1)
box(heart,white,0,.04,.34,.63,.16,.06)
box(heart,white,0,.04,.34,.16,.63,.06)
bake(heart)
let wall=group()
box(wall,ink,0,.56,0,18,1.06,.86);for(let y of [.22,.97])box(wall,red,0,y,.43,18,.21,.12)
for(let j=-8;j<=8;j+=2){box(wall,gold,j,.56,.6,.45,.45,.06,P/4);spike(wall,red,j,1.29,0,.34,.69,.34)}
bake(wall)
let stone=group()
for(let j=-1;j<=1;j++){rock(stone,ink,j*.84,.1,0,1.31,j?2.4:4.4,1.6,-.3*j);rock(stone,0x445272,j*.84,.2,.25,1.08,j?2.2:4.3,1.35,-.3*j)}
bake(stone)
let bolt=group();rock(bolt,0xff3319,0,0,0,1,1,1.4);rock(bolt,0xfff1a8,0,0,.63,.61,.61,.91);mesh(bolt,new T.TorusGeometry(1.12,.1,6,22),orange,0,0,0,1,1,1);bake(bolt)
for(let o of [wall,orb,demon,stone,bolt,heart])scene.remove(o)
// One wave has a single impact time, regardless of how many spikes it carries.
const shard=new T.Group()
rock(shard,0x350755,0,0,0,1.24,1.24,1.24)
for(let j=0;j<8;j++){
 const angle=j*P/4
 spike(shard,0xc449ff,-sin(angle)*1.24,cos(angle)*1.24,0,.44,1.56,.45,angle)
}
mesh(shard,new T.TorusGeometry(.89,.12,6,26),0xfd60ff,0,0,.9,1,1,1)
rock(shard,0xffdfff,0,0,1.16,.23,.62,.16)
bake(shard)
const warning=new T.Group()
mesh(warning,new T.TorusGeometry(1.43,.105,5,24),0xff52ff,0,.12,0,1,1,1,0,P/2)
for(const sign of [-1,1])box(warning,0xffbaff,0,.11,0,2.15,.08,.17,0,0,sign*P/4)
bake(warning)
let wake=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xe0ffff,transparent:true,opacity:.83}),180),dummy=new T.Object3D;scene.add(wake);wake.frustumCulled=false
let petals=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xff9ca6,side:T.DoubleSide}),340);scene.add(petals);petals.frustumCulled=false
let motes=Array.from({length:340},()=>[r()*40-20,r()*16,r()*52,r()*5])
let sparks=[],pool=[],objects=[]
function burst(x,y,z,color,count=18){
 for(let j=0;j<count;j++){let m=pool.pop()||mesh(scene,ico,color,0,0,0,1,1,1);m.material=mats[color]??=new T.MeshBasicMaterial({color});m.visible=true;m.position.set(x,y,z);sparks.push({m,v:new V(r()*18-9,r()*13-2,r()*14-5),life:.3+r()*.35})}}
let ctx,muted=false,beat=0,tick=0
function note(freq,len=.2,vol=.08,end=freq,type='sine'){
 if(!ctx||muted)return
 let a=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
 o.type=type;o.frequency.setValueAtTime(freq,a);o.frequency.exponentialRampToValueAtTime(end,a+len);g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(vol,a+.008);g.gain.exponentialRampToValueAtTime(.0001,a+len);o.connect(g);g.connect(ctx.destination);o.start();o.stop(a+len)
}
function music(dt){beat-=dt;if(beat>0)return;beat+=dist>=courseLength()?.19:.235
 let root=[146.83,130.81,110,98][(tick>>4)%4]
 if(tick%4===0||tick%16===11)note(142,.34,.18,34)
 if(tick%4===2)note(268,.12,.044,80,'triangle')
 if(tick%2===0)note(root,.43,.053,root/2,'triangle')
 let f=[2,3,4,4.5,5.333,6,8,9][[0,2,1,4,3,1,2,0,1,2,5,6,4,2,3,1][tick%16]]*root
 if(tick%3!==1)note(f,.41,.052,f*.996,'triangle');tick++}
let stage=1,checkpoint=0
const bendLength=78
const courseLength=()=>stage===3?1200+formations.length*bendLength:1200
const bossHits=()=>stage===3?12:stage===2?7:6
let state='intro',t=0,dist=0,x=0,vx=0,y=0,vy=0,hp=5,score=0,combo=0,attack=0,cool=0,hurt=0,shake=0,notice=0,next=0,wave=0,bhp=6,volley=0,shot=0,record=0,keys={},touch=matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0||innerWidth<600||innerHeight<500
try{record=+localStorage.kasumiBest||0}catch{}
function best(){$('best').textContent=record?'いちばんの きろく　'+record.toLocaleString()+'てん':''}best()
function showTouch(){
 touch=true
 $('help').textContent='↔ なぞって うごく　２かい タップで とぶ'
 $('pad').hidden=state!=='play'
}
if(touch)showTouch()
function say(str,n=1.65){$('msg').textContent=str;notice=n}
function ui(){
 let playing=state==='play';if(state!=='intro'){$('title').className='';$('title').removeAttribute('aria-label')}
 for(let id of ['hud','track','pause'])$(id).hidden=!playing
 $('turn').hidden=true;$('cue').hidden=true; $('menu').hidden=$('help').hidden=$('veil').hidden=playing;$('pad').hidden=!playing||!touch
 if(!playing){resetTouch();$('msg').textContent='';keys={};best()}
}
function start(){
 if(state==='play')return
 $('choices').hidden=true
 try{ctx??=new AudioContext();ctx.resume()}catch{}
 if(state!=='pause'){
 if(state==='clear'){stage++;checkpoint=score}
 if(state==='win'){stage=1;checkpoint=0}
 moonlight.value=stage-1;king.visible=stage===3
 face.visible=stage===1;blueFace.visible=stage===2
 petals.material.color.set(stage===3?0xff752d:stage===2?0xffee88:0xff9ca6)
 for(let a of objects)scene.remove(a.m);objects=[]
 dist=x=vx=y=vy=combo=attack=cool=hurt=shake=wave=volley=kingStep=kingRound=tick=beat=0
 $('swipe').hidden=false;speed.value=0;score=checkpoint;hp=5;bhp=bossHits();next=42;shot=stage===3?.6:2
 say(stage===3?'３たい まとめて きれ！':stage===2?'すずを おいかけよう！':'すずを あつめよう！');note(440,.55,.13,880)
 }
 state='play';ui()
}
function pause(){
 if(state==='pause')return start()
 if(state!=='play')return
 state='pause';$('title').textContent='おやすみ';$('label').textContent='つづける';$('sub').textContent=stage===3&&dist>=courseLength()?'むらさきは よける！　あかは きる！\nはさまれたら まんなかへ！':stage===3?'いわは すずの ほうへ よけよう！\nおには きって、さくは とぼう！':'おにと ひのたまは きろう！\nあかい さくは とびこえよう！';ui()
}
function finish(win){
 state=win?(stage<3?'clear':'win'):'dead';record=max(record,score);try{localStorage.kasumiBest=record}catch{}
 const cleared=state==='clear'
 $('title').textContent=win?'やった！':'おしい！'
 const message=cleared&&stage===2?'あおおにを たおしたよ！\nつぎは げきむず！':cleared?'おにを たおしたよ！\nつぎは つきよだよ':win?'おにの おうを たおした！\nぜんぶ クリア！':Math.floor(dist)+'メートル すべったよ！'
 $('sub').textContent=message+'\n'+score.toLocaleString()+'てん'
 $('label').textContent=cleared?(stage===1?'ステージ２へ':'ステージ３へ'):win?'はじめから':stage===3?'３から もういちど':stage===2?'２から もういちど':'もういちど'
 ui()
 if(win){burst(0,5,-12,gold,100);for(let f of [440,554,659,880])note(f,1.7)}else note(210,1,.17,42)
}
function jump(){if(y<=0&&state==='play'){vy=13;note(220,.24,.07,670);burst(x,.1,0,white,9)}}
function slash(){if(cool<=0&&state==='play'){attack=.32;cool=stage===3?.39:.43;note(1300,.2,.06,56,'triangle');note(220,.2,.12,38)}}
$('moon').onclick=()=>{stage=2;start()}
$('storm').onclick=()=>{stage=3;start()}
$('go').onclick=start;$('pause').onclick=pause
$('sound').onclick=()=>{muted=!muted;$('mute').style.display=muted?'':'none';note(660)}
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
onkeydown=e=>{
 if(state==='intro'&&['moon','storm'].includes(e.target.id)&&['Enter','Space'].includes(e.code))return
 if(['Space','ArrowUp','ArrowLeft','ArrowRight','Enter','KeyJ','Escape','KeyP'].includes(e.code))e.preventDefault()
 keys[e.code]=true;if(e.repeat)return
 if(e.code==='Escape'||e.code==='KeyP')pause()
 else if(state!=='play'&&['Space','Enter'].includes(e.code))start()
 else if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW')jump()
 else if(e.code==='KeyJ'||e.code==='KeyX')slash()
}
onkeyup=e=>keys[e.code]=false
onblur=()=>{keys={};if(state==='play')pause()}
const surface=$('world')
let dragId=null,lastX=0,dragScale=0,dragMotion=0
let tap=null,previousTap=null
const tapDistance=(e,p)=>Math.hypot(e.clientX-p.x,e.clientY-p.y)
function resetTouch(){
 tap=previousTap=null
 stopDrag()
}
function stopDrag(){
 const id=dragId
 if(id!==null)vx=0
 dragId=null
 dragMotion=0
 if(id!==null && surface.hasPointerCapture(id))surface.releasePointerCapture(id)
}
addEventListener('pointerdown',e=>{
 if(!touch && e.pointerType==='touch')showTouch()
 if(e.target!==surface)tap=previousTap=null
},true)
$('jump').onpointerdown=jump
$('cut').onpointerdown=slash
surface.onpointerdown=e=>{
 if(state!=='play')return
 if(e.pointerType==='mouse'){slash();return}
 // A second finger can tap while the first steers.
 if(tap)tap=previousTap=null
 else if(e.pointerType==='touch'){
  tap={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp}
  if(previousTap && (tap.time-previousTap.time>340 || tapDistance(e,previousTap)>42))previousTap=null
 }
 if(dragId!==null)return
 dragId=e.pointerId
 lastX=e.clientX
 // A short thumb stroke reaches either edge in portrait and landscape.
 dragScale=14/min(innerWidth*.56,innerHeight*.6,360)
 vx=0
 surface.setPointerCapture(dragId)
}
surface.onpointermove=e=>{
 if(tap?.id===e.pointerId){
  if(tapDistance(e,tap)<=10)return
  tap=previousTap=null
 }
 if(e.pointerId!==dragId||state!=='play')return
 const dx=e.clientX-lastX
 lastX=e.clientX
 const before=x
 x=max(-7,min(7,x+dx*dragScale))
 dragMotion+=x-before
 if(dx)$('swipe').hidden=true
}
surface.onpointerup=e=>{
 if(tap?.id===e.pointerId){
  const valid=state==='play' && e.timeStamp-tap.time<=250 && tapDistance(e,tap)<=10
  if(valid && previousTap){jump();previousTap=null}
  else previousTap=valid?{x:tap.x,y:tap.y,time:e.timeStamp}:null
  tap=null
 }
 if(e.pointerId===dragId)stopDrag()
}
surface.onpointercancel=surface.onlostpointercapture=e=>{
 // Normal release also sends lostpointercapture after pointerup.
 if(tap?.id===e.pointerId)tap=previousTap=null
 if(e.pointerId===dragId)stopDrag()
}
addEventListener('orientationchange',resetTouch)
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()})
function spawn(kind,u,h,z=-100){
 let m=({orb,demon,wall,stone,bolt,heart})[kind].clone();scene.add(m);m.position.set(u,h,z);objects.push({kind,m,h})
}
// The bell trail bends toward the safe side before each rock.
function moonWave(id,z){
 const side=wave%24<12?1:-1
 const lane=[0,4,4,0,0,-4,-4,0,0,4,0,0][id]*side
 if(id===4||id===10){
  spawn('wall',0,0,z)
  for(let j=-2;j<=2;j++)spawn('orb',0,3.3,z+j*2.8)
 }else if([2,6,8,11].includes(id)){
  spawn('demon',lane,1.35,z)
  if(id===8)spawn('demon',-5*side,1.35,z)
 }else{
  const from=id===3?-4*side:id===7?4*side:0
  for(let j=0;j<6;j++)spawn('orb',from+(lane-from)*j/5,1,z-j*3)
  if(lane)spawn('stone',-lane*.7,0,z-12)
  if(id===7)spawn('stone',4*side,0,z-15)
 }
}
// Six formations. At 30 m/s the tightest rows arrive 0.50 s apart.
// Leave a clear jump window either side of every barrier.
const formations=[
 [0,26,52,78,104,130],
 [0,22,44,73,95,117,139],
 [0,20,40,60,88,108,128],
 [0,19,38,57,84,103,122,141],
 [0,17,34,51,76,93,110,127,144],
 [0,15,30,45,60,83,98,113,128,143]
]
// Keep the rhythm within each run. Insert a pair of opposite openings
// in the longer beat, with 1.4 seconds to cross between them.
const stormCourse=formations.flatMap((rows,i)=>{
 const origin=42+i*(180+bendLength)
 const split=Math.floor(rows.length/2)
 const side=[-1,-1,1,1,-1,-1][i]
 const first=origin+rows[split-1]+27
 const events=rows.map((offset,j)=>({at:origin+offset+(j>=split?bendLength:0),kind:'demon'}))
 events.splice(split,0,{at:first,kind:'pass',side},{at:first+42,kind:'pass',side:-side,hasHeart:i%2===1})
 if(i+1<formations.length)events.push({at:origin+bendLength+(rows[rows.length-1]+180)/2,kind:'wall'})
 return events
})
function stormWave(){
 const {at,kind,side,hasHeart}=stormCourse[wave++]
 if(kind==='wall')spawn(kind,0,0,dist-at)
 else if(kind==='pass'){
  if(hasHeart)spawn('heart',side*6.65,1.65,dist-at-13)
  // Four overlapping rock hitboxes leave the outer 4.8 units open.
  for(const lane of [0,2.4,4.8,7])spawn('stone',-side*lane,0,dist-at)
  for(let j=-2;j<=2;j++)spawn('orb',side*4.8,1,dist-at+j*3)
 }
 else for(const lane of [-5.4,0,5.4]){
  spawn(kind,lane,2.45,dist-at)
  objects[objects.length-1].m.scale.setScalar(1.88)
 }
 next=stormCourse[wave]?.at??Infinity
}
function generate(){
 if(stage===3){stormWave();return}
 if(stage===2){
  moonWave(wave%12,dist-next)
  wave++;next+=wave<12?38:32
  return
 }
 let lane=[0,-4,0,4,0,-4,4,0,4,-4,0,4][wave%12],id=wave%12,z=dist-next
 if([0,1,3,6,9].includes(id)){
 for(let j=0;j<6;j++)spawn('orb',lane,1,z-j*3)
 if(id===3||id===9)spawn('stone',-lane*.65,0,z-5)
 }else if(id===4||id===10){
 spawn('wall',0,0,z);for(let j=-2;j<=2;j++)spawn('orb',lane,3.3,z+j*2.8)
 }else if(id===7){spawn('stone',-4,0,z);spawn('stone',4,0,z);spawn('orb',0,1,z)}
 else {spawn('demon',lane,1.35,z);if(wave>12)spawn('demon',lane===0?5:0,1.35,z)}
 wave++;next+=wave<12?39:33
}
function gain(n){score+=n*min(5,1+Math.floor(combo/8));combo++;if(stage!==3&&combo%20===0&&hp<5){hp++;say('ハートが ふえたよ！',.75)}}
function damage(amount=1){
 if(hurt>0)return;hp=max(0,hp-amount);combo=0;hurt=stage===3?.74:1.55;shake=.34;note(144,.42,.16,30,'sawtooth');burst(x,y+1,0,red);$('flash').style.opacity=1
 if(hp<=0)finish(false)
}
// L/R = diagonal volleys; drop = overhead; pinch leaves only the middle.
const patterns=[
 ['left','drop','left','shot','shot','shot','jump'],
 ['right','pinch','left','drop','shot','shot','jump'],
 ['drop','left','pinch','right','shot','shot','shot','jump'],
 ['pinch','right','drop','right','pinch','shot','shot','shot','shot','jump']
]
let kingStep=0,kingRound=0
function kingAttack(){
 const pattern=patterns[kingRound],move=pattern[kingStep++]
 if(kingStep===pattern.length){kingStep=0;kingRound=(kingRound+1)%patterns.length}
 if(move==='shot'){
  volley++
  spawn('bolt',x,1.3,-38)
  const fire=objects[objects.length-1]
  fire.origin=boss.position.x;fire.target=x
  note(150,.2,.1,440)
  // Wait for the last shot to reach the player before starting the next windup.
  shot=pattern[kingStep]==='jump'?1.2:bhp>8?.59:bhp>4?.52:.46
  return
 }
 if(move==='jump'){
  spawn('wall',0,0,-24)
  shot=.85
  return
 }
 const side=move==='pinch'?0:move==='drop'?(x>0?-1:1):move==='left'?1:-1
 const duration=(bhp>8?1.19:bhp>4?1.10:1.06)-(side===0?.12:0)
 const lanes=side?[ -6.6,-3.7,-.8,2.1 ].map(v=>v*side):[-6.6,-3.9,3.9,6.6]
 const m=group()
 const missiles=lanes.map(lane=>{
  const mark=warning.clone(),ball=shard.clone()
  mark.position.set(lane,.1,0)
  m.add(mark,ball)
  return {lane,mark,ball}
 })
 objects.push({m,kind:'ambush',move,side,missiles,duration,left:duration})
 note(move==='drop'?640:310,.32,.11,72,'triangle')
 shot=duration+.07
}
function play(dt){
 let old=dist,vel=stage===3?30:dist<courseLength()?19+dist*.006:26;dist+=vel*dt;speed.value+=vel*dt
 music(dt)
 if(dragId!==null){
  // Only the lean and wake use velocity. Finger movement already set x.
  const lean=max(-13,min(13,dragMotion/max(dt,.001)))
  vx+=(lean-vx)*(1-Math.exp(-dt*22))
  dragMotion=0
 }else{
  const dir=Number(!!(keys.ArrowRight||keys.KeyD))-Number(!!(keys.ArrowLeft||keys.KeyA))
  vx+=(dir*13-vx)*(1-Math.exp(-dt*16));x=max(-7,min(7,x+vx*dt))
 }
 vy-=30*dt;y+=vy*dt;if(y<=0){if(vy< -8)burst(x,.1,0,white,14);y=vy=0}
 attack=max(0,attack-dt);cool-=dt;hurt-=dt;shake=max(0,shake-dt);notice-=dt
 if(notice<=0)$('msg').textContent=''
 if(stage!==3&&old<74&&dist>=74)say(touch?'「きる」で おにを たおそう！':'「J」で おにを たおそう！',2)
 if(stage!==3&&old<155&&dist>=155)say(touch?'あかい さくは とびこえよう！':'「↑」で さくを とびこえよう！',2)
 if(old<courseLength()/2+10&&dist>=courseLength()/2+10)say(stage===3?'ここから もっと はやい！':stage===2?'ほしが きらきら！':'ゆうやけの みずべだよ！')
 if(old<courseLength()-40&&dist>=courseLength()-40)say(stage===3?'おにの おうが きた！':stage===2?'あおおにが きた！':'おおきな おにが きた！',2)
 if(old<courseLength()+10&&dist>=courseLength()+10)say(stage===3?'むらさきは よけろ！　あかは きれ！':'ひのたまを きって はねかえそう！',3)
 while(next<dist+108&&next<courseLength()-70)generate()
 if(dist>=courseLength()){
 shot-=dt
 if(shot<=0){
 if(stage===3){
  kingAttack()
 }else{
 shot=bhp>3?2.25:1.72;volley++
 spawn('bolt',x,1.3,-38);note(150,.36,.11,440)
 if(bhp<=3&&volley%2===0)spawn('wall',0,0,-65)
 }
 }
 }
 const turn=$('turn')
 turn.hidden=true
 turn.classList.toggle('bossTurn',stage===3&&dist>=courseLength())
 if(stage===3){
  const gate=stormCourse.find(e=>e.kind==='pass'&&e.at>=dist-1.05)
  if(gate&&gate.at-dist<=36){
   turn.hidden=false
   const safe=x*gate.side>=2.2
   turn.textContent=(gate.side<0?'← ひだり':'みぎ →')+(gate.hasHeart?'  ♥':'')+(safe?'  ✓':'')
   turn.classList.toggle('safe',safe)
  }
 }
 let cue=''
 for(let i=objects.length-1;i>=0;i--){
 let a=objects[i],p=a.m.position,k=a.kind,dx=abs(p.x-x),remove=false
 if(k==='bolt'&&stage===3){
  const travel=max(0,(-p.z-13.5)/24.5)
  p.x=a.target+(a.origin-a.target)*travel
  p.y=1.3+5.5*travel
  dx=abs(p.x-x)
 }
 const sweep=stage===3&&k==='demon'
 const inReach=sweep||dx<3.15
 const ready=stage===3?attack>.155:attack>0
 if(p.z< -1&&p.z> -vel*(stage===3?.58:.53)){
 if(k==='wall'&&y<.25)cue=touch?'とぶ':'↑ とぶ'
 if((k==='bolt'||k==='demon')&&inReach&&!ready&&p.z>(stage===3?(k==='bolt'?-13.5:-13):-9))cue=touch?'きる':'J きる'
 if(stage!==3&&k==='stone'&&dx<2.2)cue='↔ よける'
 }
 if(k==='ambush'){
  a.left-=dt
  const u=min(1,1-a.left/a.duration)
  const safe=a.side?x*a.side>=3.6:abs(x)<2.45
  turn.hidden=false
  const direction=a.side===0?'→ まんなか ←':a.side<0?'← ひだり':'みぎ →'
  turn.textContent=(a.move==='drop'?'うえから！ ':'')+direction+(safe?' ✓':'')
  turn.classList.toggle('safe',safe)
  for(const {lane,mark,ball} of a.missiles){
   const fall=a.move==='drop',from=a.side?-a.side:Math.sign(lane)
   const remain=1-u*u
   ball.position.set(lane+(fall?0:from*14*remain),1.4+(fall?17:4)*remain,-(fall?4:19)*remain)
   ball.rotation.z=from*u*6
   mark.scale.setScalar(.88+.12*cos(18*u))
  }
  if(a.left<=0){
   for(const {lane} of a.missiles)burst(lane,1,0,0xd448ff,9)
   if(!safe)damage(2)
   remove=true
   if(state!=='play')return
  }
 }else if(k==='back'){
 p.z-=dt*56;p.y+=(6-p.y)*dt*4;p.x+=(boss.position.x-p.x)*dt*5
 if(p.z< -32){bhp--;gain(500);shake=.28;burst(p.x,6,-31,gold,48);note(92,.57,.22,32);remove=true;if(!bhp){score+=hp*1000;finish(true);return}}
 }else{
 p.z+=dt*(k==='bolt'?(stage===3?32:25):vel)
 if(k==='heart'){
  p.y=a.h+.18*sin(t*5)
  a.m.scale.setScalar(1+.08*sin(t*7))
  if(dx<1.5&&abs(p.z)<1.6&&abs(p.y-y-1)<1.65){
   const full=hp===5
   hp=min(5,hp+1)
   say(full?'♥ まんたん！':'♥ ＋１',.85)
   burst(p.x,p.y,p.z,0xff4984,22);note(520,.28,.11,1040);remove=true
  }
 }else if(k==='orb'){a.m.rotation.y=t*3+p.z*.05
 if(dx<1.52&&abs(p.z)<1.35&&abs(p.y-y-1)<1.5){gain(50);note(660*2**((combo%6)/12));burst(p.x,p.y,p.z,gold,6);remove=true}}
 else{
 if(k==='demon')p.y=a.h+sin(t*4+p.x)*.32
 if((k==='bolt'||k==='demon')&&ready&&inReach&&p.z>(stage===3?-4.25:-4.7)&&p.z<1.5&&y<2.5){
 burst(p.x,p.y,p.z,orange,sweep?10:27);gain(200);shake=.12;if(!sweep||p.x===0)note(440,.35,.16,110)
 if(k==='bolt'){a.kind='back';a.m.scale.setScalar(1.5)}else remove=true
 }else if(abs(p.z)<1.05&&(k==='wall'?y<1.5:k==='stone'?dx<2.2:sweep?dx<2.76:dx<1.56&&y<2.1)){damage();remove=true;if(state!=='play')return}
 }
 if(p.z>8)remove=true
 }
 if(remove){scene.remove(a.m);objects.splice(i,1)}
 }
 $('cue').textContent=cue;$('cue').hidden=!cue; $('hp').textContent='♥'.repeat(hp)+'♡'.repeat(5-hp);$('score').textContent=score.toLocaleString()+'てん';$('chain').textContent=combo>=2?combo+'かい れんぞく！':''
 $('stage').textContent=dist>=courseLength()?(stage===3?'おにの おう':stage===2?'あおおに':'おに')+'　あと '+bhp+'かい':(stage===3?'３　おにの あらし':stage===2?'２　つきよの みずべ':dist<610?'あさの みずべ':'ゆうやけの みずべ')+'　'+Math.floor(dist)+'メートル'
 $('fill').style.width=(dist>=courseLength()?bhp/bossHits():dist/courseLength())*100+'%'
}
function draw(){
 let intro=state==='intro',portrait=cam.aspect<1,bob=.05*sin(t*6),drift=speed.value
 skyTime.value=t;dusk.value=stage>=2?1:state==='clear'?0:min(1,max(0,(dist-500)/680));scene.fog.color.set(0xffe8ca).lerp(new T.Color(stage===3?0xcb677a:stage===2?0x798aca:0xb78aa6),dusk.value)
 for(let i=0;i<5;i++){gates[i].visible=stage!==3||dist<courseLength()-90;gates[i].position.z=10-((i*48+28-drift%240+240)%240)}
 for(let o of islands)o.position.z=12-((o.userData.z+12-drift%256+256)%256)
 let show=dist>courseLength()-90&&bhp>0;boss.visible=show
 const crowned=stage===3&&!!kingArt
 king.visible=stage===3&&!crowned
 halo.visible=!crowned
 if(kingArt)kingArt.visible=crowned&&!!renderer.isWebGLRenderer
 if(show){
  const close=crowned?1-min(1,max(0,courseLength()-dist)/90):0
  boss.position.set((4-close*1.5)*sin(t*1.3),7+close*2+sin(2*t),-38+close*6-max(0,courseLength()-dist))
  halo.rotation.z=t*.62;king.rotation.z=blueFace.rotation.z=face.rotation.z=sin(t)*.14
  if(crowned){
   kingArt.rotation.z=.046*sin(t*2)
   kingArt.material.color.setScalar(1+shake*2)
  }
 }
 hero.position.set(intro?(portrait?.42:min(3.9,cam.aspect*1.72)):x,.17+y+bob,0)
 hero.visible=state==='dead'||hurt<=0||Math.floor(t*12)%3!==0
 hero.rotation.set(-vy*.013,intro?-.85:Math.PI-vx*.025,-vx*.023+sin(t*3)*.035)
 body.rotation.set(.19+sin(t*5)*.04,.3+attack*4,.04)
 head.rotation.set(-.195+sin(t*3)*.04,intro?(portrait?.47:.12)+sin(t)*.105:-.34,.07*sin(t*2))
 for(let e of eyes)e.scale.y=max(.05,min(1,abs(t%4.2-3)*12))
 tail.rotation.z=.19*sin(t*4);tail.rotation.y=.38*sin(t*3)
 arm.rotation.y=-attack*10+.15;arm.rotation.z=.17+sin(t*4)*.12
 board.rotation.y=intro?-.43:0
 legs[0].rotation.x=-.52-y*.08;legs[1].rotation.x=.42+y*.1
 arc.visible=attack>0;arc.rotation.set(P/2+.18,0,attack*15);arc.material.opacity=attack*3;arc.scale.setScalar(1.55-attack*2);if(stage===3)arc.scale.x*=2.4
 shadow.position.set(hero.position.x,.02,0);shadow.rotation.z=hero.rotation.y
 ribbons.forEach((b,j)=>{for(let i=0;i<26;i++){
 let u=i/25,xx=-.18-u*(intro?4.5:1.8)+u*(sin(u*6-t*7)*.32+j*.68+vx*.073),yy=1.7+u*(.46+sin(u*8-t*6+j)*.34-j*.59),z=.12-u*(intro?1.1:3.2-j)
 for(let a=0;a<2;a++)b.setXYZ(i*2+a,xx,yy+(a-.5)*(.32-.13*u),z+a*.09)
 }b.needsUpdate=true})
 for(let i=0;i<180;i++){
 let u=(t*1.7+i*.618)%1,j=i%2?1:-1
 dummy.position.set(hero.position.x+j*(.25+u*(1.25+sin(i)*.7))-vx*u*.22+(intro?u*1.8:0),.045+sin(u*P)*(.61+.49*cos(i*3.12)),u*6-.34)
 dummy.scale.set(.032+.055*u,.05,.07+u*.33).multiplyScalar(max(0,1-y));dummy.rotation.set(0,j*.24,0);dummy.updateMatrix();wake.setMatrixAt(i,dummy.matrix)}
 wake.instanceMatrix.needsUpdate=true
 motes.forEach(([a,b,c,d],i)=>{dummy.position.set(a+sin(t+d)*2,(b+16-(t*1.32)%16)%16,6-((c+52-(drift+t*3)%52)%52));dummy.rotation.set(t*3+d,d+t,t*2+c);dummy.scale.set(.067,.018,.135);dummy.updateMatrix();petals.setMatrixAt(i,dummy.matrix)})
 petals.instanceMatrix.needsUpdate=true
 let j=shake*.47
 cam.position.set(intro?0:x*.74+(r()-.5)*j,intro?(portrait?3.97:2.63):5.4+y*.42+(r()-.5)*j,intro?(portrait?6.8:6.6):8.2)
 cam.rotation.set(intro?(portrait?-.055:-.115):crowned&&show&&!portrait?-.105:-.29,0,-vx*.003)
 if(renderer.isWebGLRenderer)reflect()
 renderer.render(scene,cam)
}
let last=performance.now()
function frame(now){
 let dt=min(.05,(now-last)/1000);last=now
 if(state==='pause') {requestAnimationFrame(frame);return}
 if(state!=='pause'){
 t+=dt;if(state==='play')play(dt)
 else if(state==='intro')speed.value=sin(t*.38)*1.6
 else shake=0
 if(hurt<(stage===3?.61:1.42)||state!=='play')$('flash').style.opacity=0
 for(let i=sparks.length-1;i>=0;i--){let a=sparks[i];a.life-=dt;a.m.position.addScaledVector(a.v,dt);a.v.y-=22*dt;a.m.scale.set(.19,.21,.38).multiplyScalar(max(0,a.life));if(a.life<0){a.m.visible=false;pool.push(a.m);sparks.splice(i,1)}}
 }
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
function software(){
 const c=$('world'),g=c.getContext('2d',{willReadFrequently:true}),m=new T.Matrix4,v=new V,u=new V,w=new V,n=new V,light=new V(.55,.8,-.35).normalize(),color=new T.Color()
 let W,H,F
 function rect(x,y,a,b,col){g.fillStyle=col;g.fillRect(x,y,a,b)}
 function dot(x,y,a,b,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,2*P);g.fill()}
 function render(){
 scene.updateMatrixWorld();cam.updateMatrixWorld()
 F=H*.5/Math.tan(cam.fov*P/360)
 let horizon=H*.5+F*Math.tan(cam.rotation.x),sx=W*.5+(stage===2?.126:.32)*F,sy=horizon-(stage===2?.426:.165)*F,k=dusk.value
 let grad=g.createLinearGradient(0,0,0,horizon)
 if(stage===3){grad.addColorStop(0,'#341443');grad.addColorStop(1,'#ff8045')}else if(stage===2){
 grad.addColorStop(0,'#101447');grad.addColorStop(1,'#889fee')
 }else{
 grad.addColorStop(0,k>.6?'#54538c':'#24acdc');grad.addColorStop(.72,k>.6?'#ef9181':'#ffdfb4');grad.addColorStop(1,'#fff4d7')
 }
 rect(0,0,W,H,grad)
 if(stage===2)for(let i=0;i<88;i++)dot((i*.618%1)*W,(i*.423%1)*horizon,1.4,1.4,'#ffffee')
 let glow=g.createRadialGradient(sx,sy,1,sx,sy,F*.31);glow.addColorStop(0,'#fff6b4');glow.addColorStop(1,'#ffe2a000');rect(0,0,W,horizon,glow)
 dot(sx,sy,F*(stage===2?.046:.082),F*(stage===2?.046:.082),'#fffef0')
 for(let i=0;i<52;i++)dot((i*357+t*6)%(W+300)-150,horizon*(.14+.75*abs(sin(i*36))),30+70*abs(cos(i)),2+i%6,'#fff8e777')
 for(let i=0;i<29;i++){let a=i*W/25-60,b=H*(.03+.11*abs(cos(i*44)))
 g.fillStyle=i%2?'#9ab6bf':'#c0ced0';g.beginPath();g.moveTo(a-132,horizon);g.bezierCurveTo(a-45,horizon,a-76,horizon-b,a,horizon-b);g.bezierCurveTo(a+75,horizon-b,a+65,horizon,a+155,horizon);g.fill()}
 grad=g.createLinearGradient(0,horizon,0,H);grad.addColorStop(0,stage===2?'#a4dfff':'#ffe6be');grad.addColorStop(.19,stage===3?'#ab4960':k>.6?'#76739c':'#54cbcf');grad.addColorStop(1,stage===3?'#321037':k>.6?'#192c61':'#04618e');rect(0,horizon,W,H,grad)
 for(let i=0;i<1300;i++){
 let q=((i*1.618034+speed.value*.012+t*.014)%1)**2,a=(.5+sin(i*38)*q*1.6)*W,b=horizon+q*(H-horizon)
 rect(a,b,4+q*(16+i%65),1+3*q,abs(a-sx)<F*(.05+q*.27)?'#fff6caaa':i%2?'#baffff46':'#1145741d')}
 for(let o of [...gates,...islands]){
 let z=cam.position.z-o.position.z;if(z<3)continue
 if(!o.visible)continue;let isGate=gates.includes(o)
 for(let side of isGate?[-9,9]:[0]){
 let q=F/z,xx=W/2+(o.position.x+side-cam.position.x)*q,yy=horizon+cam.position.y*q
 let size=(isGate?.8:7)*q
 if(xx+size<0||xx-size>W)continue
 for(let j=0;j<32;j++){
 let frac=j/32,ww=size*(1-frac*.5+.12*sin(j*42+t*2))
 g.globalAlpha=(1-frac)*.245
 rect(xx-ww+q*.22*sin(j*4+t*2),yy+frac*q*5,2*ww,.13*q,isGate?'#c9414e':'#0b486a')
 }
 g.globalAlpha=1
 }
 }
 if(stage===3&&boss.visible&&kingArt){
  v.setFromMatrixPosition(kingArt.matrixWorld).applyMatrix4(cam.matrixWorldInverse)
  const q=-F/v.z,size=q*19
  g.save();g.translate(W/2+v.x*q,H/2-v.y*q);g.rotate(-kingArt.rotation.z)
  g.drawImage(portraitArt,-size/2,-size/2,size,size);g.restore()
 }
 let pitchSin=sin(cam.rotation.x),pitchCos=cos(cam.rotation.x);let image=g.getImageData(0,0,W,H),pixels=new Uint32Array(image.data.buffer),depth=new Float32Array(W*H),nm=new T.Matrix3
 function add(o){
 let b=o.geometry,at=b.attributes.position,co=b.attributes.color,normal=b.attributes.normal,idx=b.index?.array,mat=o.material
 m.multiplyMatrices(cam.matrixWorldInverse,o.matrixWorld)
 let dep=-m.elements[14]
 if((islands.includes(o.parent)&&dep>72)||dep>102||dep< -6||abs(m.elements[12])>dep*W/F*.5+15)return
 nm.getNormalMatrix(m)
 let fog=min(.93,max(0,dep-7)**2*.000135),fc=scene.fog.color
 let proj=b.userData.buf
 if(!proj||proj.length<at.count*4)proj=b.userData.buf=new Float32Array(at.count*4)
 let stride=4
 for(let i=0,a=0;i<at.count;i++,a+=stride){
 v.fromBufferAttribute(at,i).applyMatrix4(m)
 let q=-1/v.z
 proj[a]=W*.5+v.x*F*q;proj[a+1]=H*.5-v.y*F*q;proj[a+2]=q
 if(normal&&!mat.isMeshBasicMaterial){
 n.fromBufferAttribute(normal,i).applyMatrix3(nm).normalize()
 proj[a+3]=.72+.29*n.y+.23*n.z-.15*n.x+.28*max(0,n.dot(light))+.31*Math.pow(max(0,-n.x*.39+n.y*.53+n.z*.75),24)
 }else proj[a+3]=1
 }
 for(let i=0;i<(idx?idx.length:at.count);i+=3){
 let a=(idx?idx[i]:i)*4,b=(idx?idx[i+1]:i+1)*4,c=(idx?idx[i+2]:i+2)*4
 let ax=proj[a],ay=proj[a+1],bx=proj[b],by=proj[b+1],cx=proj[c],cy=proj[c+1],az=proj[a+2],bz=proj[b+2],cz=proj[c+2]
 if(min(az,bz,cz)<=0||max(az,bz,cz)>5)continue
 let det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
 if(det>0&&mat.side!==T.DoubleSide||abs(det)<.06)continue
 let x0=max(0,Math.ceil(min(ax,bx,cx))),x1=min(W-1,Math.floor(max(ax,bx,cx))),y0=max(0,Math.ceil(min(ay,by,cy))),y1=min(H-1,Math.floor(max(ay,by,cy)))
 if(x0>x1||y0>y1)continue
 let du=(by-cy)/det,dv=(cy-ay)/det,ua=(cx-bx)/det,va=(ax-cx)/det
 if(co)color.fromBufferAttribute(co,a/4);else color.copy(mat.color)
 color.lerp(fc,fog).convertLinearToSRGB()
 let R=color.r*255,G=color.g*255,B=color.b*255,ba=proj[a+3],bb=proj[b+3],bc=proj[c+3]
 for(let j=y0;j<=y1;j++){
 let u=(x0-cx)*du+(j-cy)*ua,vv=(x0-cx)*dv+(j-cy)*va
 for(let h=x0,off=W*j+x0;h<=x1;h++,off++,u+=du,vv+=dv){
 if(u<-.00001||vv<-.00001||u+vv>1.00001)continue
 let l=1-u-vv,q=u*az+vv*bz+l*cz
 if(q<depth[off]||q*cam.position.y+pitchSin+(H/2-j)*pitchCos/F<-.001)continue
 depth[off]=q
 let br=(ba*u+bb*vv+bc*l)*(1-fog)+fog
 let spec=max(0,br-1.13)*122,alpha=mat.opacity,old=pixels[off]
 let rr=min(255,R*br+spec),gg=min(255,G*br+spec),bl=min(255,B*br+spec)
 if(alpha<1){rr=rr*alpha+(old&255)*(1-alpha);gg=gg*alpha+((old>>8)&255)*(1-alpha);bl=bl*alpha+((old>>16)&255)*(1-alpha)}
 pixels[off]=0xff000000|(bl<<16)|(gg<<8)|rr
 }
 }
 }
 }
 scene.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.material.isShaderMaterial&&o.parent!==ridge)add(o)})
 g.putImageData(image,0,0)
 for(let o of [petals,wake])for(let j=0;j<o.count;j++){
 o.getMatrixAt(j,m);v.setFromMatrixPosition(m).applyMatrix4(cam.matrixWorldInverse)
 if(v.z> -1||o===wake&&y>.55)continue
 let q=-F/v.z,a=W/2+v.x*q,b=H/2-v.y*q
 if(a<0||a>W||b<0||b>H)continue
 if(depth[(b|0)*W+(a|0)]<-1/v.z)dot(a,b,.046*q,.032*q,o===wake?'#ffffffac':stage===2?'#ffed95':'#ff98ac')}
 }
 return {setPixelRatio(){},setSize(a,b){let scale=min(1,Math.sqrt(1230000/(a*b)));W=c.width=Math.round(a*scale);H=c.height=Math.round(b*scale)},render}
}

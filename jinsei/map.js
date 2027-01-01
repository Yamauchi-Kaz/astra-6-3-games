const people=new Image();people.src='people.webp'
const atlas=new Image();atlas.src='town.webp'
const board=document.getElementById('board'),ctx=board.getContext('2d'),portraits=new Image();portraits.src='faces.webp'
const colors=['#ff5039','#1875ce','#09a579','#9d55d5'],tiles=['おこづかい','出会い','おたから','学び','旅のお話','出費'],paints=['#39b2ee','#fa82a2','#ffc02c','#33c693','#aa84ef','#ff6453']
let nodes=[],lines=[],paths=[],scale=1,cx=0,cy=0,N=60,focusID=-1,route=[],hit=[],W,H,trees=[],coast=[],zoom0=1
const geo=(x,y)=>[(x-139)*265,(36-y)*252]
function buildMap(m){
 N=[60,150,250,300][m]
 nodes=PLACES.slice(0,N).map((v,i)=>{let [x,y]=geo(v[3],v[2]);return {x,y,i,a:[],type:-1}})
 let max=[150,400,650,800][m],d=(i,j)=>Math.hypot(nodes[i].x-nodes[j].x,nodes[i].y-nodes[j].y)
 function spread(reps,dist){for(let r=0;r<reps;r++)for(let a of nodes)for(let b of nodes){if(b.i>=a.i)break;let l=d(a.i,b.i),t=(a.i<N&&b.i<N?dist*1.5:dist);if(l<t){let k=(t-l)*.32/(l||1),u=k*(a.x-b.x||.1),v=k*(a.y-b.y||.1);a.x+=u;b.x-=u;a.y+=v;b.y-=v}}}
 spread(24,82)
 let sets=nodes.map(v=>v.i),edges=[],pairs=[]
 for(let i=0;i<N;i++)for(let j=0;j<i;j++)pairs.push([i,j,d(i,j)])
 pairs.sort((a,b)=>a[2]-b[2])
 function add(i,j,l){nodes[i].a.push(j);nodes[j].a.push(i);edges.push({i,j,l,n:0})}
 for(let [i,j,l] of pairs)if(sets[i]!=sets[j]){let s=sets[j];sets=sets.map(x=>x===s?sets[i]:x);add(i,j,l)}
 for(let [i,j,l] of pairs){
 if(edges.length>=N*1.42)break
 let a=nodes[i].a,b=nodes[j].a
 if(a.includes(j)||a.length>=4||b.length>=4||a.some(k=>b.includes(k))&&a.length>1&&b.length>1)continue
 if(l<Math.max(350,720-m*110))add(i,j,l)}
 nodes.forEach(v=>v.a=[]);lines=[]
 for(let i=N;i<max;i++)edges.reduce((a,b)=>a.l/(a.n+1)>b.l/(b.n+1)?a:b).n++
 function link(a,b){lines.push([a,b]);a.a.push(b.i);b.a.push(a.i)}
 for(let {i,j,n} of edges){
 let a=nodes[i],b=nodes[j],last=a
 for(let k=1;k<=n;k++){let t=k/(n+1),v={x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,i:nodes.length,a:[],type:(nodes.length*5+i+k*3)%6};nodes.push(v);link(last,v);last=v}link(last,b)}
 spread(15,59)
 coast=[];trees=[]
 let seed=17,R=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let raw of ['140,41.4 141.2,41.5 141.9,40 142.1,39 141.5,38.4 141,38.2 140.95,36.8 140.8,35.7 140.4,35.35 139.8,34.9 139.95,35.55 139.55,35.3 139.15,35.3 138.9,34.6 138.7,35.1 138.15,34.6 137,34.68 136.85,35.05 136.9,34.3 135.8,33.4 135.1,33.9 135.35,34.6 133.5,34.55 132.4,34.3 132.1,33.85 130.86,34 130.98,34.5 133,35.55 135.2,35.6 135.6,35.45 136.1,35.8 136.7,36.75 137.35,37.52 137,36.8 138.5,37.28 139.55,38.1 140,39.2 139.8,40 140.3,40.7','140.1,41.4 141.1,41.8 140.4,42.3 141.05,42.35 141.7,42.6 143.25,41.95 143.7,42.8 145.7,43.25 145.25,43.65 145.2,44.3 144.2,43.95 142,45.55 141.45,44.1 141.35,43.2 140.4,43.36 139.8,42.45','130.72,34 131.9,33.65 131.65,33.1 132.02,32.9 131.31,31.45 130.72,31 130.65,31.67 130.3,31.2 130.15,32.5 130.6,33.1 129.72,32.65 129.6,33.35','132.03,33.38 132.95,34.15 134.15,34.43 134.72,34.15 134.17,33.25 133.56,33.55 132.94,32.75']){
 let path=new Path2D(),v=raw.split(' ').map(t=>geo(...t.split(',').map(Number)));v.forEach(([x,y],i)=>{let b=v[(i+1)%v.length];for(let j=0;j<20;j++)path.lineTo(x+(b[0]-x)*j/20+R()*28,y+(b[1]-y)*j/20+R()*25)});path.closePath();coast.push(path)}
 ctx.resetTransform()
 for(let n of nodes.slice(0,N)){if(!coast.some(a=>ctx.isPointInPath(a,n.x,n.y))){let p=new Path2D();p.ellipse(n.x,n.y,98,62,-.27,0,Math.PI*2);coast.push(p)}}
 for(let i=0;i<13500;i++){let x=R()*5900-4100,y=R()*5300-2450;if(coast.some(p=>ctx.isPointInPath(p,x,y)))trees.push([x,y,R(),R()])}
}
function bfs(start,stop=-1){let dist=[],prev=[],q=[start];dist[start]=0;for(let i of q)if(i!==stop)for(let j of nodes[i].a)if(dist[j]==null){dist[j]=dist[i]+1;prev[j]=i;q.push(j)}return {dist,prev}}
function focus(i,z=zoom0){cx=nodes[i].x;cy=nodes[i].y;scale=z}
function fit(ids){let a=ids.map(i=>nodes[i].x),b=ids.map(i=>nodes[i].y),l=Math.min(...a),r=Math.max(...a),t=Math.min(...b),u=Math.max(...b);cx=(l+r)/2;cy=(t+u)/2;scale=Math.min(zoom0,W*.74/(r-l+130),H*.56/(u-t+90))}
function resize(){let d=Math.min(2,devicePixelRatio);W=innerWidth;H=innerHeight;board.width=W*d;board.height=H*d;zoom0=Math.min(1.65,Math.max(.7,H/535))}
resize();addEventListener('resize',resize)
function draw(){
 let c=ctx,d=board.width/W,t=performance.now()/1000
 c.setTransform(d,0,0,d,0,0)
 const grad=(x,y,X,Y,a,b)=>{let f=c.createLinearGradient(x,y,X,Y);f.addColorStop(0,a);f.addColorStop(1,b);return f}
 function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 function rect(x,y,w,h,col,r=0){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function text(v,x,y,size,color='#113e52'){c.font='900 '+size+'px sans-serif';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(v,x,y)}
 function art(id,x,y,size){
 let tw=atlas.naturalWidth/4
 if(!tw)return
 c.drawImage(atlas,tw*(id%4)+4,tw*Math.floor(id/4)+4,tw-8,tw-8,x-size*.5,y-size*.93,size,size)
 }
 function poly(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y-h);c.lineTo(x+w,y);c.fill()}
 c.fillStyle=grad(0,0,0,H,'#81e5ed','#39b3df');c.fillRect(0,0,W,H)
 for(let i=0;i<130;i++)oval(((i*373+t*7-cx*.2)%W+W)%W,((i*117-cy*.2)%H+H)%H,8+6*Math.cos(t+i),1.4,'#ffffff70')
 c.save();c.translate(W/2,H*.51);c.scale(scale,scale);c.translate(-cx,-cy)
 let view=(x,y)=>Math.abs(x-cx)<W/2/scale+100&&Math.abs(y-cy)<H/2/scale+120
 let season=Math.floor(g.round)%4
 for(let [col,w,dy] of [['#c8fbf5',43,9],['#44aa9e',25,12],['#ffd88b',24,6],['#fff0ae',18,0],[['#b2df78','#90dc76','#edce70','#cceddd'][season],5,0]]){
 c.save();c.translate(0,dy);c.lineJoin='round';c.lineWidth=w;c.strokeStyle=c.fillStyle=col;for(let a of coast){c.stroke(a);c.fill(a)}c.restore()}
 for(let [x,y,r,k] of trees)if(view(x,y)){
 if(scale<.27)continue
 let w=7+k*12
 oval(x+5,y,w*1.2,w*.47,'#32714c30')
 if(r<.17){art(15,x,y,w*4.6);continue}
 if(r<.44){oval(x,y,w,.35*w,'#dcf08d');continue}
 art(season===0&&r>.78?12:k>.49?14:13,x,y,w*2.65)}
  for(let [w,col] of [[18,'#3a686753'],[14,'#b57848'],[10,'#ffdea0'],[4,'white']]){
 c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';if(w==4)c.setLineDash([2,10]);c.beginPath()
 for(let [a,b] of lines){c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)}c.stroke();c.setLineDash([])}
 if(route.length){c.strokeStyle='#ff5e2d';c.lineWidth=8;c.beginPath();for(let i of [P().pos,...route])c.lineTo(nodes[i].x,nodes[i].y);c.stroke()}
 for(let {x,y,i,type} of nodes)if(view(x,y)){
 if(i<N&&scale>.36){
 let icon=({東京:0,甲府:1,静岡:1,姫路:2,大阪:2,熊本:2,名古屋:2,松山:2,京都:3,奈良:3,高野山:3,広島:8,出雲:8,横浜:7,神戸:7,札幌:10,さいたま:10,那覇:11,日光:8,金沢:5,前橋:6,宇都宮:5,水戸:4,千葉:9,箱根:6,別府:6})[PLACES[i][0]]??[4,5,6,7,10,5,4,5][i%8]
 art(icon,x+(i===P().pos?-32:0),y-3,icon<4?96:75)}
  let s=i<N?19:13
 oval(x,y+5,s+3,s*.75+3,'#8b6037');oval(x,y,s+3,s*.75+3,'#fffcec');oval(x,y,s,s*.75,i<N?'#086592':paints[type])
 if(scale>.41)text(i<N?'★':['＋','♥','◆','？','✦','−'][type],x,y+1,17,'white')}
 if(scale>.35){
 for(let [a,b] of lines)if(a.i%9===0&&b.i%2===0&&view(a.x,a.y)&&a.i!==P().pos&&b.i!==P().pos){
 let f=(Math.cos(t*.6+a.i)+1)*.32+.18
 c.save();c.translate(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f);c.rotate(Math.atan2(b.y-a.y,b.x-a.x))
 rect(-19,-7,38,15,'#134e6d',7);rect(-19,-9,38,14,'white',7);rect(-17,0,34,3,'#ef6141',2)
 for(let j=-12;j<14;j+=7)rect(j,-6,5,5,'#1b5d88',2);c.restore()}}
 c.restore()
 let X=i=>(nodes[i].x-cx)*scale+W/2,Y=i=>(nodes[i].y-cy)*scale+H*.51
 hit=[]
 for(let v of nodes)if(view(v.x,v.y)){
 let i=v.i,x=X(i),y=Y(i),opt=paths[i],is=i===g.goal
 if(opt&&i!==P().pos){oval(x,y,23+Math.sin(t*6)*2,18,'#fff');oval(x,y,20,15,'#ff542a');text('▼',x,y,15,'white')}
 if(i<N&&(scale>.52||is||opt||i===P().pos)){
 let z=PLACES[i][0],w=z.length*16+20,h=y+Math.max(18,scale*12)
 rect(x-w/2,h,w,23,is?'#f34323':opt?'#ff651b':'#174059',11);text(z,x,h+12,15,'white');hit.push([i,x,h+11,w/2])}
 if(is){let h=y-76+Math.sin(t*4)*4;rect(x-36,h-14,72,27,'#f54729',13);text('⚑ 目的地',x,h,14,'white');poly(x,h+12,7,-9,'#f54729')}
 hit.push([i,x,y,opt?29:19])}
 function token(x,y,f,s,col){
 let a=people.naturalWidth/3
 oval(x,y+2,s*.28,s*.078,'#17415466');oval(x,y,s*.26,s*.075,'white');oval(x,y,s*.23,s*.05,col)
 if(a)c.drawImage(people,f%3*a,Math.floor(f/3)*a,a,a,x-s*.5,y-s+Math.sin(4*t+f)*2,s,s)}
 let list=g.players.filter(p=>p!==P()).concat([P()])
 for(let p of list){let a=g.players.indexOf(p),x=X(p.pos),y=Y(p.pos),self=p===P(),s=(self?82:54)*Math.max(.57,Math.min(1,scale))*(p.age<12?.86:1)
 if(scale<.45){if(self||scale>.25){oval(x,y,12,12,'white');oval(x,y,10,10,colors[a]);text(a+1,x,y,12,'white')}continue}
 if(!self&&p.pos===P().pos)x+=39+a*29
 if(self&&scale>.6)for(let k=0;k<p.kids+Number(p.married);k++)token(x+36+23*k,y-8,avatars[(avatars.indexOf(p.face)+k+1)%8],p.married&&!k?48:34,'white')
 if(p.monk)token(x-34,y-22+Math.cos(t*4)*3,2,49,'#ffb52a')
 token(x,y,p.face,s,colors[a]);if(self){rect(x-18,y-s-19,36,18,colors[a],8);text((a+1)+'P',x,y-s-10,12,'white')}}
}
let pts={},moved=false,pinch=0,last=0
board.onpointerdown=e=>{board.setPointerCapture(e.pointerId);pts[e.pointerId]=[e.clientX,e.clientY];moved=false;pinch=0}
board.onpointermove=e=>{let a=pts[e.pointerId];if(!a)return;let dx=e.clientX-a[0],dy=e.clientY-a[1];if(!moved&&Math.abs(dx)+Math.abs(dy)<4)return;moved=true;pts[e.pointerId]=[e.clientX,e.clientY]
let q=Object.values(pts);if(q.length===2){let v=Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1]);if(pinch)scale=Math.max(.035,Math.min(3,scale*v/pinch));pinch=v}else{cx-=dx/scale;cy-=dy/scale}}
board.onpointercancel=e=>delete pts[e.pointerId]
board.onpointerup=e=>{delete pts[e.pointerId];if(moved||busy||!g)return;let h=hit.map(([i,x,y,r])=>[i,Math.hypot(x-e.clientX,y-e.clientY),r]).filter(([i,d,r])=>d<r).sort((a,b)=>Number(!!paths[b[0]])-Number(!!paths[a[0]])||a[1]-b[1])[0];if(h)pick(h[0])}
board.onwheel=e=>scale=Math.max(.035,Math.min(3,scale*Math.exp(-e.deltaY*.001)))
function frame(t){if(g&&t-last>(veil.hidden?50:450)&&!document.hidden){try{draw()}catch(err){console.error(String(err),err.stack);return}last=t}requestAnimationFrame(frame)}

'use strict'
const $=id=>document.getElementById(id),home=$('home'),hud=$('hud'),veil=$('veil'),sheet=$('sheet'),choose=a=>a[Math.floor(Math.random()*a.length)],idx=n=>Array.from({length:n},(_,i)=>i),P=()=>g.players[g.turn],money=n=>Math.round(n).toLocaleString()+'万円',face=f=>'<i class="face" style="background-position:'+f%3*50+'% '+Math.floor(f/3)*50+'%"></i>',esc=x=>String(x).replace(/[&<>"']/g,''),select=(a,i,id)=>'<select id="'+id+'">'+a.map((v,k)=>'<option value="'+k+'" '+(k===i?'selected':'')+'>'+v+'</option>').join('')+'</select>',val=id=>+$ (id).value
let g=null,busy=false,phase='',dist=[],best=0,toastTimer,paused=false,anim=false
const modes=['おてがる','ふつう','じっくり','とことん'],ages=[6,12,18,22],speeds=['ゆっくり','ふつう','はやい','超高速','スキップ'],styles=['🐰 速さ','🐢 堅実','🦊 経営','🐻 家族','🦉 知識','🐵 いたずら','🐯 勝負師','🐲 万能'],avatars=[0,1,3,4,5,6,7,8],names=['ひなた','そら','なぎ','はる'],seasons=['🌸 春','🌻 夏','🍁 秋','⛄ 冬']
let options=read('opts')||{bgm:40,sfx:55,voice:70,speed:1,cpu:3}
function read(k){try{return JSON.parse(localStorage.getItem('JADV1'+k))}catch{return null}}
function storeData(k,o){try{localStorage.setItem('JADV1'+k,JSON.stringify(o));return true}catch{return false}}
function say(t,ms=1300){$('toast').className='';clearTimeout(toastTimer);$('toast').textContent=t;$('toast').style.opacity=t?1:0;toastTimer=setTimeout(()=>$('toast').style.opacity=0,ms)}
function speak(t){try{if(!options.voice)return;speechSynthesis.cancel();let s=new SpeechSynthesisUtterance(t);s.lang='ja-JP';s.rate=.88;s.volume=options.voice/100;speechSynthesis.speak(s)}catch{}}
function celebrate(){
 if(!document.body||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return
 for(let i=0;i<40;i++){let f=document.createElement('i');f.className='fetti';f.style.cssText='left:'+Math.random()*97+'vw;background:'+choose([...colors,'#ffd530'])+';animation-delay:'+Math.random()*.45+'s';document.body.append(f);f.onanimationend=()=>f.remove()}
}
function pop(title,body,actions=[]){
 if(/一番のり！|最終結果|おめでとう！|できたね！/.test(title))celebrate()
 say('');veil.hidden=false;sheet.innerHTML='<h2>'+title+'</h2><div id="body">'+body+'</div><div id="actions"></div>'
 for(let [label,fn] of actions){let b=document.createElement('button');b.innerHTML=label;b.onclick=fn;$('actions').append(b)}
 $('actions').hidden=!actions.length
}
function closePop(){veil.hidden=true;sheet.innerHTML='';window.speechSynthesis?.cancel()}
function msg(t,b,cb,label='つぎへ'){pop(t,b,[[label,()=>{closePop();cb()}]])}
document.addEventListener('click',e=>{if(e.target.closest('button'))Music.fx('tap')},true)
function settings(back){
 pop('あそびやすさ・音', ['BGM','効果音','読み上げ'].map((n,i)=>'<div class="row">'+n+' <input type="range" value="'+options[['bgm','sfx','voice'][i]]+'" id="vol'+i+'"></div>').join('')+'<p>移動 '+select(speeds,options.speed,'speed')+'　COM '+select(speeds,options.cpu,'cpu')+'</p><small>読み上げには端末の日本語音声を使います。</small>',[['決定',()=>{options.speed=val('speed');options.cpu=val('cpu');storeData('opts',options);back()}],['声をきく',()=>speak('さあ、たびに でかけよう！')]])
 ;['bgm','sfx','voice'].forEach((k,i)=>$('vol'+i).oninput=e=>{options[k]=+e.target.value;Music.volume(options.bgm/100,options.sfx/100)})
}
function title(){
 closePop();g=null;paused=false;busy=false;paths=[];route=[];hud.innerHTML='';home.hidden=false;Music.volume(options.bgm/100,options.sfx/100);Music.play('title')
 home.innerHTML='<a id="backPlaza" href="../">‹ ひろば</a><div id="logo"><strong>人生</strong> <em>日本編</em><br>アドベンチャー<br><b>ゲーム</b></div><div id="main"><button class="hot" onclick="setup()">▶　はじめる</button><button onclick="saves(false)">つづきから</button><button onclick="practice()">れんしゅう</button><button onclick="libraryView(closePop)">旅のずかん</button><button onclick="settings(closePop)">⚙ 設定</button></div>'
}
function practice(){msg('サンゾーと れんしゅう',face(2)+'<p>さいころを ふって、はたの まちへ いこう！</p>3回 あそべるよ。お金と しょうごうを あつめよう。<br><small>れんしゅうでは オートセーブを しません。</small>',()=>start([{name:'ひなた',face:0,bot:false,level:1,style:0,diff:1}],0,0,3,0,0,true),'やってみる')}
function setup(){
 pop('旅のじゅんび','<div class="row">スタート '+select(ages.map(x=>x+'歳'),2,'age')+' 長さ '+select(modes,0,'mode')+' <strong id="time"></strong></div><div id="seats"></div><div class="row">クイズ '+select(['なし','少なめ','ふつう','多め','学習'],2,'freq')+' 妨害 '+select(['なし','移動のみ','すべて'],1,'inter')+' 逆転の応援 '+select(['なし','標準','強め'],1,'assist')+'</div><p class="sub">顔をタップして旅人をえらぼう。右端はクイズのむずかしさです。</p>',[['出発する！',()=>{
 let list=[];for(let i of idx(4)){let kind=val('kind'+i);if(kind)list.push({name:esc($('n'+i).value.trim())||names[i],face:avatars[faces[i]],bot:kind===2,style:val('style'+i),level:val('lv'+i)+1,diff:val('q'+i)+1})}
 if(!list.length)return say('ひとり以上 えらんでね')
 let args=[list,val('mode'),val('age'),val('freq'),val('inter'),val('assist')]
 if(read(0))pop('あたらしい旅','オートセーブが更新されます。手動セーブは残ります。',[['出発する',()=>start(...args)],['もどる',setup]]);else start(...args)
 }],['もどる',closePop]])
 let faces=[0,1,2,3]
 $('seats').innerHTML=idx(4).map(i=>'<div class="seat" style="border-left:6px solid '+colors[i]+'"><button id="av'+i+'" style="padding:0;box-shadow:none">'+face(avatars[i])+'</button>'+select(['なし','人間','COM'],i==0?1:i==1?2:0,'kind'+i)+'<input id="n'+i+'" value="'+names[i]+'" maxlength="7">'+select(['やさしい','ふつう','むずかしい','博士','達人'],0,'q'+i)+'<div class="row" id="cpu'+i+'">'+select(styles,[1,0,4,6][i],'style'+i)+select(['★1','★2','★3','★4','★5'],1,'lv'+i)+'</div></div>').join('')
 function update(){
 let m=val('mode');$('time').textContent=(66-ages[val('age')])/[2,1,.5,.25][m]+'手番／人'
 for(let i of idx(4)){$('cpu'+i).hidden=val('kind'+i)!==2;$('n'+i).disabled=$('q'+i).disabled=!val('kind'+i)}
 }
 for(let i of idx(4))$('av'+i).onclick=()=>{$('av'+i).innerHTML=face(avatars[faces[i]=(faces[i]+1)%8])}
 $('body').onchange=update;update()
}
function start(list,mode,a,freq,interference,assist,practice=false){
 let age=ages[a],dt=[2,1,.5,.25][mode]
 g={saveId:Date.now(),mode,dt,freq,assist,interference,practice,round:0,start:age,total:practice?3:(66-age)/dt,turn:0,players:list,goal:0,news:'旅のはじまり',ready:false}
 buildMap(mode)
 for(let p of list){Object.assign(p,{age,money:age<18?180:600,debt:0,job:'未就業',stats:[30,30,30,30,30,30],happy:45,pos:12,city:12,visits:[12],correct:0,goals:0,quests:0,married:false,kids:0,bag:['特急券',list.length>1?'合流チケット':'新幹線券','お守り'],cap:5,dice:1,log:['東京から出発'],awards:{},claimed:{},missions:[],steps:0});econInit(g,p);p.autoFund=p.bot;if(!p.bot&&!practice)collect(p,12)}
 newGoal(12);list.forEach(missions);closePop();home.hidden=true;focus(12);save(0);begin()
}
function newGoal(i){let d=bfs(i).dist,poss=idx(N).filter(k=>d[k]>= (g.practice?1:4)&&d[k]<=(g.practice?3:9+g.mode*3));let fresh=poss.filter(x=>!(g.recent||[]).includes(x));g.goal=choose(fresh.length?fresh:poss.length?poss:idx(N).filter(k=>k!==i));g.recent=[...(g.recent||[]),g.goal].slice(-5);dist=bfs(g.goal).dist}
function save(k){if(!g||g.practice)return;g.saved=Date.now();if(!storeData(k,g))say('保存できません。端末の空き容量をご確認ください')}
function saves(manual){
 let a=[];for(let i of idx(4)){
 let v=read(i);if(manual&&!i)continue
 let t=(i?'記録 '+i:'自動')+'　'+(v?v.players[0].name+'ほか '+(v.round+1)+'手目 '+new Date(v.saved).toLocaleDateString():'空き')
 if(manual)a.push([t,()=>{let ok=()=>{save(i);menu()};if(v)pop('上書きしますか？',t,[['保存する',ok],['やめる',()=>saves(true)]]);else ok()}])
 else if(v)a.push([t,()=>{g=v;buildMap(g.mode);dist=bfs(g.goal).dist;home.hidden=true;closePop();focus(P().pos);begin()}])
 }
 pop(manual?'手動セーブ':'つづきから',a.length?'記録をえらんでください':'まだ 記録が ありません',[...a,['もどる',manual?menu:closePop]])
}
function region(i){let j=PLACES.findIndex(x=>x[1]==PLACES[i][1]);return ['hokkaido','tohoku','kanto','chubu','kinki','chugoku','shikoku','kyushu','okinawa'][[0,6,13,22,29,34,38,45,46].findIndex(k=>j<=k)]||'map'}
function place(i){return i<N?PLACES[i][0]:tiles[nodes[i].type]}
function rank(p){return 1+g.players.filter(q=>assets(g,q)>assets(g,p)).length}
function setHud(){
 let p=P(),idle=!busy&&!p.bot,roll=phase==='choice',d=dist[p.pos]
 hud.innerHTML='<div id="top"><button class="who" style="border-left:6px solid '+colors[g.turn]+'" onclick="if(!busy)statusView()">'+face(p.face)+'<div>'+p.name+'　'+Math.floor(p.age)+'歳<br><small>'+(p.bot?'COM ': '')+occupation(p)+'・'+seasons[g.round%4]+'</small></div></button><button class="dest" onclick="focus(g.goal)">⚑　'+place(g.goal)+'　<b>あと '+d+' マス</b></button><button onclick="if(!busy&&!paths.length)ranking()">'+rank(p)+'位　'+money(assets(g,p))+'<br><small>手持ち '+money(p.money)+'</small></button><button onclick="pauseMenu()">☰</button></div><div id="rail"><button onclick="scale=Math.min(3,scale*1.45)">＋</button><button onclick="scale=Math.max(.035,scale/1.45)">−</button><button onclick="focus(P().pos)">◎</button><button onclick="fit(idx(N))">🗾</button></div><div id="bot"><div class="row"><span class="pill">'+(g.round+1)+' / '+g.total+'<br><small>'+modes[g.mode]+'</small></span>'+(idle&&!roll?'<button onclick="bag()">🎒 もちもの</button><button onclick="tasks()">🏆 目標</button>':'')+'</div>'+(idle?roll?'<button onclick="routesList()">🎲 '+p.roll+'　行き先一覧</button><button class="gold" onclick="pick(P().recommend)">おまかせ</button><button class="hot roll" onclick="move(best)">ここへ行く › ' +place(best)+'</button>':'<button onclick="menu()">旅メニュー</button><button class="hot roll" onclick="rollDice()">🎲 サイコロ '+(p.dice>1?'×'+p.dice:'')+'</button>':'<span class="pill">'+(p.bot?p.name+'「'+['一番のりだ！','こつこついこう','お店をさがそう','いい旅だね','クイズはまかせて','どこへ行こうかな','勝負だ！','つぎの一手は…'][p.style]+'」':phase==='roll'?'サイコロをふっています':'移動中…')+'</span>')+'</div>'
}
function pauseMenu(){if(!busy){if(phase==='choice')return pop('行き先をえらぼう','赤いマスをタップ。オレンジの線がえらんだ道だよ。',[['もどる',closePop],['設定',()=>settings(closePop)]]);return menu()}
 if(P().bot){paused=true;say('手番のあとに一時停止します')} }
function resume(){closePop();paused=false;if(!g.ready||P().bot)begin();else{busy=false;phase='ready';setHud()}}
function menu(){
 let p=P()
 pop('旅メニュー','<div class="row">'+face(p.face)+p.name+'　'+money(p.money)+'　♥ '+Math.round(p.happy)+'</div><p class="sub">📰 '+g.news+'</p><div class="grid">'+(p.bot||!g.ready?'':'<button onclick="career(g,P(),resume)">💼 進学・しごと</button><button onclick="family(g,P(),resume,true)">🏠 家族・出会い</button><button onclick="bank(g,P(),resume)">💰 お金・経営</button><button onclick="tasks()">🏆 称号の換金</button>')+'<button onclick="libraryView(menu)">📖 旅のずかん</button><button onclick="ranking()">🏅 順位・交代</button><button onclick="statusView()">📷 旅の記録</button><button onclick="settings(menu)">⚙ 音・はやさ</button>'+(g.practice?'':'<button onclick="saves(true)">💾 セーブ</button>')+'<button onclick="quit()">タイトルへ</button></div>',[['旅にもどる',resume]])
}
function quit(){pop('タイトルにもどる？',g.practice?'練習を終了します。':'現在の手番を自動保存します。',[['保存して終了',()=>{save(0);title()}],['やめる',menu]])}
function ranking(){pop('みんなの資産',g.players.map((q,i)=>'<div class="card">'+face(q.face)+'　'+rank(q)+'位 '+q.name+' '+money(assets(g,q))+'　<button onclick="g.players['+i+'].bot=!g.players['+i+'].bot;ranking()">'+(q.bot?'COM → 人間':'人間 → COM')+'</button><br><small>目的地まで '+dist[q.pos]+' マス　'+occupation(q)+'</small></div>').join(''),[['もどる',resume]])}
function statusView(){let p=P();pop(p.name+'の旅',face(p.face)+'　'+place(p.pos)+'　'+Math.floor(p.age)+'歳　♥ '+Math.round(p.happy)+'<p>'+p.visits.length+'都市 ／ 正解 '+p.correct+'問 ／ 目的地 '+p.goals+'回</p>'+(p.monk?'サンゾー同行中・親しさ '+p.monk+'<br>':'')+'<div class="card">'+p.log.slice().reverse().join('<br>')+'</div>',[['もどる',closePop]])}
function bag(){bagView(g,P(),()=>{closePop();if(P().joined){P().joined=false;meet(resume)}else resume()})}
function missions(p){
 for(let type of ['visit','quiz','step'])if(!p.missions.some(m=>m.type===type)){
 let d=bfs(p.pos).dist,near=idx(N).filter(i=>d[i]>=1&&d[i]<=7&&!p.visits.includes(i)),i=choose(near)??g.goal
 if(type==='quiz'&&!g.freq)continue
 p.missions.push(type==='visit'?{type,i,title:place(i)+'へ行こう',prize:440}:type==='quiz'?{type,n:p.correct+2,title:'クイズで通算 '+(p.correct+2)+' 問正解',prize:280}:{type,n:p.steps+12,title:'通算 '+(p.steps+12)+' マス進む',prize:200})
 }
}
function award(p){
 let list=[],v=new Set(p.visits.map(i=>PLACES[i][1])).size
 function add(ok,k,n){if(ok&&!p.awards[k]){p.awards[k]=n;list.push(k);p.log.push('🏅 '+k)}}
 for(let [k,n] of [[3,200],[10,600],[25,1400],[47,5000]])add(v>=k,k+'都道府県の旅',n)
 for(let [k,n] of [[1,100],[5,500],[15,1500],[30,2700]])add(p.correct>=k,'ものしり '+k+'問',n)
 add(p.goals>=1,'はじめての一番乗り',300);add(p.goals>=4,'目的地の達人',1400);add(p.kids>0,'子育ての一歩',500);add(p.happy>=80,'しあわせ名人',1000);add(p.happy>=100,'最高の人生',2000);add(p.quests>=5,'おねがい名人',700);add(p.xpYears>=10,'働きもの',500);add(Object.keys(p.shops).length>=3,'商売上手',800);add(p.visits.some(i=>i===0)&&p.visits.includes(46),'北から南まで',1500);add(p.steps>=100,'百歩の旅人',800);add(p.monk>=4,'サンゾーの親友',650)
 return list
}
function tasks(){
 let p=P(),a=[]
 for(let [k,n] of Object.entries(p.awards))if(!p.claimed[k])a.push([k+'　＋'+money(.7*n),()=>{p.money+=Math.round(.7*n);p.claimed[k]=true;Music.fx('cash');setHud();tasks()}])
 pop('目標と称号',p.missions.map((m,k)=>'<div class="card">◇ '+m.title+'　＋'+money(m.prize)+(k===0?'<button onclick="closePop();focus(P().missions[0].i)">地図</button>':'')+'</div>').join('')+'<p>獲得した称号　'+(Object.keys(p.awards).map(k=>k+(p.claimed[k]?'（換金済）':' '+money(p.awards[k]))).join(' ／ ')||'まだありません')+'</p><small>今すぐ換金すると70％。最後まで持つと100％！</small>',[['もどる',resume],...a])
}
const delay=ms=>new Promise(r=>setTimeout(r,ms)),mult=()=>[1.45,1,.45,.15,0][P().bot?options.cpu:options.speed]
function begin(){
 closePop();let p=P();busy=true;phase='start';focus(p.pos);paths=[];route=[];Music.play(region(p.city));setHud()
 function ready(){g.ready=true;phase='ready';busy=p.bot;setHud()
 if(p.bot){let game=g;setTimeout(()=>{if(g!==game)return;if(paused){busy=false;return menu()}bagView(g,p,()=>{if(p.joined){p.joined=false;meet(rollDice)}else rollDice()})},Math.max(15,550*mult()))}
 else if(!g.round&&!p.guide){p.guide=true;msg('めざせ、'+place(g.goal)+'！',face(2)+'<p>'+p.name+'、サイコロを ふってみよう！</p>赤いマスを えらんで「ここへ行く」を おしてね。<br>目的地は 通りすぎずに 止まれるよ。<p class="sub">旅メニューから しごとや 家族をえらべるよ。称号をお金にかえて 総資産で勝負！</p>',()=>{},'しゅっぱつ！')}
 else if(g.players.length>1)say(p.name+' の番だよ',850)
 }
 if(g.ready)return ready()
 p.age=g.start+g.round*g.dt
 let degree=graduate(p)
 let before=p.money
 function life(){
 if([6,12,16].includes(p.age)){
 let schoolName=p.age===6?'小学校':p.age===12?'中学校':'高校'
 p.log.push(p.age+'歳　'+schoolName+'で新しい友達ができた')
 }
 if(p.age<18){p.money+=Math.round(35*g.dt);let k=choose(idx(5));p.stats[k]=Math.min(100,p.stats[k]+Math.ceil(g.dt*3))}
 pay(g,p);earn(g,p)
 if(g.assist&&rank(p)===g.players.length&&g.players.length>1&&Math.random()<g.assist*.12&&p.bag.length<p.cap)p.bag.push('特急券')
 if(p.monk){let n=Math.random()<.27&&p.monk<3?-45:65*p.monk;p.money+=n;p.log.push('サンゾー '+money(n));if(n>0&&p.monk>=3)p.dice=Math.max(p.dice,2)}
 function notice(){
 p.lastGain=p.money-before;ready()
 if(!p.bot&&g.round&&veil.hidden)say(p.name+'　'+(p.lastGain>=0?'＋':'')+money(p.lastGain)+(p.monk?'　サンゾー同行中':''),1050)}
 if(g.practice)return notice()
 family(g,p,notice)
 }
 if(!g.practice&&!p.study&&(degree||[18,22,30,45].some(x=>p.age>=x&&p.age-g.dt<x)||(p.bot&&p.age>=18&&p.job==='未就業'))){
 if(p.bot)career(g,p,life)
 else pop((degree?degree+'を卒業！　':'新しい一歩　')+Math.floor(p.age)+'歳',face(p.face)+'<p>'+p.name+'の進路をえらぼう。</p>仕事をすると、毎年お給料をもらえます。',[['仕事・進学を見る',()=>career(g,p,life)],['あとで',()=>{closePop();life()}]])
 }else if(p.age<18&&!g.practice&&[12,16].includes(p.age)){
 let study=k=>{closePop();p.stats[k]=Math.min(100,p.stats[k]+20);p.log.push(['科学部','運動部','美術部','放送部','工作クラブ','旅クラブ'][k]+'を体験');life()}
 if(p.bot)study(p.style%6)
 else pop(p.age+'歳　なにを やってみる？','すきなことを えらんでね。とくいなことが ふえるよ！',['🔬 じっけん','⚽ スポーツ','🎨 おえかき','🎤 おはなし','🛠 こうさく','🧭 たんけん'].map((x,i)=>[x,()=>study(i)]))
 }else life()
}
function routes(start,n){
 let active=new Map([[start,[]]]),out=[]
 for(let k=0;k<n;k++){let next=new Map()
 for(let [i,path] of active){
 for(let j of nodes[i].a){
 if(j===g.goal){if(!out[j])out[j]=path.concat(j);continue}
 if(next.has(j))continue
 next.set(j,path.concat(j))
 }}active=next}
 for(let [i,path] of active)out[i]=path
 return out
}
function score(i,p,depth=0){
 let v=nodes[i];return {distance:dist[i],goal:i===g.goal,profit:v.type===0?160:v.type===5?-100:i<N?90:0,mission:p.missions[0]?.i===i,newPlace:i<N&&!p.visits.includes(i),quiz:v.type===3,risk:v.type===5?1:0,shop:i<N,fun:v.type===1?1:.3,next:depth?v.a.map(j=>score(j,p,depth-1)):[]}}
// Each face has its own pips. The outer roll returns to zero; the inner cube points the sampled face forward.
const pipLayouts=[[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]]
const sides=['','rotateY(0deg)','rotateY(90deg)','rotateX(90deg)','rotateX(-90deg)','rotateY(-90deg)','rotateY(180deg)']
function die(v,i){
 const faces=sides.slice(1).map((rot,k)=>'<div class="side" style="transform:'+rot+' translateZ(calc(var(--die) / 2))">'+pipLayouts[k+1].map(n=>'<i style="grid-area:'+Math.ceil(n/3)+' / '+((n-1)%3+1)+'"></i>').join('')+'</div>').join('')
 return '<div class="die"><div class="tumble" style="--spin:'+(i%2?360:-360)+'deg"><div class="cube" style="transform:'+sides[[0,1,5,4,3,2,6][v]]+'">'+faces+'</div></div></div>'
}
async function showDice(rolls,total,speed){
 const box=$('toast')
 clearTimeout(toastTimer)
 box.className='dice'
 box.style.opacity=1
 box.style.setProperty('--duration',Math.round(600*speed)+'ms')
 box.innerHTML='<div class="tray" aria-hidden="true">'+rolls.map(die).join('')+'</div><strong>'+(rolls.length>1?rolls.join(' ＋ ')+' ＝ ':'')+total+' マス</strong>'
 await delay(Math.round(600*speed)+Math.max(460,Math.round(650*speed)))
 box.style.opacity=0
}
async function rollDice(){
 if(phase!=='ready')return
 let p=P();busy=true;phase='roll';setHud();focus(p.pos)
 let rolls=idx(p.slow?1:p.dice).map(()=>p.slow?1:1+Math.floor(Math.random()*6));p.slow=0;p.dice=1;let n=rolls.reduce((a,b)=>a+b)
 Music.fx('roll')
 if(mult()){
   if(!p.bot)await showDice(rolls,n,mult())
   else {say(rolls.join(' ＋ ')+' → '+n+' マス',Math.round(760*mult()));await delay(810*mult())}
 }
 paths=routes(p.pos,n);let choices=Object.keys(paths).map(Number)
 if(p.bot){let index=think({options:choices.map(i=>score(i,p,p.level>=3?2:0)),level:p.level,style:p.style,turns:g.total-g.round});return move(choices[index])}
 busy=false;p.roll=n;phase='choice';best=choices.sort((a,b)=>dist[a]-dist[b]||Number(b<N)-Number(a<N))[0];p.recommend=best;route=paths[best];fit([p.pos,...route]);setHud()
 if(g.practice||!g.round)say('赤いマスをタップ！　おすすめは '+place(best),1050)
}
function pick(i){
 if(paths[i]){best=i;route=paths[i];fit([P().pos,...route]);setHud();Music.fx('tap');say(place(i)+'　あと'+dist[i]+'マス',850);return}
 if(i<N){let v=PLACES[i];msg(v[1]+'・'+v[0],'<big>'+v[8]+' '+v[4]+'</big><p>県内の見どころ　'+v[6]+'</p>'+v[7],()=>{},'とじる')}
}
function routesList(){pop('行き先をえらぶ','目的地に近い順だよ。',Object.keys(paths).map(Number).sort((a,b)=>dist[a]-dist[b]).map(i=>[place(i)+' あと'+dist[i],()=>{closePop();pick(i)}]).concat([['もどる',closePop]]))}
async function move(i){
 if(!paths[i]||phase==='moving')return
 phase='moving';busy=true;let p=P(),path=paths[i];paths=[];route=[];setHud()
 for(let j of path){p.pos=j;p.steps++;focus(j);if(mult()){Music.fx('step');await delay(165*mult())}}
 let goal=i===g.goal
 let arrive=()=>{if(i<N){p.city=i;if(!p.visits.includes(i))p.visits.push(i);if(!p.bot&&!g.practice)collect(p,i);Music.play(region(i))}
 if(goal){
 let n=500+Math.floor(p.age*9);p.money+=n;p.goals++;p.log.push('⚑ '+place(i)+' 一番乗り！ '+money(n))
 let far=Math.max(...g.players.map(q=>dist[q.pos])),t=choose(g.players.filter(q=>dist[q.pos]===far))
 g.players.forEach(q=>q.monk=q===t?(q.monk||1):0);newGoal(i);Music.fx('good')
 if(!p.bot)return msg('一番のり！ '+place(i),'<big>賞金 ＋'+money(n)+'</big><p>'+face(2)+'　'+t.name+'に サンゾーが同行！</p>つぎの目的地は '+place(g.goal)+'。',()=>land(i,true))
 }land(i,goal)}
 if(!goal)meet(arrive);else arrive()
}
function meet(cb){
 let p=P(),q=g.players.find(a=>a!==p&&a.pos===p.pos)
 if(!q)return cb()
 let coop=()=>{p.money+=60;q.money+=60;p.happy+=3;q.happy+=3;closePop();cb()}
 if(p.bot)return coop()
 let actions=[['いっしょに旅 ＋60万ずつ',coop],['サイコロ対決',()=>{let a=choose([1,2,3,4,5,6]),b=choose([1,2,3,4,5,6]);if(a!=b)(a>b?p:q).money+=180;msg('サイコロ対決',p.name+' '+a+' 対 '+q.name+' '+b+'<p>'+(a===b?'ひきわけ':(a>b?p:q).name+'に180万円！')+'</p>',cb)}]]
 if(!q.bot&&p.bag.length&&q.bag.length)actions.push(['交換を提案',()=>pop('交換する？',p.name+'の'+p.bag[0]+' ⇄ '+q.name+'の'+q.bag[0],[['交換する',()=>{[p.bag[0],q.bag[0]]=[q.bag[0],p.bag[0]];closePop();cb()}],['やめる',()=>{closePop();cb()}]] )])
 pop(q.name+'に会った！',face(p.face)+'　'+face(q.face),actions)
}
function land(i,goal){
 let p=P(),v=nodes[i],city=i<N,cityData=PLACES[p.city]
 function after(){if(city&&!g.practice)property(g,p,i,finish);else finish()}
 function quiz(){
 if(!g.freq||(!goal&&v.type!==3&&Math.random()>[0,.08,.27,.58,1][g.freq]))return after()
 let reward=ok=>{if(ok){p.money+=120;p.correct++;p.stats[0]=Math.min(100,p.stats[0]+3);if(p.monk)p.monk=Math.min(5,p.monk+1);p.log.push('💡 '+cityData[1]+'クイズ ＋120万円');if(!p.bot)Music.fx('cash')}Music.play(region(p.city));after();if(ok&&!p.bot)say('正解！ ＋120万円',720)}
 if(p.bot)reward(Math.random()<.34+.12*p.level)
 else{Music.play('quiz');askQuiz(p.city,p.diff,reward)}
 }
 function show(t,txt){if(p.bot)quiz();else msg(t,txt,quiz)}
 if(city){
 p.money+=100;let a=cityData
 p.log.push(Math.floor(p.age)+'歳　'+a[0]+'で'+a[4]+'を味わった')
 return show(a[1]+'・'+a[0]+' に到着！','<big>'+a[8]+' '+a[4]+'　＋100万円</big><div class="card">この地域の見どころ　'+a[6]+'<p>'+a[7]+'</p></div>')}
 if(v.type===4){
 let s=choose(STORIES),act=k=>{let st=k?3:4;p.stats[st]=Math.min(100,p.stats[st]+8);p.happy+=5;p.money+=70;p.log.push(s[0]+'・'+s[k+2]);show(s[0],s[k+4]+'<p>'+(k?'社交力':'創造力')+' ＋8　♥ ＋5　＋70万円</p>')}
 if(p.bot)act(choose([0,1]));else pop(s[0],s[1],[[s[2],()=>act(0)],[s[3],()=>act(1)]])
 return}
 let txt=''
 switch(v.type){
 case 0:p.money+=180;txt='旅の写真が入賞！ ＋180万円';break
 case 1:p.happy+=9;p.love=(p.love||0)+20;txt='地元の人と なかよくなったよ！ ♥ ＋9';break
 case 2:{let k=giveItem(g,p,p.city);if(k)txt='「'+k+'」を手に入れた！';else{txt='バッグがいっぱい。＋80万円';p.money+=80}break}
 case 3:p.stats[0]=Math.min(100,p.stats[0]+6);txt='博物館を見学！ 知力 ＋6';break
 case 5:p.money-=70;txt='旅先でくつが壊れた！ 修理代 −70万円';break}
 if(!p.bot)Music.fx(v.type===5?'bad':'good')
 if(v.type===3&&g.freq)quiz();else show(tiles[v.type],'<big>'+txt+'</big>')
}
function finish(){
 let p=P(),summary=[];p.happy=Math.min(100,Math.max(0,p.happy))
 p.missions=p.missions.filter(m=>{if(m.type==='visit'?p.pos===m.i:m.type==='step'?p.steps>=m.n:p.correct>=m.n){p.quests++;p.money+=m.prize;summary.push(m.title+' ＋'+money(m.prize));return false}return true});missions(p)
 summary.push(...award(p).map(k=>'🏅 '+k+' 獲得！'))
 if(!p.bot&&!g.practice)collect(p,p.city,false)
 function advance(){
 closePop();g.ready=false
 if(++g.turn>=g.players.length){g.turn=0;g.round++;if(g.round>=g.total){if(!g.practice)g.players.forEach(q=>{q.age=65;graduate(q)});return endGame()};marketTick(g)}
 save(0);if(paused){busy=false;return menu()}begin()
 }
 if(!p.bot&&summary.length){Music.fx('good');msg('おめでとう！',summary.join('<br>'),advance)}else advance()
}
function endGame(){
 paused=false;busy=true;hud.innerHTML='';Music.play('win')
 if(!g.practice&&read(0)?.saveId===g.saveId)try{localStorage.removeItem('JADV10')}catch{}
 for(let p of g.players){
 p.before=assets(g,p)
 if(g.players.length>1)for(let [k,n] of [['goals','目的地の覇者'],['correct','クイズ王'],['happy','幸福王']])if(p[k]>0&&g.players.every(q=>p[k]>=q[k]))p.awards[n]=900
 p.bonus=Object.entries(p.awards).reduce((s,[n,v])=>s+(p.claimed[n]?0:v),0)
 p.money+=p.bonus
 if(!p.bot&&!g.practice)collect(p,p.city,false)
 }
 album(0)
}
function album(i){let p=g.players[i]
 pop(p.name+'の人生アルバム',face(p.face)+'　'+occupation(p)+'　'+p.visits.length+'都市　正解 '+p.correct+'問<div class="card" style="max-height:32vh;overflow:auto">'+p.log.join('<br>')+'</div><p>'+Object.keys(p.awards).join(' ・ ')+'</p>総資産 '+money(p.before)+'　<big>称号 ＋'+money(p.bonus)+'</big>',[[i+1<g.players.length?'次の旅人':'結果発表',()=>i+1<g.players.length?album(i+1):results()]])}
function results(){Music.fx('good');pop(g.practice?'れんしゅう できたね！':'🎊 最終結果',g.players.slice().sort((a,b)=>assets(g,b)-assets(g,a)).map(p=>'<div class="card">'+face(p.face)+' <b>'+rank(p)+'位　'+p.name+'</b>　<big>'+money(assets(g,p))+'</big><br><small>'+p.visits.length+'都市 ・ お店 '+Object.keys(p.shops).length+'件 ・ 称号 '+Object.keys(p.awards).length+'個</small></div>').join(''),[['タイトルへ',title],['アルバム',()=>album(0)]])}
title()
requestAnimationFrame(frame)

// 仕事の条件や資格は、このゲーム内の簡略化したルール。
;(()=>{
const abilities=['知力','体力','芸術','社交','創造','運'];
const schools=['','専門学校','大学','医大'];
const types=['安定','成長','一発','経営','成果'];
const ranks=['見習い','一人前','達人','名人'];
const db=[
 ['医療','🏥',[
 ['医師',1100,1,3,0,65,'医師免許'],['看護師',510,0,1,3,38,'看護資格'],['薬剤師',690,0,2,0,48,'薬剤師資格'],['獣医師',810,1,2,0,55,'獣医師免許']]],
 ['技術','🔬',[
 ['エンジニア',620,1,1,4,42],['研究者',720,4,2,0,52],['発明家',450,4,0,4,55],['ゲームクリエイター',600,4,1,4,45]]],
 ['公共','🚒',[
 ['警察官',560,0,0,1,40,'採用試験'],['消防士',580,0,0,1,42,'採用試験'],['教師',650,0,2,3,40,'教員免許'],['公務員',480,0,0,0,35,'採用試験']]],
 ['芸能','🎤',[
 ['俳優',390,2,0,2,40],['歌手',420,2,0,2,45],['お笑い芸人',340,2,0,3,30],['アイドル',410,2,0,3,45]]],
 ['スポーツ','🏅',[
 ['サッカー選手',510,2,0,1,52],['野球選手',570,2,0,1,56],['プロゴルファー',450,2,0,1,48],['レーサー',510,2,0,1,52,'競技免許']]],
 ['交通','🚂',[
 ['パイロット',980,1,2,0,58,'操縦免許'],['電車の運転士',580,0,0,0,40,'運転免許'],['船長',670,1,1,1,45,'海技免状'],['宇宙飛行士',1300,1,2,0,72,'選抜試験']]],
 ['飲食','🍳',[
 ['料理人',380,3,0,4,30],['パティシエ',530,3,1,2,40],['パン職人',430,3,0,4,35],['寿司職人',480,3,0,4,42]]],
 ['自然','🌾',[
 ['農家',380,3,0,1,30],['漁師',450,3,0,1,40],['酪農家',520,3,1,1,40],['飼育員',450,0,1,3,35]]],
 ['ビジネス','💼',[
 ['会社員',410,0,0,3,0],['経営者',670,3,0,3,55],['投資家',460,2,0,5,45],['弁護士',920,4,2,0,60,'司法試験']]],
 ['創作','🎨',[
 ['漫画家',420,4,0,4,40],['画家',460,4,0,2,45],['動画クリエイター',300,4,0,3,30],['ファッションデザイナー',550,4,1,2,45]]],
 ['ひみつ','✨',[
 ['宇宙旅行の社長',1520,3,2,4,80,'宇宙旅行計画'],['伝説の旅芸人',990,2,0,3,82]]]
];
const jobs=db.flatMap(([group,icon,rows])=>rows.map(([name,wage,type,edu,stat,min,cert])=>({name,wage,type,edu,stat,min,cert,group,icon})));
const current=p=>jobs.find(j=>j.name===p.job);
const rank=p=>[3,2,1,0].find(i=>p.xpYears>=[0,3,8,16][i]);
function init(p){
 p.diploma??=0;p.certs??=[];p.jobHistory??=[];p.xpYears??=0;p.log??=[];
}
const trained=(p,j)=>!j.cert||p.certs.includes(j.name);
const ready=(p,j)=>p.age>=18&&p.diploma>=j.edu&&p.stats[j.stat]>=j.min&&trained(p,j);
const improve=(p,i,n)=>p.stats[i]=Math.min(100,p.stats[i]+n);
const log=(p,t)=>p.log.push(Math.floor(p.age)+'歳　'+t);
function join(p,j){
 if(!ready(p,j)||j.name===p.job)return;
 const moving=!!current(p);
 p.job=j.name;p.xpYears=0;
 if(!p.jobHistory.includes(j.name))p.jobHistory.push(j.name);
 log(p,j.name+'に'+(moving?'転職':'就職')+'！');
}
function school(p,edu){
 if(p.diploma>=edu||p.age<18)return;
 if(p.age>=22&&!p.firstDegree){p.firstDegree=true;}else {
   let cost=[0,70,160,330][edu]-[0,70,160,330][p.diploma];
   if(p.money<cost)return;
   p.money-=cost;
 }
 let old=p.diploma;
 p.diploma=edu;
 improve(p,0,[0,5,12,20][edu]-[0,5,12,20][old]);
 improve(p,4,[0,10,14,16][edu]-[0,10,14,16][old]);
 log(p,schools[edu]+'の課程を修了');
}
const fee=(p,e)=>p.age>=22&&!p.firstDegree?0:[0,70,160,330][e]-[0,70,160,330][p.diploma];
const progress=p=>[p.correct||0,Object.keys(p.shops||{}).length,new Set(p.visits||[]).size];
function reward(p,j){
 const [answers,shops,towns]=progress(p);
 return [
  Math.min(130,answers*6),Math.min(180,answers*10),Math.min(140,towns*5),
  Math.min(250,shops*35),Math.min(130,answers*6),Math.min(180,towns*7),
  Math.min(240,shops*45),Math.min(150,towns*5),Math.min(210,shops*35),
  Math.min(230,towns*5+answers*6),Math.min(290,towns*8)
 ][db.findIndex(d=>d[0]===j.group)];
}
function annual(p,j){
 const r=p.job===j.name?rank(p):0;
 return Math.round((j.wage*.68+145)*(1+r*(j.type===1?.22:.16))+reward(p,j));
}
window.pay=(g,p)=>{
 init(p);
 const j=current(p),dt=g.dt||1;
 if(!j||p.age<18){p.lastPay=0;p.lastTax=0;return 0}
 const r=rank(p);
 let rate=annual(p,j);
 if(j.type===2)rate*=Math.random()<.14+p.stats[5]/1000?3.1:.64;
 if(j.type===3)rate*=.7+.6*Math.random();
 if(j.type===4)rate+=Math.min(420,((p.correct||0)+new Set(p.visits||[]).size)*9);
 const tax=.06*Math.min(500,rate)+.13*Math.min(500,Math.max(0,rate-500))+.22*Math.max(0,rate-1000);
 p.lastTax=Math.round(tax*dt);
 p.lastPay=Math.round(rate*dt)-p.lastTax;
 p.money+=p.lastPay;p.xpYears+=dt;
 if(r<rank(p)){
  log(p,p.job+'の'+ranks[rank(p)]+'に昇進！');
  improve(p,j.stat,4);
 }
 return p.lastPay;
};
function computer(p){
 if(p.age<18)return;
 const style=p.style||0;
 if(p.diploma<2&&fee(p,2)<=p.money*.55)school(p,2);
 const talent=[1,0,3,3,0,2,5,4][style];
 if(p.money>=90&&p.stats[talent]<90){improve(p,talent,10);p.money-=45}
 let best=current(p),score=best?annual(p,best)+55:0;
 for(const j of jobs){
  if(j.edu>p.diploma||j.min>p.stats[j.stat]||(!trained(p,j)&&p.money<25))continue;
  let fav=['交通','公共','ビジネス','医療','技術','芸能','スポーツ','創作'][style]
  let value=annual(p,j)+(talent===j.stat?320:0)+(j.type===[1,0,3,0,4,2,2,1][style]?230:0)+(j.group===fav?520:0);
  if(value>score){best=j;score=value}
 }
 if(best&&!trained(p,best)){p.money-=25;p.certs.push(best.name)}
 if(best)join(p,best);
}
const css=document.createElement('style');
css.textContent=`
.jobui{font-size:clamp(12px,1.85vw,16px);line-height:1.55;text-align:center;color:#154655}
.jobui .jbox{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding:6px 2px;}
.jobui .jbox.tri{grid-template-columns:repeat(3,minmax(0,1fr))}
.jobui button.jbtn{background:#fffdfa;color:#14525b;width:100%;height:auto;min-height:41px;border:1.5px solid #99cfbd;box-shadow:0 2px 0 #71ab9b;white-space:normal;font:inherit;font-weight:800;line-height:1.3;padding:6px 3px;border-radius:12px;cursor:pointer}
.jobui button.jbtn:active{transform:translateY(2px)}
.jobui button.jbtn.hot{background:#ffec9e;color:#5b4215;border-color:#eeae42;box-shadow:0 2px 0 #d99522}
.jobui small{font-size:.86em;display:block;font-weight:600}
.jobui .statline{display:flex;justify-content:center;gap:4px;flex-wrap:wrap}
.jobui .statline span{background:#dff4eb;border-radius:6px;padding:1px 4px}
.jobui .feedback{font-weight:bold;color:#ac461b;background:#ffefca;padding:3px 5px;border-radius:6px}
`;
document.head.append(css);
window.career=(g,p,done=()=>{})=>{
 init(p);
 if(p.bot){computer(p);done();return}
 let events=[],notice='',finished=false;
 const finish=()=>{if(finished)return;finished=true;closePop();done()};
 const btn=(text,cb,hot=false)=>'<button type="button" class="jbtn '+(hot?'hot':'')+'" data-jobpick="'+(events.push(cb)-1)+'">'+text+'</button>';
 const row=(cards,tri=false)=>'<div class="jbox '+(tri?'tri':'')+'">'+cards.join('')+'</div>';
 const msg=(s,next)=>{notice=s;next()};
 function show(title,body,back){
  const j=current(p);
  const info=(j?j.icon+' '+j.name+'／'+ranks[rank(p)]:p.age<18?'学生':'未就業')+'　'+(schools[p.diploma]||'')+'　'+Math.floor(p.money).toLocaleString()+'万円';
  pop(title,'<div id="jobpage" class="jobui"><b>'+info+'</b>'+(notice?'<div class="feedback">'+notice+'</div>':'')+body+'</div>',back?[['もどる',back],['旅に戻る',finish]]:[['旅に戻る',finish]]);
  notice='';
  const currentEvents=events;events=[];
  for(const el of document.querySelectorAll('#jobpage [data-jobpick]'))el.onclick=()=>currentEvents[+el.dataset.jobpick]();
 }
 const stats=()=>'<div class="statline">'+abilities.map((a,i)=>'<span>'+a+' '+p.stats[i]+'</span>').join('')+'</div>';
 function main(){
  const j=current(p),open=jobs.filter(k=>ready(p,k)).sort((a,b)=>annual(p,b)-annual(p,a));
  let menu=[btn('🔎 仕事をさがす<small>分野からえらぶ</small>',groups,true),btn('📚 能力をのばす<small>得意なことを増やす</small>',train)];
  if(p.age>=18&&p.diploma<3)menu.push(btn('🎓 進学する<small>新しい仕事がひらく</small>',learn));
  if(open.length)menu.push(btn('💡 おすすめ<small>'+open[0].name+'をみる</small>',()=>detail(open[0],main),!j));
  const payText=j?'年収の目安 '+annual(p,j)+'万円　前回の手取り '+(p.lastPay||0)+'万円（税 '+(p.lastTax||0)+'万）':'18歳から、条件に合う仕事をえらべます。';
  show('しごとと進路',stats()+payText+row(menu),null);
 }
 function groups(){
  show('どんな仕事をする？',row(db.map(([group,icon])=>btn(icon+' '+group,()=>listing(group))),true),main)
 }
 function listing(group){
  show(group,stats()+row(jobs.filter(j=>j.group===group).map(j=>btn((j.name===p.job?'★ ':ready(p,j)?'':'🔒 ')+j.name+'<small>'+types[j.type]+'型・約'+annual(p,j)+'万円／年</small>',()=>detail(j,()=>listing(group)),ready(p,j)))),groups)
 }
 function detail(j,back){
  const next=()=>detail(j,back),need=[];
  if(p.age<18)need.push('18歳');
  if(j.edu>p.diploma)need.push(schools[j.edu]+'修了');
  if(p.stats[j.stat]<j.min)need.push(abilities[j.stat]+j.min);
  if(!trained(p,j))need.push(j.cert);
  const hints=['安定した給料','昇進で大きく昇給','大ヒットで収入が約3倍','業績で収入が上下','旅とクイズで成果報酬'];
  const perks=['クイズ','クイズ','訪問都市','お店','クイズ','訪問都市','お店','訪問都市','お店','旅とクイズ','訪問都市'];
  let menu=[];
  if(!need.length&&j.name!==p.job)menu.push(btn(current(p)?'転職する':'就職する',()=>{join(p,j);msg('おめでとう！ '+j.name+'になったよ。',main)},true));
  if(j.edu>p.diploma&&p.age>=18)menu.push(btn('進学する',()=>learn(next)));
  if(j.min>p.stats[j.stat])menu.push(btn('能力をのばす',()=>train(next)));
  if(need.length===1&&!trained(p,j))menu.push(btn(j.cert+'に挑戦（25万）',()=>{if(p.money<25)return msg('あと'+Math.ceil(25-p.money)+'万円必要です',next);p.money-=25;p.certs.push(j.name);log(p,j.name+'の資格を取得');msg('合格！ 仕事をえらべるよ。',next)},true));
  show(j.icon+' '+j.name,stats()+'年収の目安 '+annual(p,j)+'万円・'+hints[j.type]+'<br>'+perks[db.findIndex(d=>d[0]===j.group)]+'で年収アップ（現在＋'+reward(p,j)+'万円）<br><b>'+(need.length?'あと必要なのは '+need.join('・'):p.job===j.name?'今の仕事です':'条件クリア！')+'</b>'+row(menu),back)
 }
 function train(back=main){
  show('能力をのばす',stats()+'ひとつの能力を＋10（45万円）'+row(abilities.map((a,i)=>btn(a+' '+p.stats[i],()=>{if(p.stats[i]>=100)return msg('すでに満点です',()=>train(back));if(p.money<45)return msg('45万円たまったら来てね',()=>train(back));p.money-=45;improve(p,i,10);msg(a+'が'+p.stats[i]+'になった！',()=>train(back))})),true),back)
 }
 function learn(back=main){
  show('進学する',stats()+'働きながら学び、知力と創造力をのばそう。<br>ゲームではすぐに課程を修了できます。'+row([1,2,3].filter(e=>e>p.diploma).map(e=>btn(schools[e]+'<small>'+fee(p,e)+'万円</small>',()=>{if(p.money<fee(p,e))return msg('お金が足りません',()=>learn(back));school(p,e);msg('おめでとう！ '+schools[e]+'を修了しました。',back)})),true),back)
 }
 main();
};
})();

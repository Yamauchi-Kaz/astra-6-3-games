;(()=>{
// パートナーの仕事、個性、家計に入る年間収入（万円）
const friends=[
 ['ひなた','料理人','料理上手・食費を節約',120,'🍲','旅先の市場で、おいしい食べ方を教えてくれた。'],
 ['あおい','教師','学び好き・知力が育つ',140,'📚','図書館で同じ旅の本に手をのばした。'],
 ['そら','電車の運転士','旅好き・旅の思い出が増える',150,'🚃','展望台で、おすすめの路線を教えてくれた。'],
 ['なぎ','エンジニア','発明好き・創造力が育つ',160,'🔧','風車づくりの体験会で、同じ班になった。'],
 ['かえで','飼育員','元気・体力が育つ',125,'🐾','動物園でレッサーパンダの話がはずんだ。'],
 ['ゆう','画家','芸術家・芸術力が育つ',110,'🎨','海の絵をかいているところに出会った。'],
 ['りつ','会社員','節約家・生活費を節約',120,'🌱','朝市で、とっておきの買い物のコツを教わった。'],
 ['はる','パン職人','お話好き・社交力が育つ',130,'🥐','パン屋さんの行列で話がはずんだ。']
];
const names=['いおり','まひろ','つばさ','ふうか','かなた','りん','さくら','みのり','いつき','あき'];
const jobs=['教師','消防士','画家','料理人','発明家','宇宙飛行士'];
const ages=[6,12,15,18,22];
const tips=['小学校に入学！　新しいランドセルで出発。','中学校へ。部活動を体験したよ。','高校へ。文化祭の出し物を考えたよ。','卒業の春！　仕事や進学を選べるよ。','新しい一歩。仕事のメニューで進路を見直そう。'];
const clamp=n=>Math.max(0,Math.min(100,n));
const safe=s=>String(s||'').replace(/[&<>"'\u0000-\u001f]/g,'').trim().slice(0,10);
window.family=(g,p,done,manual=false)=>{
 const dt=g.dt||1, t=g.round??p.age,auto=p.bot&&!manual;
 p.children??=[];p.log??=[];p.kids=p.children.length;p.love=clamp(p.love||0);
 const heart=n=>p.happy=clamp((p.happy||0)+n);
 const stat=(i,n)=>{if(p.stats)p.stats[i]=clamp((p.stats[i]||0)+n)};
 const chance=rate=>Math.random()<1-Math.pow(1-rate,dt);
 const record=s=>p.log.push(Math.floor(p.age)+'歳　'+s);
 const noted=[];const note=s=>{record(s);noted.push(s)};
 let finished=false,opened=false;
 function finish(){if(finished)return;finished=true;if(opened)closePop();done()}
 function show(title,body,buttons){opened=true;pop(title,body,buttons)}
 function say(title,text,next=finish){if(auto)return next();show(title,text,[['つぎへ',next]])}
 const lock=()=>p.famAction=t;
 const setFriend=i=>{p.buddy=i;p.love=Math.min(75,p.love+32);record(friends[i][0]+'さんと出会った')};
 function offer(i,arranged=false){
  const f=friends[i],yes=()=>{setFriend(i);lock();heart(4);say('新しい出会い','今度は一緒に旅の話をしよう！<br>「家族」からデートにさそえるよ。')};
  if(auto)return yes();
  show(arranged?'お見合い':'旅先の出会い',f[4]+' <b>'+f[0]+'さん</b>　'+f[1]+'<p>'+(arranged?'「はじめまして。どんな旅が好きですか？」':f[5])+'</p><small>'+f[2]+'</small>',[['もっと話す',yes],['見送る',()=>{lock();finish()}]])
 }
 function wedding(){
  const partner=friends[p.buddy];
  function celebrate(price,gain,title){
   p.money-=price;p.married=true;p.marriedAt=p.age;p.love=85;p.wants=false;p.weddingOffered=false;lock();heart(gain);
   const gift=price===0?0:Math.min(100,Math.round(price*.25));
   p.money+=gift;record(partner[0]+'さんと結婚！ '+title);
   if(auto){p.wants=p.style===3||Math.random()<.65;return finish()}
   show('💐 おめでとう！',partner[0]+'さんと、ふたりの旅がはじまるよ。<br>しあわせ＋'+gain+(gift?'　ご祝儀＋'+gift+'万円':'')+'<p>子どもの誕生を希望する？<br><small>あとから家族メニューで変えられます。</small></p>',[['希望する',()=>{p.wants=true;finish()}],['今は希望しない',finish]])
  }
  if(auto)return celebrate(0,10,'ふたりで入籍');
  const options=[['ふたりで入籍',0,10],['家族でお祝い',50,15],['結婚式',300,25],['盛大な式',1000,40]].filter(x=>!x[1]||p.money>=x[1]);
  show('結婚のお祝い',partner[0]+'さんにプロポーズ！<br>ふたりの門出をどう祝う？<p>手持ち '+Math.floor(p.money)+'万円</p>',[...options.map(([name,cost,h])=>[name+' '+cost+'万',()=>celebrate(cost,h,name)]),['今は見送る',finish]])
 }
 function birth(){
  const count=p.kids<3&&Math.random()<.12?2:1;
  const choices=names.filter(n=>!p.children.some(k=>k.name===n));
  const picks=Array.from({length:count},()=>choices.splice(Math.floor(Math.random()*choices.length),1)[0]);
  const commit=()=>{
   const added=picks.map((d,i)=>{
    const val=auto?d:safe(document.getElementById('newfam'+i)?.value)||d;
    p.children.push({name:val,born:p.age,skill:Math.floor(Math.random()*6)});return val;
   });
   p.kids=p.children.length;heart(18);p.wants=false;
   record(added.join('・')+'が誕生！');finish()
  };
  if(auto){commit();if(p.style===3&&p.kids<3)p.wants=true;return}
  show(count===2?'👶 ふたごが誕生！':'👶 赤ちゃんが誕生！','おめでとう！　しあわせ＋18<br>名前をつけよう。<p>'+picks.map((d,i)=>'<input id="newfam'+i+'" maxlength="10" aria-label="名前'+(i+1)+'" value="'+d+'">').join(' ')+'</p><small>次の子を希望するときは「家族」で選んでね。</small>',[['この名前にする',commit]])
 }
 function separate(){
  const cost=Math.min(600,Math.floor(Math.max(0,p.money)*.12));p.money-=cost;p.married=false;p.buddy=null;p.love=0;p.wants=false;p.weddingOffered=false;p.nextMeet=p.age+1;heart(-6);lock();record('話し合って別々の人生へ');
  say('新しい出発','財産分与 '+cost+'万円。<br>家族の思い出はアルバムに残るよ。')
 }
 function talk(){
  const makePeace=()=>{p.love=65;heart(4);record('時間をかけて仲直り');lock();finish()};
  if(auto)return Math.random()<.9?makePeace():separate();
  show('これからのこと','すれちがいが続いたふたり。ゆっくり話し合う時間を作った。',[['仲直りする',makePeace],['離婚を考える',()=>show('ふたりの選択','離婚すると手持ちの12％（最大600万円）を分けます。<br>子どもの教育費は引き続き負担します。',[['やっぱり仲直り',makePeace],['離婚する',separate]])]])
 }
 function menu(){
  const buddy=friends[p.buddy],ready=p.famAction!==t,menuActions=[];
  let desc=buddy?buddy[4]+' '+buddy[0]+'さん　'+buddy[1]+' ・ '+(p.married?'結婚'+Math.floor(p.age-p.marriedAt)+'年':'なかよし度 '+p.love)+'<br><small>'+buddy[2]+(p.married?' ／ 年間の家計収入＋'+buddy[3]+'万':'')+'</small>':'旅先の出会いを楽しもう。';
  if(p.age<18)desc='18歳になると、旅先でパートナーとの出会いがあるよ。';
  else if(ready){
   if(!buddy){
    const candidates=friends.map((_,i)=>i).filter(i=>friends[i][0]!==p.name);
    const ids=[0,1,2].map(k=>candidates[(k+Math.floor(t))%candidates.length]);
    menuActions.push(['お見合い',()=>show('会ってみたいのは？','気になる人と話してみよう。',[...ids.map(i=>[friends[i][0]+'・'+friends[i][1],()=>offer(i,true)]),['もどる',menu]])]);
   }else if(!p.married){
    if(p.love>=60)menuActions.push(['プロポーズ',wedding]);
    menuActions.push(['おさんぽデート',()=>{p.love=clamp(p.love+30);heart(4);lock();record(buddy[0]+'さんと散歩');say('🌷 ふたりの時間','夕焼けを見ながら、これからの夢を話したよ。<br>なかよし度 '+p.love+' ／ 60でプロポーズできるよ。')}]);
    menuActions.push(['友だちに戻る',()=>{p.buddy=null;p.love=0;p.weddingOffered=false;lock();finish()}]);
   }else {
    if(p.kids<4)menuActions.push([p.wants?'誕生の希望を取り消す':'子どもを希望',()=>{p.wants=!p.wants;lock();menu()}]);
    menuActions.push(['家族でピクニック',()=>{p.love=clamp(p.love+20);heart(5);lock();record('家族とお弁当を囲んだ');say('家族の休日','みんなでおにぎりを食べたよ。しあわせ＋5')}],['将来を話し合う',talk]);
   }
  }
  const rows=p.children.map(k=>safe(k.name)+'　'+Math.floor(p.age-k.born)+'歳'+(k.independent?'／'+jobs[k.skill]:'')).join(' ・ ');
  show('家族とくらし',desc+'<p>'+(rows||'')+(p.wants?'<br>赤ちゃんの誕生を希望中':'')+'</p><small>しあわせ '+p.happy+'　前回の家族収支 '+(p.familyNet||0)+'万<br>'+(!ready?'この手番の交流はおしまい。':'交流は1手番に1回。')+'</small>',[...menuActions,['もどる',finish]])
 }
 if(manual)return menu();
 if(p.famTick===t)return finish();
 p.famTick=t;
 const prev=p.familyAge??p.age;
 p.familyAge=p.age;
 for(let i=0;i<ages.length;i++)if(prev<ages[i]&&p.age>=ages[i]){stat(i===2?4:0,4);note(tips[i])}
 const friend=friends[p.buddy];
 let familyCost=0,familyIncome=0;
 if(p.married&&friend){
  familyIncome=friend[3];familyCost=(p.buddy===0||p.buddy===6)?65:95;
  if(chance(.45)){
   if(p.buddy===2)heart(3);
   const skill=[-1,0,-1,4,1,2,-1,3][p.buddy];if(skill>=0)stat(skill,2);
  }
 }
 for(const k of p.children){
  const yrs=p.age-k.born,old=prev-k.born;
  if(yrs<20)familyCost+=yrs<6?25:yrs<15?38:65;
  if(old<6&&yrs>=6){heart(6);note(k.name+'が小学校に入学！ 一緒に通学路を歩いた。')}
  if(old<15&&yrs>=15){heart(4);note(k.name+'の夢は'+jobs[k.skill]+'。文化祭で大活躍！')}
  if(yrs>=20&&!k.independent){k.independent=true;heart(10);note(k.name+'が'+jobs[k.skill]+'になって独立！')}
 }
 p.familyNet=Math.round((familyIncome-familyCost)*dt);p.money+=p.familyNet;
 function after(){
  if(chance(.034)){const fee=p.insured?12:120;p.money-=fee;heart(-3);record('入院して元気に退院');return say('🏥 ひと休み','入院してしっかり休んだよ。もう元気！<br>'+(p.insured?'保険で負担が軽くなった。':'')+'医療費 '+fee+'万円')}
  if(p.age>=18&&p.job&&!['未就業','学生','小学生','中学生','高校生','なし'].includes(p.job)&&chance(.021)){
   p.job='未就業';p.xpYears=0;record('失業。もう一度仕事を探す');return say('仕事の転機','仕事がなくなってしまった。<br>学歴と資格はそのまま。「しごと」で次の道を選ぼう。')
  }
  if(p.age<18||p.famAction===t)return finish();
  if(p.married){
   if(p.wants&&p.kids<4&&chance(.52))return birth();
   if(chance(.035))return talk();
   return finish()
  }
  if(!friend){
   if((p.nextMeet||0)<=p.age&&chance(.32))return offer(Math.floor(Math.random()*friends.length));
  }else{
   p.love=clamp(p.love+Math.ceil(dt*14));
   if(p.love>=60&&!p.weddingOffered){
    p.weddingOffered=true;
    if(auto)return wedding();
    return show('ふたりの未来',friend[0]+'さんとすっかり仲良し。<br>プロポーズしてみる？',[['結婚を考える',wedding],['今はこのまま',finish]])
   }
  }
  finish()
 }
 if(noted.length&&!auto)return say('🌸 人生の節目',noted.join('<br>'),after);
 after()
}
})();

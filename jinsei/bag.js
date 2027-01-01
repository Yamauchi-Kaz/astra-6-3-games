// 旅かばん。購入は何度でも、道具の使用は各自1手番につき1回。
;(()=>{
const items={
 '特急券':['🚆','サイコロを2個ふる',65,2],
 'フェリー券':['⛴️','海風にのってサイコロを2個ふる',70,2],
 '車のキー':['🚙','サイコロを2個ふる。しあわせ＋2',85,2],
 '新幹線券':['🚅','サイコロを3個ふる',150,3],
 '航空券':['✈️','サイコロを5個ふる',340,5],
 'ヘリの旅':['🚁','サイコロを6個ふる',470,6],
 '合流チケット':['🤝','相手の場所に行き、交流してからサイコロをふる',220,0,'join'],
 'お守り':['🛡️','妨害を1回防ぐ',65],
 'はねかえし鏡':['🪞','妨害を1回相手に返す',125],
 'おはらい券':['🌿','出目の封印を解除し、妨害を1回防ぐ',105],
 'サイコロ封印':['🔒','相手の次の出目を1にする',130,0,'slow',1],
 '荷物のいたずら':['🎒','相手の道具をランダムに1個もらう',150,0,'steal',2],
 'いたずら請求書':['🧾','相手に最大140万円の臨時出費',90,0,'loss',2],
 '宝くじ':['🎟️','20%で300万円、はずれても10万円',80],
 '臨時ボーナス':['💰','旅の取材で180万円もらう',0],
 'お祝いケーキ':['🍰','しあわせ＋8',85],
 '勉強ノート':['📘','知力＋10',40],
 'ひらめきペン':['✏️','創造＋10',40],
 '星のかけら':['🌟','運＋10',40],
 '旅の写真集':['📸','芸術＋6、社交＋6',50],
 '元気ドリンク':['🧃','体力＋10',40]
};
const entries=Object.keys(items);
const bump=(p,amount)=>{p.happy=Math.min(100,(p.happy||0)+amount)};
const skill=(p,id,amount)=>{if(p.stats)p.stats[id]=Math.min(100,p.stats[id]+amount)};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const limit=n=>Math.min(12,Math.max(5,Number(n)||5));
const init=p=>{p.bag??=[];p.cap=limit(p.cap);p.log??=[]};
const foods={};
function local(i){
 const city=window.PLACES?.[i];
 if(!city)return '';
 const name=city[0]+'の'+city[4];
 foods[name]=[city[8]||'🎁',city[1]+'限定・しあわせ＋6、'+['知力','体力','芸術','社交','創造','運'][i%6]+'＋6',55,0,'food',0,i%6];
 return name;
}
function meta(name){
 if(items[name])return items[name];
 if(!foods[name])for(let i=0;i<(window.PLACES?.length||0);i++)if(local(i)===name)break;
 return foods[name]||['🎁','旅の思い出・しあわせ＋3',0];
}
const allowed=(g,name)=>{
 const [,,,dice,target,min]=meta(name);
 if(target==='join')return g.players.length>1;
 if(min)return g.players.length>1&&Number(g.interference)>=min;
 if(['お守り','はねかえし鏡','おはらい券'].includes(name))return g.players.length>1&&Number(g.interference)>0;
 return true;
};
window.giveItem=(g,p,cityIndex)=>{
 init(p);if(p.bag.length>=p.cap)return '';
 const treat=local(cityIndex);
 const k=treat&&Math.random()<.38?treat:pick(entries.filter(n=>allowed(g,n)));
 p.bag.push(k);return k;
};
const targets=(g,p,kind)=>g.players.filter(q=>q!==p&&(
 kind==='join'?q.pos!==p.pos:kind==='steal'?q.bag?.length>0:kind==='slow'?!q.slow:kind==='loss'?q.money>0:false
));
const requires=kind=>['join','slow','steal','loss'].includes(kind);
function why(g,p,k){
 if(p.usedItemRound===g.round)return 'この番で使えるのは1個までだよ。';
 const [,,,dice,kind]=meta(k);
 if(!allowed(g,k))return 'この設定では使えません。';
 if(dice&&p.slow)return '出目の封印中です。おはらい券が使えます。';
 if(requires(kind)&&!targets(g,p,kind).length)return kind==='join'?'別の場所にいる人がいません。':'今は使える相手がいません。';
 return '';
}
function apply(g,p,index,to){
 const k=p.bag[index];
 if(!k||why(g,p,k))return '';
 const [,,,dice,kind,,stat]=meta(k);
 if(requires(kind)&&!targets(g,p,kind).includes(to))return '';
 p.bag.splice(index,1);p.usedItemRound=g.round;
 let result=meta(k)[1];
 if(dice){
   p.dice=dice;
   if(k==='車のキー')bump(p,2);
 }else if(kind==='join'){
   p.pos=to.pos;p.city=to.city??p.city;p.joined=true;result=to.name+'と合流！';
 }else if(kind==='food'){bump(p,6);skill(p,stat,6)}
 else if(requires(kind)){
   init(to);
   let attacker=p,defender=to,prefix='';
   if(to.mirror>0){to.mirror--;attacker=to;defender=p;prefix=to.name+'の鏡で反射！ '}
   if(defender.shield>0){defender.shield--;result=prefix+defender.name+'がお守りで防いだ！'}
   else if(kind==='slow'){defender.slow=1;result=prefix+defender.name+'の次の出目は1！'}
   else if(kind==='steal'){
    if(!defender.bag.length||attacker.bag.length>=attacker.cap)result=prefix+'道具は動かなかった。';
    else{
      const gift=pick(defender.bag);attacker.bag.push(gift);
      defender.bag.splice(defender.bag.indexOf(gift),1);
      result=prefix+attacker.name+'が'+defender.name+'から'+gift+'をもらった。';
    }
   }else{const cost=Math.min(Math.max(0,defender.money),140);defender.money-=cost;result=prefix+defender.name+'は'+cost+'万円を支払った。'}
   to.log.push(result);
 }else switch(k){
   case 'おはらい券':p.slow=0;p.shield=(+p.shield||0)+1;break;
   case 'お守り':p.shield=(+p.shield||0)+1;break;
   case 'はねかえし鏡':p.mirror=(p.mirror||0)+1;break;
   case '宝くじ':{const amount=Math.random()<.2?300:10;p.money+=amount;result=(amount>10?'大当たり！ ':'参加賞！ ')+amount+'万円をもらった。';break}
   case '臨時ボーナス':p.money+=180;break;
   case 'お祝いケーキ':bump(p,8);break;
   case '勉強ノート':skill(p,0,10);break;
   case 'ひらめきペン':skill(p,4,10);break;
   case '星のかけら':skill(p,5,10);break;
   case '旅の写真集':skill(p,2,6);skill(p,3,6);break;
   case '元気ドリンク':skill(p,1,10);break;
   default:bump(p,3)
 }
 p.log.push(k+'　'+result);return result;
}
const escape=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function computer(g,p){
 if(p.usedItemRound===g.round)return;
 if(p.money>700&&p.bag.length===0&&Math.random()<.45){p.money-=65;p.bag.push('特急券')}
 const playable=p.bag.map((k,i)=>({k,i})).filter(({k})=>!why(g,p,k));
 if(!playable.length)return;
 const {k,i}=playable.find(o=>p.slow&&o.k==='おはらい券')||
 playable.find(o=>o.k==='臨時ボーナス')||
 playable.find(o=>p.style===5&&meta(o.k)[5])||
 playable.find(o=>meta(o.k)[3])||pick(playable);
 apply(g,p,i,pick(targets(g,p,meta(k)[4])));
}
const style=document.createElement('style');
style.textContent=`
.bagUI{color:#154551;text-align:center;font-size:clamp(12px,1.7vw,16px);line-height:1.5}
.bagUI .bggrid{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:6px 2px}
.bagUI button.bgbtn{background:#fffdf5;color:#164959;font:inherit;font-weight:bold;white-space:normal;min-height:42px;height:auto;line-height:1.3;border:1px solid #8dbfb0;border-bottom-width:3px;border-radius:12px;cursor:pointer;padding:5px}
.bagUI .bgbtn:active{transform:translateY(2px)}
.bagUI .bgbtn small{font-size:.85em;display:block;color:#397667}
.bagUI .bgmsg{background:#fff1be;color:#814416;padding:4px;border-radius:9px;font-weight:bold}
`;
document.head.append(style);
window.bagView=(g,p,back=()=>{})=>{
 init(p);
 if(p.bot){computer(g,p);back();return}
 let events=[],done=false,page=0,notice='';
 const leave=()=>{if(done)return;done=true;closePop();back()};
 const btn=(html,fn)=>'<button class="bgbtn" data-bag="'+(events.push(fn)-1)+'">'+html+'</button>';
 const grid=a=>'<div class="bggrid">'+a.join('')+'</div>';
 function view(title,html,actions){
  const header='🎒 '+p.bag.length+' / '+p.cap+'　💰 '+Math.floor(p.money).toLocaleString()+'万円'+(p.shield?'　🛡️×'+p.shield:'')+(p.mirror?'　🪞×'+p.mirror:'');
  pop(title,'<div class="bagUI"><b>'+header+'</b>'+(notice?'<div class="bgmsg">'+escape(notice)+'</div>':'')+html+'</div>',actions);
  notice='';
  const bound=events;events=[];
  for(const el of document.querySelectorAll('.bagUI [data-bag]'))el.onclick=()=>bound[+el.dataset.bag]();
 }
 const msg=(s,next)=>{notice=s;next()};
 function list(){
  const tools=p.bag.map((k,i)=>btn(meta(k)[0]+' '+escape(k),()=>detail(i)));
  const hint=p.usedItemRound===g.round?'この番の道具は使用ずみです。':tools.length?'道具をえらぶと効果がわかるよ。':'お店で道具を買えるよ。';
  view('旅のバッグ','<br>'+hint+grid(tools),[['お店へ',shop],['もどる',leave]]);
 }
 function detail(i){
  const k=p.bag[i],m=meta(k),warning=why(g,p,k);
  const actions=[['もどる',list],['手放す',()=>view('手放しますか？', '<p>'+escape(k)+'</p>',[['残す',list],['手放す',()=>{p.bag.splice(i,1);list()}]])]];
  const use=to=>{
    const res=apply(g,p,i,to);if(!res)return list();
    if(m[4]==='join')return leave();
    view('道具を使った！','<p>'+escape(res)+'</p>',[['つぎへ',leave]]);
  };
  let body='<p>'+m[1]+'</p>';
  if(warning)body+=warning;
  else if(requires(m[4]))body+='相手をえらんでね'+grid(targets(g,p,m[4]).map(q=>btn(escape(q.name),()=>use(q))));
  else actions.unshift(['使う',()=>use()]);
  view(m[0]+' '+escape(k),body,actions);
 }
 function shop(){
  const sold=entries.filter(k=>meta(k)[2]&&allowed(g,k));
  const start=page*6,total=Math.ceil(sold.length/6);
  const buttons=sold.slice(start,start+6).map(k=>btn(meta(k)[0]+' '+k+'<small>'+meta(k)[2]+'万円</small>',()=>buy(k)));
  if(p.cap<12)buttons.push(btn('🎒 バッグ＋1枠<small>'+price()+'万円</small>',expand));
  if(total>1)buttons.push(btn('つぎの棚へ › ',()=>{page=(page+1)%total;shop()}));
  view('旅のお店　'+(page+1)+' / '+total,grid(buttons),[['バッグ',list],['もどる',leave]]);
 }
 function buy(k){
   const [icon,effect,cost]=meta(k);
   view(icon+' '+k,'<p>'+effect+'<br><b>'+cost+'万円</b></p>',[['買う',()=>{
     if(p.bag.length>=p.cap)return msg('バッグがいっぱいです',shop);
     if(p.money<cost)return msg('お金が足りません',shop);
     p.money-=cost;p.bag.push(k);msg(k+'を購入！',list)
   }],['もどる',shop]]);
 }
 const price=()=>100+(p.cap-5)*40;
 function expand(){
   view('バッグを広げる','<p>'+price()+'万円で '+(p.cap+1)+'個まで持てるよ。</p>',[['広げる',()=>{
    if(p.cap>=12)return shop();
    if(p.money<price())return msg('お金が足りません',shop);
    p.money-=price();p.cap++;msg('バッグを広げました',shop)
   }],['もどる',shop]]);
 }
 list();
};
})();

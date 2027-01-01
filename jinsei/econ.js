// 金額はゲーム内の万円単位。景気・税率・保険・借入はゲーム専用の架空ルール。
(()=>{
const labels=['ふつう預金','定期預金','旅の国債','まるごと投信','あおぞら航空','ミライロボ','みどり食品','金（ゴールド）','貸しビル','新発明に出資'];
const base=[100,200,300,120,180,250,140,200,800,100];
const yields=[.01,.025,.032,.018,.02,.01,.03,0,.06,0];
const details=['いつでも引き出せるよ','1年たつまで引き出せないよ','年ごとに利息が入るよ','いろいろな会社に分けて投資','空の旅が人気になると成長','ロボット開発が成功すると成長','人気メニューのヒットに期待','不景気で値上がりすることも','家賃が入るけど、価格も変わるよ','大当たりも、全額失うことも！'];
const events=[
 ['春風景気！ 旅も買い物も人気',1.24,3,7,6,4,-2,5],
 ['燃料高で飛行機の運賃アップ',.9,-1,-16,2,-3,3,-1],
 ['新型ロボットが大ヒット！',1.12,5,1,20,2,-1,3],
 ['みどり食品の決算は大幅な黒字！',1.08,3,0,2,14,0,2],
 ['新商品の発売延期でロボット株が下落',.95,-2,1,-17,0,2,0],
 ['金利アップ、預金に注目',.87,-3,-5,-4,-1,1,-8],
 ['旅の人気が回復、航空会社が黒字に',1.16,4,17,0,1,0,2],
 ['天候不良で野菜が値上がり',.87,-2,0,-2,-11,1,0],
 ['大きな町に新しい駅が誕生',1.11,3,2,3,0,-2,10],
 ['不景気でお店の売上がダウン',.73,-5,-9,-10,-6,8,-6]
];
const sum=a=>a.reduce((s,b)=>s+b,0),cash=n=>Math.round(n).toLocaleString('ja-JP')+'万円';
function prepare(g){return g.market??={prices:[...base],rate:.025,boom:1,t:0,changes:base.map(()=>0)}}
function setup(p){Object.assign(p,{hold:base.map(()=>0),shops:{},lock:0,ban:0,insured:false,home:0,loan:0,fixed:false,lastEcon:'',autoFund:false});p.debt??=0}
window.econInit=(g,p)=>{prepare(g);setup(p)};
window.marketTick=g=>{
 const m=prepare(g),dt=g.dt||1;m.t+=dt;
 const n=Math.floor(Math.random()*events.length),e=events[n];m.boom=e[1];m.rate=n===5?.055:n===9?.015:.025;
 const shift=[0,0,0,...e.slice(2),0];
 for(let i=3;i<=9;i++){
  const old=m.prices[i],jump=Math.sqrt(dt)*(shift[i]+(Math.random()-.5)*(i===9?54:6));
  m.prices[i]=Math.max(10,Math.min(base[i]*8,Math.round(old*(1+jump/100))));
  m.changes[i]=Math.round((m.prices[i]/old-1)*100);
 }
 g.news=e[0];
 const r=Math.random();if(r<.075*dt){for(const p of g.players)if(p.hold?.[9]){if(r<.05*dt)p.hold[9]=0;else p.hold[9]*=3}g.news+=r<.05*dt?'／新発明は失敗…':'／新発明が大成功！'}
};
const shopValue=p=>sum(Object.values(p.shops).map(s=>s.cost));
const fundValue=(g,p)=>sum(p.hold.map((q,i)=>q*g.market.prices[i]));
window.assets=(g,p)=>Math.round(p.money+shopValue(p)+p.home+fundValue(g,p)-p.debt-p.loan);
function payBack(p,amount){let a=Math.min(amount,p.debt);p.debt-=a;p.money-=a;let b=Math.min(amount-a,p.loan);p.loan-=b;p.money-=b;}
function manage(g,p){
 if(p.money>400&&(p.debt||p.loan)) payBack(p,p.money-400);
 if(p.money<100){for(const i of [0,2,3,4,5,6,7,8,9,1])if(p.money<100&&p.hold[i]&&(i!==1||!p.lock)){
 const q=Math.min(p.hold[i],Math.ceil((100-p.money)/g.market.prices[i]));p.hold[i]-=q;p.money+=q*g.market.prices[i]}}
 if(p.money>900&&!p.debt){
 const i=p.style===1?2:p.style===6?(Math.random()<.25?9:5):p.style===2?8:3;
 const price=g.market.prices[i],qty=Math.floor((p.money-500)*.25/price);
 p.money-=qty*price;p.hold[i]+=qty;
 }
}
function reset(p){setup(p);p.ban=3;p.money=100;p.debt=0;p.lastEcon='再出発支援金100万円。3年間は借入をお休み。'}
window.earn=(g,p)=>{
 const m=prepare(g),dt=g.dt||1;p.ban=Math.max(0,p.ban-dt);p.lock=Math.max(0,p.lock-dt);
 const business=sum(Object.values(p.shops).map(s=>s.income))*m.boom*(/料理人|経営者|パン職人|寿司職人|パティシエ/.test(p.job)?1.25:1);
 const invest=sum(p.hold.map((q,i)=>q*base[i]*(yields[i]+(i<2?(m.rate-.025)*.4:0))));
 p.debt+=Math.round(p.debt*(m.rate+.03)*dt);
 const interest=p.loan*(p.fixed?.032:m.rate),payment=Math.min(p.loan,Math.round(p.home*.04*dt));
 p.loan-=payment;
 const income=Math.round((business+invest)*dt),cost=Math.round((p.home*.009+interest+(p.insured?8:0))*dt)+payment, tax=Math.round(income*.1);
 p.money+=income-tax-cost;
 p.lastEcon='収入 '+cash(income)+' ／ 税 '+cash(tax)+' ／ 住宅・保険 '+cash(cost);
 if(p.home&&Math.random()<.5*dt)p.happy=Math.min(100,p.happy+1);
 if(p.bot||p.autoFund)manage(g,p);
 if(p.money<0){p.debt-=p.money;p.money=0}
 if(p.bot&&assets(g,p)<-500)reset(p);
 return income-tax-cost;
};
const price=i=>200+(i*73%9)*50;
const shopName=i=>window.PLACES[i][0]+'・'+window.PLACES[i][4]+'のお店';
const owner=(g,i)=>g.players.find(p=>p.shops[i]);
function investShop(p,i,product=false){
 const s=p.shops[i],amount=product?Math.round(price(i)*.5):price(i)*(s?.level||1);
 if(p.money<amount||s?.level>=5&&!product||s?.product&&product)return;
 p.money-=amount;
 if(!s)p.shops[i]={level:1,income:Math.round(amount*.11),cost:amount,product:false};
 else {s.cost+=amount;if(product)s.product=true;else s.level++;s.income=Math.round(s.cost*(.1+.01*s.level)*(s.product?1.2:1))}
}
window.property=(g,p,i,done)=>{
 const who=owner(g,i),s=p.shops[i],buy=price(i)*(s?.level||1),prod=price(i)*.5;
 if(who&&who!==p)return done();
 if(p.bot){if(p.money-buy>(p.style===2?80:300))investShop(p,i,!!s&&!s.product);return done()}
 const end=()=>{closePop();done()};
 const act=[];
 if((!s||s.level<5)&&p.money>=buy)act.push([(s?'設備を強化 ':'買う ')+cash(buy),()=>{investShop(p,i);end()}]);
 if(s&&!s.product&&p.money>=prod)act.push(['新商品 '+cash(prod),()=>{investShop(p,i,true);end()}]);
 const msg=s?'Lv.'+s.level+'　年間の利益 '+cash(s.income)+(s.product?'　新商品あり':'<br>新商品で売上を20％アップ！'):'価格 '+cash(buy)+'　年間の利益 '+cash(Math.round(buy*.11))+'<br>買ったお店は銀行で育てられるよ。';
 pop(shopName(i),msg+'<br>手持ち '+cash(p.money),[...act,['つぎへ',end]])
};
window.bank=(g,p,back)=>{
 const m=prepare(g),exit=()=>{closePop();back()},wrap=fn=>()=>{fn();main()},balance=()=>'手持ち '+cash(p.money)+'　総資産 '+cash(assets(g,p));
 function main(){
 pop('お金とお店',balance()+'<br>運用 '+cash(fundValue(g,p))+' ／ お店 '+cash(shopValue(p))+'<br>借金 '+cash(p.debt+p.loan)+'　'+(p.home?'持ち家':'')+'<br><small>'+(p.lastEcon||'景気で株価やお店の売上が変わるよ。')+'</small>',[
 ['預金・投資',()=>markets(0)],['お店を育てる',()=>stores(0)],['家・保険',housing],['借入・返済',loans],['おまかせ '+(p.autoFund?'ON':'OFF'),wrap(()=>p.autoFund=!p.autoFund)],['もどる',exit]])
 }
 function markets(page){
 const a=[];for(let i=page*5;i<page*5+5;i++)a.push([labels[i]+' ×'+p.hold[i],()=>trade(i)]);
 pop('預金・投資 '+(page+1)+'/2',balance()+'<br>'+(g.news||'1口ずつ選んでみよう。'),[...a,[page?'前へ':'次へ',()=>markets(1-page)],['もどる',main]])
 }
 function trade(i){
 const price=m.prices[i],chg=m.changes[i],a=[];
 for(const qty of [1,5])if(p.money>=price*qty)a.push([(i<2?'預ける':'買う')+' ×'+qty,()=>{p.money-=price*qty;p.hold[i]+=qty;if(i===1)p.lock=1;trade(i)}]);
 if(p.hold[i]&&!(i===1&&p.lock))for(const qty of new Set([1,p.hold[i]]))a.push([(i<2?'引き出す':'売る')+' ×'+qty,()=>{p.money+=price*qty;p.hold[i]-=qty;trade(i)}]);
 pop(labels[i],details[i]+'<br>1口 '+cash(price)+(i>=3?'（'+(chg>0?'+':'')+chg+'%）':'')+'　保有 '+p.hold[i]+'口<br>手持ち '+cash(p.money)+(i===1&&p.lock?'<br>定期の満期まで '+p.lock+'年':''),[...a,['もどる',()=>markets(i<5?0:1)]])
 }
 function stores(page){
 const ids=Object.keys(p.shops),a=ids.slice(page*4,page*4+4).map(i=>[shopName(i)+' Lv.'+p.shops[i].level,()=>store(i,page)]);
 if(page>0)a.push(['前へ',()=>stores(page-1)]);if(ids.length>(page+1)*4)a.push(['次へ',()=>stores(page+1)]);
 pop('お店の経営',ids.length?balance():'町に着いたら名物のお店を買ってみよう。',[...a,['もどる',main]])
 }
 function store(i,page){
 const a=[],s=p.shops[i],cost=price(i)*s.level,prod=price(i)/2;
 if(s.level<5&&p.money>=cost)a.push(['店舗拡大 '+cash(cost),()=>{investShop(p,i);store(i,page)}]);
 if(!s.product&&p.money>=prod)a.push(['新商品 '+cash(prod),()=>{investShop(p,i,true);store(i,page)}]);
 pop(shopName(i),'Lv.'+s.level+' ／ 年間利益 '+cash(s.income)+(s.product?'　新商品あり':'<br>新商品で売上20％アップ')+'<br>'+balance(),[...a,['売る '+cash(s.cost),wrap(()=>{p.money+=s.cost;delete p.shops[i]})],['もどる',()=>stores(page)]])
 }
 function housing(){
 const a=[];
 if(!p.home&&!(p.age<18)){
 const buy=(loan,fixed)=>wrap(()=>{p.home=1500;p.money-=1500-loan;p.loan=loan;p.fixed=fixed});
 if(p.money>=1500)a.push(['一括 1,500万円',buy(0,true)]);
 if(p.money>=300&&!p.ban)a.push(['固定 3.2％',buy(1200,true)],['変動 '+(m.rate*100).toFixed(1)+'％',buy(1200,false)])
 }else if(p.home)a.push(['家を売る '+cash(p.home-p.loan),wrap(()=>{p.money+=p.home-p.loan;p.home=p.loan=0})])
 pop('マイホームと保険',balance()+'<br>'+(p.home?'自宅 '+cash(p.home)+'　ローン残高 '+cash(p.loan):p.age<18?'住宅購入は18歳から':'住まいで幸福度UP。ローンは頭金300万円、年60万円＋利息を返済。')+'<br>医療保険は年8万円。入院費を軽減。',[...a,[p.insured?'保険をやめる':'保険に入る',wrap(()=>p.insured=!p.insured)],['もどる',main]])
 }
 function loans(){
 const a=[];
 if(!p.ban&&!(p.age<18)&&p.debt<=1500)a.push(['500万円借りる',wrap(()=>{p.money+=500;p.debt+=500})]);
 if(p.money>0&&p.debt+p.loan>0)a.push(['100万円まで返す',wrap(()=>payBack(p,Math.min(p.money,100)))],['できるだけ返す',wrap(()=>payBack(p,p.money))]);
 if(assets(g,p)<0&&p.debt>0)a.push(['自己破産',()=>pop('再出発する？','家・お店・運用資産と借金を清算し、支援金100万円から再出発。3年間は借入できません。',[['再出発する',wrap(()=>reset(p))],['やめる',loans]])]);
 pop('借入・返済',balance()+'<br>借金 '+cash(p.debt)+' ／ 年利 '+((m.rate+.03)*100).toFixed(1)+'％<br>住宅ローン '+cash(p.loan)+(p.ban?'<br>借入の再開まで '+p.ban+'年':'')+'<br>借金から先に返済します。',[...a,['もどる',main]])
 }
 main()
}
})();

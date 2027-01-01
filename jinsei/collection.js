;(()=>{
 const P=window.PLACES, key='ja.stamps.v1', Prefs=[...new Set(P.map(x=>x[1]))], label=p=>p[1];
 const book={town:{},jobs:[],bag:[],titles:[]};
 let local=true;
 try{const data=JSON.parse(localStorage.getItem(key));if(data?.town && ['jobs','bag','titles'].every(k=>Array.isArray(data[k])))Object.assign(book,data)}catch{local=false}
 const escape=x=>String(x).replace(/[&<>"']/g,t=>'&#'+t.charCodeAt(0)+';');
 const num=i=>+book.town[i]||0;
 window.collect=(p,i,visit=true)=>{
   if(!p||p.bot||!P[i])return;
   if(visit)book.town[i]=num(i)+1;
   for(const [k,names] of [['jobs',[p.job,...(p.jobHistory||[])]],['bag',p.bag||[]],['titles',Object.keys(p.awards||{})]]){
     for(const name of names)if(typeof name==='string'&&name&&!['学生','無職','未就業','なし'].includes(name)&&!book[k].includes(name))book[k].push(name);
   }
   try{localStorage.setItem(key,JSON.stringify(book));local=true}catch{local=false}
 };
 // 都道府県番号と、日本国内にある世界遺産の呼び名（ゲーム用の短い表示）。
 // 文化庁 2026年8月 https://www.bunka.go.jp/seisaku/bunkazai/shokai/sekai_isan/ichiran/index.html
 const heritage=[
 ['法隆寺の建物','29'],['姫路城','28'],['屋久島','46'],['白神山地','2 5'],['古都京都','26 25'],['白川郷と五箇山','21 16'],['原爆ドーム','34'],['厳島神社','34'],['古都奈良','29'],['日光の社寺','9'],['琉球のグスク','47'],['紀伊山地の霊場と参詣道','24 29 30'],['知床','1'],['石見銀山','32'],['小笠原諸島','13'],['平泉','3'],['富士山','19 22'],['富岡製糸場と絹産業','10'],['明治の産業革命遺産','40 41 42 43 46 35 3 22'],['ル・コルビュジエの建築','13'],['宗像・沖ノ島と関連遺産','40'],['長崎と天草の潜伏キリシタン遺産','42 43'],['百舌鳥・古市古墳群','27'],['奄美・徳之島・沖縄島北部・西表島','46 47'],['北海道・北東北の縄文遺跡','1 2 3 5'],['佐渡島の金山','15'],['飛鳥・藤原の宮都','29']
 ];
 const extras=[
 [ [3,'南部鉄器','鉄のやかんなどをつくるよ。'],[7,'会津塗','器などに、うるしを重ねてぬるよ。'],[17,'金沢箔','金をとてもうすくのばすよ。'],[18,'越前和紙','植物のせんいから紙をつくるよ。'],[21,'美濃焼','おさらや茶わんもあるよ。'],[24,'伊賀くみひも','色とりどりの糸を組むよ。'],[26,'西陣織','色糸でこまかい模様をおるよ。'],[31,'因州和紙','書道にもつかう紙だよ。'],[36,'阿波正藍しじら織','表面にでこぼこのある布だよ。'],[41,'有田焼','白い磁器に絵をつけるよ。'],[47,'琉球びんがた','南国の花や鳥を色あざやかにそめるよ。'] ],
 [ [1,'さっぽろ雪まつり','雪の大きなぞうを作るよ。'],[2,'青森ねぶた祭','大きな灯りが町をねり歩くよ。'],[4,'仙台七夕まつり','竹かざりで通りが色づくよ。'],[5,'秋田竿燈まつり','たくさんのちょうちんをささえるよ。'],[6,'山形花笠まつり','花をつけたかさでおどるよ。'],[11,'秩父夜祭','夜の町に山車が出るよ。'],[13,'三社祭','浅草をみこしが進むよ。'],[15,'長岡まつり','信濃川で大きな花火が上がるよ。'],[26,'祇園祭','山鉾が京都の町を進むよ。'],[27,'天神祭','川をたくさんの船が進むよ。'],[36,'阿波おどり','連とよばれる組でおどるよ。'],[40,'博多祇園山笠','山笠をかついで走るよ。'],[42,'長崎くんち','龍がおどる出し物もあるよ。'] ],
 [ [7,'野口英世','福島県で生まれた細菌学者。'],[8,'徳川光圀','水戸の藩主。水戸黄門としても知られるよ。'],[11,'渋沢栄一','多くの会社づくりを助けたよ。'],[12,'伊能忠敬','佐原で暮らし、日本各地を歩いて測ったよ。'],[14,'源頼朝','鎌倉に武士の政権をひらいたよ。'],[19,'武田信玄','甲斐を治めた戦国大名。'],[20,'小林一茶','信濃で生まれた俳人。'],[23,'徳川家康','岡崎で生まれ、江戸幕府をひらいたよ。'],[24,'松尾芭蕉','伊賀生まれの俳人。旅をしながら句を詠んだよ。'],[13,'津田梅子','東京で学校を開き、女子教育に力をそそいだよ。'],[35,'吉田松陰','萩の松下村塾で若者を教えたよ。'],[37,'空海','讃岐で生まれたお坊さん。'],[38,'正岡子規','松山生まれの俳人。'],[39,'坂本龍馬','土佐で生まれ、幕末に活躍したよ。'],[43,'北里柴三郎','熊本で生まれた細菌学者。'],[44,'福澤諭吉','中津で育った教育者。'],[46,'西郷隆盛','薩摩生まれの明治維新の立役者。'] ],
 [ [1,'タンチョウ','頭のてっぺんが赤いツルだよ。'],[9,'ニッコウキスゲ','夏に黄色い花を咲かせるよ。'],[10,'ミズバショウ','尾瀬の湿原で見られるよ。'],[15,'トキ','佐渡島で野生復帰をめざしてきた鳥。'],[16,'ホタルイカ','からだの一部が青く光るよ。'],[22,'チャノキ','若い葉がお茶になるよ。'],[25,'ビワマス','琵琶湖の魚だよ。'],[28,'コウノトリ','豊岡で野生復帰を進めているよ。'],[29,'ニホンジカ','奈良公園で見られるよ。'],[30,'ウメ','春のはじめに花が咲き、実は梅干しになるよ。'],[32,'ヤマトシジミ','宍道湖でとれる貝。'],[33,'モモ','春に花が咲いて夏に実がなるよ。'],[34,'マガキ','広島湾で育てられている貝。'],[45,'フェニックス','背の高いヤシのなかまだよ。'],[46,'ヤクスギ','屋久島のとても長生きなスギ。'],[47,'イリオモテヤマネコ','西表島だけで暮らす野生のネコ。'] ]
 ];
 const sections='🗾都道府県 🏘️都市 🍡グルメ 🌏世界遺産 ⛩️観光・名所 🏺伝統工芸 🏮お祭り 👤歴史人物 🐾動植物 💼職業 🎒アイテム 🏅称号'.split(' ');
 const css=document.createElement('style');
 css.textContent=`
 .passport{font-size:clamp(12px,1.8vw,17px);line-height:1.45}
 .passport .books,.passport .stamps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;padding:.5em .2em}
 .passport .stamps{grid-template-columns:repeat(5,minmax(0,1fr))}
 .passport button{font-size:inherit;line-height:1.35;padding:.52em .15em;min-height:3em}
 .passport .stamps button{color:#bb3925;border:2px solid #f57854;background:#fffff8;box-shadow:inset 0 0 0 2px #ffe9cc;border-radius:50%;aspect-ratio:1.25;min-height:48px}
 .passport .stamps button.gray{border:2px dashed #abc2c9;color:#62788a;background:#f5f7f5;box-shadow:none}
 .passport .bar{height:8px;border-radius:5px;background:#dbe5dd;margin:.5em auto;overflow:hidden}
 .passport .bar span{display:block;height:100%;background:#04a596}
 .passport small{display:block;color:#507080;font-size:.86em}
 .passport .reading{display:grid;grid-template-columns:1fr 1fr;gap:.5em}
 .passport .reading>div{text-align:left;padding:.55em;background:#fff;border-radius:12px}
 .passport .reading .gray{background:#e9eeeb;color:#4e6975}
 .passport .badge{display:inline-block;padding:3px 7px;border-radius:12px;margin:2px;background:#ffe18b;color:#69410d}
 `;
 document.head.append(css);
 const progress=(n,max)=>'<div class="bar"><span style="width:'+100*n/max+'%"></span></div>';
 const score=([a,b])=>Number(a)+' / '+Number(b)+' 正解（'+Math.round(100*a/b)+'%）';
 window.libraryView=(back=()=>closePop())=>{
   const visits=new Map(Prefs.map(p=>[p,P.reduce((s,t,i)=>s+(t[1]===p?num(i):0),0)]));
   const seen=p=>visits.get(p)>0;
   const count=Prefs.filter(seen).length;
   const list=Prefs.map(p=>P.find(t=>t[1]===p));
   const data=[
    list.map(t=>[t[1],seen(t[1]),t[8]+' '+t[4]+' ／ '+t[6]]),
    P.map((t,i)=>[t[0],num(i)>0,t[1]+'・'+num(i)+'回']),
    list.map(t=>[t[8]+' '+t[4],seen(t[1]),t[1]+'・'+t[5]]),
    heritage.map(([name,s],i)=>{let ps=s.split(' ').map(v=>Prefs[v-1]);return [name,ps.some(seen),([2,3,12,14,23].includes(i)?'自然':'文化')+' ／ '+ps.join('・')]}),
    list.map(t=>[t[6],seen(t[1]),t[1]+'・'+t[7]]),
    ...extras.map(rows=>rows.map(([n,name,h])=>[name,seen(Prefs[n-1]),Prefs[n-1]+'・'+h])),
    ...['jobs','bag','titles'].map(k=>book[k].map(v=>[escape(v),true,'']))
   ];
   let handlers=[];
   function btn(title,f,cls=''){return '<button class="'+cls+'" data-library="'+(handlers.push(f)-1)+'">'+title+'</button>'}
   function show(title,body,actions){
     pop(title,'<div class="passport">'+body+'</div>',actions);
     const ops=handlers;handlers=[];
     for(const b of document.querySelectorAll('.passport [data-library]'))b.onclick=()=>ops[+b.dataset.library]();
   }
   const home=()=>{
     const text=btn('📮 スタンプ '+count+' / 47',stamps,'gold')+' '+btn('✏️ クイズと復習',study,'teal');
     show('旅のずかん',text+progress(count,47)+'<div class="books">'+sections.map((s,i)=>btn(s+'<small>'+data[i].filter(v=>v[1]).length+(i<9?' / '+data[i].length:' 件')+'</small>',()=>page(i))).join('')+'</div><small>'+(local?'この端末でみんなが集めた記録です。':'この環境では記録を保存できません。')+'</small>',[['もどる',back]]);
   };
   const stamps=()=>{
     const badges=[5,10,20,30,40,47].map((v,i)=>count>=v?'<span class="badge">'+['👣 はじめの旅','🚃 鉄道っ子','🧭 探検家','🚀 大冒険家','👑 旅の王様','🏆 日本制覇'][i]+'</span>':'').join('');
     show('全国スタンプ　'+count+' / 47',progress(count,47)+(badges||'5つのスタンプで記念バッジ！')+'<div class="stamps">'+list.map(t=>btn((seen(t[1])?'✓':'')+t[1],()=>region(t),seen(t[1])?'':'gray')).join('')+'</div>',[['ずかんへ',home]]);
   };
   function region(t){
     const stats=window.travelReview().stats['@'+t[1]];
     const towns=P.map((v,i)=>v[1]===t[1]?(num(i)?'✓ ':'')+v[0]:null).filter(Boolean).join('　');
     show('📮 '+t[1],'<p>訪問 '+visits.get(t[1])+'回　'+(stats?score(stats):'')+'</p><b>'+t[8]+' '+t[4]+' ／ '+t[6]+'</b><p>'+t[7]+'</p><small>'+towns+'</small>',[['スタンプへ',stamps],['クイズに挑戦',()=>practice(P.indexOf(t),()=>region(t))]]);
   }
   function page(i,n=0){
     const rows=data[i].slice().sort((a,b)=>Number(b[1])-Number(a[1]));
     const acts=[['ずかんへ',home]];
     if(n)acts.push(['◀ 前',()=>page(i,n-1)]);
     if((n+1)*12<rows.length)acts.push(['次 ▶',()=>page(i,n+1)]);
     const source=i===3?'<small>文化庁「日本の世界遺産一覧」より。国内の関連地域に着くと登録。名称は一部省略。</small>':'';
     show(sections[i]+(rows.length>12?'　'+(n+1)+' / '+Math.ceil(rows.length/12):''),source+(rows.length?'<div class="reading">'+rows.slice(n*12,n*12+12).map(([name,ok,descr])=>'<div class="'+(ok?'':'gray')+'">'+(ok?'✓ '+name:'🔒 '+(i===1?name:descr.split('・')[0].split(' ／ ').pop()))+'<small>'+(ok?descr:'旅をして集めよう')+'</small></div>').join('')+'</div>':'旅をして記録を集めよう！'),acts);
   }
   function practice(i,prev){
     const loop=d=>window.askQuiz(i,d,()=>show('練習クイズ','つぎは どうする？',[['もう1問',()=>practice(Math.floor(Math.random()*P.length),study)],['もどる',prev]]),'new');
     show('むずかしさを えらぼう','<div class="books">'+['やさしい','ふつう','むずかしい','博士','達人'].map((v,j)=>btn('★'+(j+1)+' '+v,()=>loop(j+1))).join('')+'</div><small>練習ではゲームのお金や順位は変わりません。</small>',[['もどる',prev]]);
   }
   function study(){
     const {review,stats}=window.travelReview();
     const entries=Object.entries(stats).filter(([k])=>!k.startsWith('@'));
     const challenge=review.length?' '+btn('おさらい '+review.length+'問',()=>window.askQuiz(review[0][1],review[0][0],study,true),'gold'):'';
     const regions=Object.entries(stats).filter(([k,[a,b]])=>k.startsWith('@')&&a<b).sort(([,a],[,b])=>a[0]/a[1]-b[0]/b[1]);
     show('クイズと復習',btn('クイズだけ遊ぶ',()=>practice(Math.floor(Math.random()*P.length),study),'teal')+challenge+'<p>最初の答えの正解率</p><div class="reading">'+entries.map(([k,v])=>'<div>'+escape(k)+progress(v[0],v[1])+'<small>'+score(v)+'</small></div>').join('')+'</div>'+(regions.length?'<p>もう一度 行ってみよう</p>'+regions.slice(0,5).map(([k,v])=>btn(k.slice(1)+'<small>'+score(v)+'</small>',()=>practice(P.findIndex(t=>t[1]===k.slice(1)),study))).join(' '):'')+(!entries.length?'クイズに答えると記録がつくよ。':''),[['ずかんへ',home]]);
   }
   home();
 };
})();

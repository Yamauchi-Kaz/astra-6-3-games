(() => {
 const css = document.createElement('style');
 css.textContent = `
 .travelQ{font-size:clamp(13px,2vw,18px);color:#144957;line-height:1.45;text-align:center}
 .travelQ p{margin:.3em 0}.travelQ b{font-weight:900}
 .travelQ .qmeta{font-size:.78em;letter-spacing:.05em;color:#217069}
 .travelQ .qanswer{display:flex;gap:7px;justify-content:center;margin:7px 0}
 .travelQ button.qa{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:43px;min-width:42px;max-width:210px;flex:1;padding:6px;border:2px solid #94cbb7;background:#fffef2;color:#174957;border-radius:15px;box-shadow:0 3px 0 #6cae98;font:inherit;font-weight:800;white-space:normal;cursor:pointer}
 .travelQ button.qa:hover{background:#e4fff7}.travelQ button.qa:active{transform:translateY(2px)}
 .travelQ .icon{display:block;font-size:clamp(24px,8vh,46px);line-height:1.25}
 .travelQ button.qa.light{background:#fff092;border-color:#ff9d16;box-shadow:0 0 0 3px #ffbf44}
 .travelQ .hint{background:#fff0b8;color:#704a16;border-radius:9px;padding:3px}
 .travelQ .qmap{width:min(100%,430px);height:clamp(122px,32vh,210px);position:relative;background:#d8f2f7;border-radius:12px;margin:4px auto}
 .travelQ .qmap button.qa{position:absolute;transform:translate(-50%,-50%);width:43px;min-height:39px;border-radius:50%}
 .travelQ .qmap i{position:absolute;width:4px;height:4px;background:#5ba381;border-radius:50%}
 .travelQ .qmap em{position:absolute;left:7px;top:5px;font-size:.84em}
 .travelQ .shadowIcon{filter:brightness(0);font-size:2.1em}
 `;
 document.head.append(css);
 const names='北海道 青森県 岩手県 宮城県 秋田県 山形県 福島県 茨城県 栃木県 群馬県 埼玉県 千葉県 東京都 神奈川県 新潟県 富山県 石川県 福井県 山梨県 長野県 岐阜県 静岡県 愛知県 三重県 滋賀県 京都府 大阪府 兵庫県 奈良県 和歌山県 鳥取県 島根県 岡山県 広島県 山口県 徳島県 香川県 愛媛県 高知県 福岡県 佐賀県 長崎県 熊本県 大分県 宮崎県 鹿児島県 沖縄県'.split(' ');
 const phon='ほっかいどう あおもりけん いわてけん みやぎけん あきたけん やまがたけん ふくしまけん いばらきけん とちぎけん ぐんまけん さいたまけん ちばけん とうきょうと かながわけん にいがたけん とやまけん いしかわけん ふくいけん やまなしけん ながのけん ぎふけん しずおかけん あいちけん みえけん しがけん きょうとふ おおさかふ ひょうごけん ならけん わかやまけん とっとりけん しまねけん おかやまけん ひろしまけん やまぐちけん とくしまけん かがわけん えひめけん こうちけん ふくおかけん さがけん ながさきけん くまもとけん おおいたけん みやざきけん かごしまけん おきなわけん'.split(' ');
 const kana=p=>phon[names.indexOf(p[1])]||p[1];
 const pref=p=>'<ruby>'+p[1]+'<rt>'+kana(p)+'</rt></ruby>';
 const cards=[
 ['歴史','むかしの くらしを 知るために、地面を ほって 見つけるものは？','土器','流れ星','にじ','土で作った器は、昔の料理や暮らしを知る手がかりです。'],
 ['世界遺産','日本の世界自然遺産はどれ？','屋久島','姫路城','厳島神社','森や山の自然が豊かな島です。お城と神社は文化遺産です。'],
 ['伝統文化','お茶を点てて、お客さまをもてなすのは？','茶道','書道','柔道','お茶の「茶」という字を探そう。'],
 ['自然','海の水が太陽であたたまり、空へ上がるときの姿は？','水蒸気','雪','氷','水はあたたまると、目に見えない気体になります。'],
 ['交通','列車が走るために、地面にしくものは？','レール','いかり','プロペラ','鉄の車輪が乗る、細長い道です。'],
 ['産業','牛を育てて牛乳を生産する仕事は？','酪農','林業','漁業','牧場で乳牛を育てます。林業は木、漁業は魚などを扱います。'],
 ['経済','お店の売上が120万円、費用が80万円。利益は？','40万円','80万円','200万円','利益は売上から費用を引いた金額です。'],
 ['科学','方位磁針のNが指すのは、およそどちら？','北','南','東','Nは英語のNorthの頭文字です。'],
 ['職業','動物の病気を診る専門家は？','獣医師','美容師','調理師','「獣」は動物という意味です。'],
 ['歴史','昔の都・平安京の中心があった現在の都市は？','京都市','札幌市','仙台市','今の名前にも「都」という字が残ります。'],
 ['伝統文化','和紙の原料になる植物は？','こうぞ','ひまわりの種','ジャガイモ','木の皮の丈夫な繊維を使います。'],
 ['経済','元手200万円に年3％の利息。税を考えず1年後の元利合計は？','206万円','203万円','260万円','200万円の3％は6万円。元手に足しましょう。'],
 ['世界遺産','白神山地がまたがる2県は？','青森・秋田','岩手・宮城','山形・福島','東北の北西、日本海側に広がるブナの森です。'],
 ['科学','海抜が高い山の上で、平地と比べた水の沸点は？','下がる','上がる','同じ','空気の圧力が下がり、水が沸騰しやすくなります。']
 ];
 const point=p=>[11+78*(p[3]-123)/23,82-64*(p[2]-24)/22];
 let review=[],stats={};
 try{const v=JSON.parse(localStorage.getItem('travelQstats'));if(v&&typeof v==='object')stats=v}catch{}
 window.travelReview=()=>({review,stats});

 try{const v=JSON.parse(localStorage.getItem('travelQ2'));if(Array.isArray(v))review=v.filter(e=>Array.isArray(e)&&e.length===5&&e.every(Number.isFinite))}catch{}
 function save(){try{localStorage.setItem('travelQstats',JSON.stringify(stats));localStorage.setItem('travelQ2',JSON.stringify(review.slice(-25)))}catch{}}
 window.askQuiz=(index,level,done,forceReview=false)=>{
   const P=window.PLACES;
   const d=Math.min(5,Math.max(1,Math.trunc(level)||1)), easy=d===1;
   const retry=review.find(e=>e[0]===d&&P[e[1]]&&cards[e[3]]);
   const old=retry&&(forceReview===true||(forceReview!=='new'&&Math.random()<.28));
   const seed=old?retry[4]:Math.floor(Math.random()*4294967296);
   let x=seed;const random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
 const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

   if(old) index=retry[1];
   const p=P[index]||P[0];
   const others=shuffle(P.filter(o=>o[1]!==p[1]));
   const places=[p];
   for(const o of others)if(places.every(v=>v[1]!==o[1]&&v[4]!==o[4]&&v[5]!==o[5]&&v[8]!==o[8])){places.push(o);if(places.length===3)break}
   let choices=places.map(v=>v[5]),icons=places.map(v=>v[8]),correct=0;
   const food=kana(p)+'の めいぶつは「'+p[5]+'」だよ。';
   let prompt='さっき みた めいぶつは どれかな？',ex=food,tip='さいしょの もじは「'+p[5][0]+'」',tag='たべもの',type='えらぼう',map=null;
   let mode=easy?0:shuffle(d===2?[0,1,2,3,4,8]:d===3?[1,2,3,4,5,6,7,8]:[3,4,5,6,7,8,8])[0];
   const ci=shuffle(cards.map((_,i)=>i).slice(d===5?9:0,d<4?9:cards.length))[0];
   if(mode!==0&&mode!==1)icons=null;
   if(mode===0&&!easy){prompt=p[1]+'の めいぶつとして 紹介するのは？';tag='食文化';type='絵で選ぶ'}
   if(mode===1){prompt='この かげの もとに なった えは？ <span class="shadowIcon">'+p[8]+'</span>';type='シルエット';tip='絵の形を見くらべてみよう。';tag='食文化'}
   if(mode===2){type='○×';tag='地理';correct=random()<.5?0:1;prompt=p[0]+'は '+places[correct][1]+'に ある。';choices=['○ そうだよ','× ちがうよ'];tip='地名のよみは「'+kana(p)+'」';ex=p[0]+'があるのは '+pref(p)+'です。'}
   if(mode===3){type='穴うめ';tag='地理';prompt=p[0]+'がある「'+kana(p).replace(/^../,'□□')+'」。□に入るのは？';choices=[...new Set([kana(p).slice(0,2),...others.map(v=>kana(v).slice(0,2))])].slice(0,3);tip='漢字では '+p[1]+' と書きます。';ex=p[0]+'は '+pref(p)+'にあります。'}
   if(mode===4){type='組み合わせ';tag='食文化';prompt=p[0]+'がある地域と名物の組み合わせは？';choices=places.map((v,i)=>v[1]+' ＋ '+places[(3-i)%places.length][4]);tip=p[1]+'の名物に注目。';ex=food}
   if(mode===5){
     const line=[p];for(const o of others)if(line.every(v=>Math.abs(v[2]-o[2])>2)){line.push(o);if(line.length===3)break}
     line.sort((a,b)=>b[2]-a[2]);const n=line.map(v=>v[0]);type='並び替え';tag='地理';prompt='北から南へ並んでいるのは？';choices=[n,n.slice().reverse(),[n[1],n[0],n[2]]].map(a=>a.join(' → '));tip='いちばん北は '+n[0];ex=line.map(v=>v[0]+'（北緯'+Number(v[2]).toFixed(1)+'度）').join(' → ');
   }
   if(mode===6){
     map=[p];for(const o of others)if(map.every(v=>Math.hypot((point(v)[0]-point(o)[0])*2.3,point(v)[1]-point(o)[1])>37)){map.push(o);if(map.length===3)break}
     if(map.length<2){map=null;mode=7}else{tag='地理';type='地図タップ';prompt=p[0]+'（'+p[1]+'）はどの点？';choices=map.map(v=>v[0]);tip='北から'+(1+map.filter(v=>v[2]>p[2]).length)+'番目。';ex=p[0]+'は '+pref(p)+'にあります。'}
   }
   if(mode===7){type='選択';tag='地理';prompt=p[1]+'で紹介する名所・行事は？';choices=places.map(v=>v[6]);if(new Set(choices).size<3){prompt=p[0]+'があるのは？';choices=places.map(v=>v[1])}tip='「'+choices[0][0]+'」から始まります。';ex=p[6]+'　'+p[7]}
   if(mode===8){const [genre,q,a,b,c,h]=cards[ci];type='選択';tag=genre;prompt=q;choices=[a,b,c];tip=ex=h}
   const order=shuffle(choices.map((_,i)=>i));
   let hint=0,miss=false,finished=false,locked=false;
   const say=s=>speak(s.replace(/<rt>.*?<\/rt>|<[^>]+>/g,''));
   const label=easy?'ごとうち クイズ':(old?'復習クイズ':'旅のクイズ');
   const show=(text,buttons)=>pop(label,'<div class="travelQ">'+text+'</div>',buttons);
   const ans=map?String.fromCharCode(65+order.indexOf(correct))+'・'+choices[correct]:choices[correct];
   function answer(i){
     if(locked)return;
     const ok=i===correct;
     if(!ok&&easy){miss=true;hint=Math.max(1,hint);render();say('おしい！もういちど みてみよう。'+food);return}
     locked=true;
     const genre=tag==='たべもの'?'食文化':tag;
     for(const key of [genre,'@'+p[1]]){
       const [won,total]=Array.isArray(stats[key])?stats[key]:[0,0];stats[key]=[won+Number(ok&&!miss),total+1]
     }
     if(old)review=review.filter(v=>v!==retry);
     if(!ok||miss){review.push([d,index,mode,ci,seed]);review=review.slice(-25)}save();
     const title=ok?'せいかい！':'こたえを おぼえよう';
     show('<b>'+title+'</b><p>'+(icons?'<span class="icon">'+p[8]+'</span>':'')+ans+'</p><p>'+ex+'</p>',[['つぎへ',()=>{if(!finished){finished=true;closePop();done(ok)}}],['▶ きく',()=>say(ans+'。'+ex)]]);
     if(easy)say(title+food);
   }
   function render(){
     const dots=map?P.map(v=>'<i style="left:'+point(v)[0]+'%;top:'+point(v)[1]+'%"></i>').join(''):'';
     const content='<div class="qmeta">'+tag+'　·　'+type+'</div><b>'+prompt+'</b>'+
       (map?'<div class="qmap"><em>↑ 北</em>'+dots:'<div class="qanswer">')+
       order.map((i,k)=>'<button type="button" class="qa '+(hint===3&&i===correct?'light':'')+'" '+(map?'style="left:'+point(map[i])[0]+'%;top:'+point(map[i])[1]+'%"':'')+' data-qi="'+i+'">'+(icons?'<span class="icon">'+icons[i]+'</span>':'')+(map?String.fromCharCode(65+k):choices[i])+'</button>').join('')+'</div>';
     const help=hint===1?tip:hint===2?(easy?food:ex):hint===3?'こたえは「'+ans+'」だよ。':'';
     const text=(miss?'おしい！ もういちど。 ':'')+help;
     show(content+(text?'<p class="hint">'+text+'</p>':''),[['💡 ヒント '+hint+'/3',()=>{hint=Math.min(3,hint+1);render();if(easy)say(hint===1?tip:food)}],['▶ きく',()=>say(prompt+'。'+(map?'':order.map(i=>choices[i]).join('、'))+'。'+text)]]);
     document.querySelectorAll('.travelQ [data-qi]').forEach(b=>b.onclick=()=>answer(+b.dataset.qi));
   }
   if(easy){
     show('<div class="qmeta">'+(old?'おさらい':'たびの あんない')+'</div><span class="icon">'+p[8]+'</span><b>'+food+'</b><p>この えを おぼえてね。</p>',[['クイズへ',()=>{render();say(prompt)}],['▶ きく',()=>say(food)]]);
     say(food+'この えを おぼえてね。');
   }else render();
 };
})();

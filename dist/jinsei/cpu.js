// 入力はプレイヤーから見える経路情報のみ。距離・収益・称号候補の重みは性格別。
(() => {
  const weights = [
    // 距離,利益,任務,未踏,知識,危険回避,物件,楽しさ
    [2.2, .65, 1, .7, .6, .6, .4, .6],
    [1, 1.4, 1, .7, .8, 2.3, 1, .7],
    [.8, 1.6, 1, .8, .6, 1, 3, .6],
    [.8, .9, 1.1, 1, 1, 1.3, .7, 2.3],
    [.8, .7, 1.3, 1.8, 2.6, 1, .5, .8],
    [.8, .7, 1.1, 1.5, .7, .3, .6, 2],
    [1.2, 1.7, 1, .9, .6, -.75, 1.2, 1],
    [1, 1, 1, 1, 1, 1, 1, 1]
  ];
  const clip = n => Math.max(0, Math.min(1, Number(n) || 0));
  window.think = ({options = [], level = 2, style = 7, turns = 10}) => {
    if (!options.length) return -1;
    if (options.length === 1) return 0;
    const lv = Math.max(1, Math.min(5, Math.floor(level) || 2));
    const [route,money,task,collect,study,safety,business,joy] = weights[style] || weights[7];
    const horizon = Math.min(lv >= 5 ? 2 : lv >= 3 ? 1 : 0, Math.max(0, turns-1));
    const randomness = [0,115,52,22,8,0][lv];
    function value(o, depth, remaining, done) {
      const dist = Math.max(0, Number(o.distance) || 0);
      // 遠距離での差を圧縮し、近距離では到着までの1マスを重視する。
      const progress = o.goal ? 230 : remaining <= 1 ? 0 : 100/(1 + dist/6);
      const immediate = (o.goal ? 1 : route)*progress
        + 42*money*Math.asinh((Number(o.profit)||0)/150)
        + (o.mission && !done ? 100*task : 0)
        + (o.newPlace ? 28*collect : 0)
        + (o.quiz ? 28*study : 0)
        + (o.shop ? 36*business*clip((remaining-1)/5) : 0)
        + 32*joy*clip(o.fun) - 72*safety*clip(o.risk);
      if (depth <= 0 || remaining <= 1 || o.goal || !o.next?.length) return immediate;
      // 先の出目は不明。候補の平均と最善手を混ぜて見積もる。
      let sum = 0, best = -Infinity;
      for (const n of o.next) {
        const score = value(n, depth-1, remaining-1, done || o.mission);
        sum += score;
        best = Math.max(best, score);
      }
      return immediate + (lv === 3 ? .28 : .52) * (.6*sum/o.next.length + .4*best);
    }
    let index = 0, best = -Infinity;
    for (let i=0; i<options.length; ++i) {
      const score = value(options[i],horizon,turns,false) + (randomness ? randomness*(2*Math.random()-1) : 0);
      if (score > best) { index = i; best = score; }
    }
    return index;
  };
})();

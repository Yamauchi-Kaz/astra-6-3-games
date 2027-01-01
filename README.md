# [ゲームひろば](https://yamauchi-kaz.github.io/astra-6-3-games/)

## [もりのリバーシ](https://yamauchi-kaz.github.io/astra-6-3-games/reversi.html)

3段階の難易度と、同じ端末でのふたり対戦に対応。「ヒント」でおすすめの場所と返せる石を確認できます。

## [人生アドベンチャーゲーム 日本編](https://yamauchi-kaz.github.io/astra-6-3-games/jinsei/)

全47都道府県を巡り、仕事や家族、名物クイズを楽しむすごろくです。横画面で1〜4人、COM対戦に対応。初めての方は「れんしゅう」からどうぞ。セーブと図鑑はブラウザ内に保存されます。

## アクアスラッシュ

[▶ アクアスラッシュで あそぶ](https://yamauchi-kaz.github.io/astra-6-3-games/aqua.html)

さくらの はなびらが まう みずの うえを すべろう！  
すずを あつめて、あかい さくを とびこえよう。  
おおきな おにが でてきたら、ひのたまを きって はねかえそう！

## あそびかた

| やりたいこと | キーボード | スマホ |
| --- | --- | --- |
| うごく | ← → または A D | がめんを ひだりや みぎに なぞる |
| とぶ | ↑ または スペース | がめんを すばやく 2かい タップ または「とぶ」 |
| きる | J | きる |
| ひとやすみ | P または Esc | ⏸ |

ゆびを はなすと、よこへの うごきが とまるよ。  
うごきながら、もう ひとつの ゆびで「とぶ」「きる」を おせるよ！

## ローカルで遊ぶ

リポジトリのルートで次のコマンドを実行し、[ゲームを開きます](http://localhost:8000/)。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

実行に必要なファイルは dist に含まれており、ビルドは不要です。

## 構成

- [index.html](dist/index.html) は選択画面です。[アクアスラッシュ](dist/aqua.html) 、[もりのリバーシ](dist/reversi.html)、[人生アドベンチャーゲーム](dist/jinsei/index.html) を開けます。
- [game.js](dist/game.js) には3Dモデル、描画、ゲーム進行、入力、音源を実装しています。WebGL 2 が使えない環境では Canvas 2D で描画します。
- Three.js とその RoundedBoxGeometry を同梱しています。[MIT License](dist/three-license.txt) を参照してください。


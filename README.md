# アクアスラッシュ

[▶ アクアスラッシュで あそぶ](https://yamauchi-kaz.github.io/astra-6-3-games/)

さくらの はなびらが まう みずの うえを すべろう！  
すずを あつめて、あかい さくを とびこえよう。  
おおきな おにが でてきたら、ひのたまを きって はねかえそう！

## あそびかた

| やりたいこと | キーボード | スマホ |
| --- | --- | --- |
| うごく | ← → または A D | ◀ ▶ |
| とぶ | ↑ または スペース | とぶ |
| きる | J | きる |
| ひとやすみ | P または Esc | ⏸ |

## ローカルで遊ぶ

リポジトリのルートで次のコマンドを実行し、[ゲームを開きます](http://localhost:8000/)。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

実行に必要なファイルは dist に含まれており、ビルドは不要です。

## 構成

- [index.html](dist/index.html) に画面と操作ボタンを定義しています。
- [game.js](dist/game.js) には3Dモデル、描画、ゲーム進行、入力、音源を実装しています。WebGL 2 が使えない環境では Canvas 2D で描画します。
- Three.js とその RoundedBoxGeometry を同梱しています。[MIT License](dist/three-license.txt) を参照してください。

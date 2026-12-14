# 霞 KASUMI ｜ 天空疾走

桜が舞う海を子ぎつねが駆け抜ける、ブラウザ向けの3Dアクションゲームです。金の鈴を集め、柵を跳び越え、最後は天狗の火球を斬って跳ね返します。

## ローカルで遊ぶ

リポジトリのルートで次のコマンドを実行し、[ゲームを開きます](http://localhost:8000/)。

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

実行に必要なファイルは dist に含まれており、ビルドは不要です。

| 操作 | キーボード | スマホ |
| --- | --- | --- |
| 移動 | ← → または A D | ◀ ▶ |
| ジャンプ | Space | 跳 |
| 斬撃 | J | 斬 |
| 一時停止 | P または Esc | 画面上部の一時停止ボタン |

## 構成

- [index.html](dist/index.html) に画面と操作ボタンを定義しています。
- [game.js](dist/game.js) には3Dモデル、描画、ゲーム進行、入力、音源を実装しています。WebGL 2 が使えない環境では Canvas 2D で描画します。
- Three.js とその RoundedBoxGeometry を同梱しています。[MIT License](dist/three-license.txt) を参照してください。

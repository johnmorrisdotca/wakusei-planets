---
title: 見た目、断面、恒星
section: explanation
order: 14
description: 見た目、断面、数字から描く恒星、大きさくらべ、天体の名前、2つのパッケージ、地球から見た姿を説明します。
---

[English](../tour-looks.md)

## 見た目

| 見た目 | 内容 | 必要なもの |
|---|---|---|
| `line` | 天体の主な特徴（縞、クレーター、環とそのすき間、極冠、破線で示す夜の側）を描いた、すっきりした線画。SVG です。 | なし |
| `realistic` | 写真の地図に太陽の側から光を当て、環の影も落ちます。`painted` は同じ地図で、古いページがそのまま動くように残しています。画像は NASA、USGS、JPL のパブリックドメインの画像です。ただし、水星、土星、天王星、海王星、太陽は CC BY 4.0 の地図です（`picturesCredit` は各天体の出典を書き出します）。パッケージ内の画像は2.36 MB（66枚）です。天体、集合写真、宇宙ビューでは、ズームするとより鮮明な画像を、ぐっと近づくと見えている部分の細かい地図タイルを取り寄せます（火星、月、地球と10個の衛星。[近づくズーム](close-zoom.md)）。 | `three`、天体のエントリーポイント |
| `painted` | `realistic` と同じ写真の地図です。 | `three`、天体のエントリーポイント |
| `illustrated` | 天体の色と特徴からシェーダーで計算する、陰影つきの絵です。既定ではありません。表面の写真は使いません。 | `three`、天体のエントリーポイント |

どの天体も、ほかの天体に対する実際の大きさ（`scale-to="jupiter"`）、地軸の傾き、自転を持っています。描くのは、太陽、水星、金星、火星、木星、土星、天王星、海王星、冥王星、ほかの公認の準惑星4つ（ケレス、ハウメア、マケマケ、エリス）、候補4つ（オルクス、クワオアー、ゴンゴン、セドナ）、小天体8つ（ベンヌ、エロス、アロコスは NASA が公開したメッシュと画像、ベスタは探査機ドーンの地図、そしてパラス、キロン、フォルス、ハレー彗星。それぞれ独自の形、大きさ、自転です）、衛星46個です。衛星は、月、フォボスとダイモス、アマルテア、テーベと4つのガリレオ衛星、土星の大きめの衛星7つにヒペリオン、フェーベと小さな衛星10個（パン、ダフニス、アトラス、プロメテウス、パンドラ、エピメテウス、ヤヌス、テレスト、カリプソ、ヘレネ）、天王星の5つ、ラリッサ、プロテウス、トリトン、ネレイド、カロン、ステュクス、ニクス、ケルベロス、ヒドラ、そしてヴァンス、ヒイアカ、ナマカ、ディスノミア（日付つきで軌道が公表されている準惑星の衛星）です。地球も、リアルとペイントの見た目ではほかと同じように描き（NASA のブルー・マーブル）、線画は輪郭です。`/earth` と [chikyu-earth の要素](two-packages.md)を読み込むと、輪郭は国境のある chikyu-earth の地球儀に変わります。地図のある天体、出典、範囲は[表面地図のガイド](surface-maps.md)にあります。土星の環にはカッシーニの画像を使います。

## 断面

`look="line" cutaway="quarter"` で内部を 2D で見せるか、`cutaway="half"` や `cutaway="quarter"` で 3D の球を半分または4分の1開きます。`cutaway-flow` を付けると、地球や月の液体の外核や、木星の金属水素が動きます。太陽系の10の天体には出典つきの内部構造があり、恒星のページでは名前つきの恒星モデル4つを選べます。[内部の断面](cutaway.md)

![Earth in a 3D quarter cutaway](https://johnmorrisdotca.github.io/wakusei-planets/docs/images/cutaway/earth-quarter.webp)

## 数字から描く恒星

`<wakusei-body star="Betelgeuse" temperature-k="3650" radius-sun="1057" luminosity-class="Iab">` は、カタログなしで、いくつかの数字から、どんな恒星も 3D か線画で描きます。温度が色を、半径が太陽と比べた大きさを、光度階級が表面の粒の模様を、自転が回り方を決めます。ベガやアルタイルのように扁平な星は、つぶれた形で極が熱くなります。粒状斑は沸き立ち、活発な星には黒点、紅炎、フレアがあり、やわらかいコロナが周りで光ります。すべて同じ共有レンダラーで描き、非力な端末には軽い `quality="low"` があります。どの星も、どこが測った値で、どこが見た目のために描いたものかを示します（*drawn from its numbers, not a photo*）。太陽は独自の見た目のままです。[数字から描く恒星](star-look.md)と[恒星のページ](https://johnmorrisdotca.github.io/wakusei-planets/star.html)をご覧ください。

```ts
import { starLook } from "@johnmorrisdotca/wakusei-planets";

const vega = starLook({ name: "Vega", temperatureK: 9660, radiusSun: 2.726, oblateness: 0.113, rotationDays: 0.71 });
console.log(vega.colour, vega.parts.map((part) => part.status).join(", "));
```

## 大きさくらべ

`<wakusei-lineup stars="bright" planets at="betelgeuse">` は、太陽、シリウスA、ベガ、アークトゥルス、アルデバラン、リゲル、アンタレス、ベテルギウスと、知られている最大級の恒星（おおいぬ座VY星、WOH G64、たて座UY星、スティーブンソン2-18）を、横並びか縦並びで、**実際の大きさの比のまま**表示します。各星は恒星の見た目で描き、太陽を単位にした半径とキロメートル、誤差、論文を添えます。スライダーで、太陽（`planets` を付けると地球）から最大の星までなめらかにズームできます。星はゆっくり回り、ドラッグすると、つかんだ星が回ります。どの半径も、星の角直径を測った査読済みの論文によるもので、測っていない場合はそう示します（WOH G64 とスティーブンソン2-18は明るさからの推定、たて座UY星の距離は年周視差によるものではありません）。論文どうしが食い違う場合は、ラベルと[ガイド](size-lineup.md)に書いています。デモの[大きさくらべのページ](https://johnmorrisdotca.github.io/wakusei-planets/lineup.html)では、絵を PNG や SVG で保存し、A4 や US レターのポスターとして印刷し、ページに入れるすべての方法のコードを書き出せます。表はブラウザーなしで使えます。

```ts
import { lineupBodies, lineupText } from "@johnmorrisdotca/wakusei-planets";

const largest = lineupBodies({ set: "largest" }).at(-1)!;
const text = lineupText(largest, "en");
console.log(`${text.name}: ${text.radius}, ${text.km}, ${text.source}`);
```

## 天体に名前を書く

`body-label="painted"` は、映画がタイトルを対象に重ねるように、天体の名前を大きな大文字で球の表面に書きます。名前は表面に沿い、天体と一緒に回ります。`<wakusei-body>` と `<wakusei-space>` のすべての天体で使え、言葉はページの言語、フォントは既定で Microma JP か、指定したものです。4つの見た目（`painted`、`etched`、`outline`、`burned`）、1か所か両側、赤道か極の近く、天体と一緒に回るか常にこちら向きかを選べます。画面上で小さすぎる天体には何も書きません。Microma JP はラテン文字とかなを描き、漢字は代わりのフォントで描きます。`MicromaJP-Regular.woff2` を自分で配信する場合は、`OFL-Michroma.txt` と `OFL-M-PLUS-2.txt` を一緒に置いてください。属性は[天体に名前を書く](name-on-the-body.md)にあります。

## 2つのパッケージ：このパッケージと chikyu-earth

このパッケージは、太陽、惑星、準惑星、衛星と、それらの位置を扱います。[chikyu-earth](https://github.com/johnmorrisdotca/chikyu-earth) は、国、昼と夜、場所、人工衛星など、地球を詳しく扱います。どちらも単独で使えます。両方を入れると、地球の線画は、国のある chikyu-earth の地球儀になります。依存は一方向で、このパッケージが chikyu-earth を使うことはあっても、その逆はありません。ルール、どちらに何があるかの表、一緒に使う方法は[なぜパッケージが2つあるのか](two-packages.md)にあります。

## 地球から見た姿

天体に `time` を指定すると、そのときの空で見える姿で描きます。自転軸と自転、環の開き具合（2025年3月、土星の環は真横を向きます）、月や金星の満ち欠け、太陽の方向が反映されます。

[空の出来事のガイド](sky-events.md)では、月の4つの主な位相の日付の調べ方、英語や日本語の位相の名前の取り方、月齢の計算方法を説明しています。

```html
<wakusei-body body="saturn" look="realistic" time="2026-11-02T12:00:00Z"></wakusei-body>
```

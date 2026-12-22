---
title: 図、地図、ビュー
section: explanation
order: 15
description: 上から見た図、衛星ページ、平面地図、太陽系の平面図、集合写真ビルダー、近くの天体、宇宙ビュー、コード作成ツールを説明します。
---

[English](../tour-views.md)

## 上から見た図

`<wakusei-plan mark="mars">` は太陽系を上から見た小さな地図です。`system="jupiter" mark="io"` なら、1つの惑星の衛星を極の上から見た図になり、見ている天体に印が付きます。WebGL を使わない SVG で、200〜280ピクセルで読めるように作ってあるので、3D ビューの横の小窓に収まります。水星と海王星の両方が見えるように距離は対数で圧縮し、`spacing="true"` なら実寸にします。時刻、印、ほかの属性が変わったときだけ描き、タイマーでは描きません。計算部分はブラウザーなしで使えます。属性と2つの距離の取り方は[ガイド](plan.md)にあります。

```ts
import { planAt } from "@johnmorrisdotca/wakusei-planets/plan";

const io = planAt(Date.UTC(2026, 10, 11), { system: "jupiter", mark: "io", spacing: "true" }).dots.find((dot) => dot.id === "io");
console.log(io?.distance.toFixed(1), "Jupiter radii from Jupiter");
```

## 巨大惑星の衛星ページ

`<wakusei-moon-pages planet="saturn">` は、1つの巨大惑星の衛星を4つのタブで見せます。`/moon-catalogue` のすべての軌道を上から、斜めから、横から描き、順行と逆行を2色で分けます。さらに `<wakusei-plan>` と集合写真、詳しく描く衛星ごとのカード、並べ替えられる全衛星の表があります。数値は描くときにパッケージのデータから計算し、3D の部分はそのタブを開いたときだけ読み込みます。ページのアドレスは書き換えません。選んだ内容は属性（`tab`、`view`、`reach`、`colour`、`sort`、`order`）に反映し、ページ側で保存できるように `wakusei-moon-pages-change` として送ります。デモの[木星](https://johnmorrisdotca.github.io/wakusei-planets/jupiter.html)、[土星](https://johnmorrisdotca.github.io/wakusei-planets/saturn.html)、天王星、海王星のページがこの要素です。数値だけならブラウザーは要りません。

```ts
import { moonPage } from "@johnmorrisdotca/wakusei-planets/moon-pages";

const saturn = moonPage("saturn");
console.log(saturn.counts.total, "moons,", saturn.counts.retrograde, "going against Saturn's spin");
```

## どの惑星・衛星も平面地図で

`<wakusei-flat body="mars">` は、パッケージに画像がある28の惑星、準惑星、衛星のどれでも平面地図にします（`body="moon"`、`"jupiter"`、`"titan"`、`"pluto"` など）。見た目は2つで、`look="photo"`（天体のペイントの画像。既定）と `look="map"`（同じ画像から作る線の地図。暗い色調、境目の線、度数つきの経緯線、地形の名前）です。地図と写真の切り替えボタンも付けられます（`controls="centre look zoom key"`）。表示している時刻の昼と夜、日の出・日の入りの線、太陽の印、パッケージにある場合は着陸・探査車・衝突の地点と地形の名前、地図の下の凡例、1行の小さな画像の出典を示します。月と火星のまわりでは、周回中の探査機を点で描き、可視範囲の円と地上軌跡をつけて動かします。どの天体にも、ページ側の印を追加できます（`setMarks`）。WebGL を使わない canvas で、`time`、`speed`、`paused` を受け取り、周回機、印、場所が押されると `wakusei-flat-pick` を送ります。キーボードとタッチで操作でき、chikyu-earth の `<chikyu-flat>` と同じ属性、キー、イベントを持つので、1つの操作で地球、月、火星を切り替えられます。月の周回機5機（LRO、チャンドラヤーン2号、Danuri、ARTEMIS P1 と P2）と火星の6機（MRO、Odyssey、MAVEN、マーズ・エクスプレス、TGO、Hope）を描きます。CAPSTONE と天問1号は公開された軌道データがないため描きません。

地図のある天体ごとの画像の出典、撮影された範囲、復元した部分は[表面地図のガイド](surface-maps.md)にあります。

```ts
import { flatOrbiter } from "@johnmorrisdotca/wakusei-planets/flat";

const lro = flatOrbiter("lro", Date.UTC(2026, 10, 12));
console.log(lro?.altitudeKm.toFixed(0), "km up");
```

## 太陽系の平面図

`<wakusei-flat-system>` は、太陽系を上から見た平面地図です。太陽、表示している時刻の軌道上の惑星、準惑星、点の集まりで表す小惑星帯とカイパーベルト、彗星34個、探査機とその全経路（テスラ・ロードスターを含む）を描きます。水星と海王星の両方が見えるように、距離は上から見た図と同じ対数で圧縮し、`spacing="true"` なら実寸です。WebGL を使わない canvas で、`time`、`speed`、`paused` を受け取り、`wakusei-flat-pick` を送り、キーボードとタッチで操作でき、`<wakusei-flat>` と同じ属性とイベントを持ちます。属性は[太陽系の平面図](flat-system.md)にあります。

```ts
import { loadSpacecraft } from "@johnmorrisdotca/wakusei-planets/spacecraft";
import { systemMarks } from "@johnmorrisdotca/wakusei-planets/flat/system";

await loadSpacecraft("roadster");
const car = systemMarks(Date.UTC(2026, 10, 17), { layers: ["craft"], craft: ["roadster"] }).find((mark) => mark.id === "roadster");
console.log(car?.distanceAu.toFixed(2), "au from the Sun");
```

## 集合写真ビルダー

[集合写真ビルダー](https://johnmorrisdotca.github.io/wakusei-planets/portrait.html)は、好きな天体を1枚の絵にします。ドラッグ、大きさの変更、回転、前後の順番、横一列、弧、格子、実際の軌道の距離での配置（実寸か見やすい大きさ。惑星の衛星は軌道の順にまわりに）、1方向からの光を指定して、コード、PNG、SVG を取り出せます。場面はアドレスに保存され、すべての天体を1つの WebGL の場面で描くので、ページの WebGL コンテキストは1つです。詳しくは[集合写真ビルダー](portrait-builder.md)のガイドをご覧ください。

**Bodies** タブで **Stars** を選ぶと、温度と半径から恒星を描けます。太陽を加えて **True scale** を選ぶと、大きさを比べられます。コードでは `addStar` が同じ種類の項目を追加します。

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/portrait/+esm"></script>
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/all/+esm"></script>

<wakusei-portrait scene="look:painted~jupiter_0_0_0.3_0~io_0_0_0.1_0"></wakusei-portrait>
```

## 近くにあるもの、天体が近づくとき

`/nearest` は、太陽、惑星、準惑星、衛星について「これの隣には何がある？」に答えます。`nearest` と `within` は、ある日に1つの天体に近い天体を、空の中の角度（地球、地球上の場所、ほかの天体から見て）か、宇宙での距離で並べます。`closestApproach` と `conjunctions` は期間を調べます。粗い間隔で探してから、極小ごとに約1秒まで絞り込みます。`distance` と `distanceRange` は、ある日の2天体の距離と、期間中にどこまで近づき、離れるかを返します（1900年から2100年の地球と火星は0.373〜2.676天文単位。すべての惑星の組み合わせはガイドにあります）。どの結果にも、理論に保証している精度が付きます。JPL Horizons と比べると、2020年の木星と土星の大接近は270秒と0.3秒角以内、月と惑星の接近は8秒と1.5秒角以内です。オプションと数値は[ガイド](nearest.md)にあります。

```ts
import { closestApproach, distanceRange, nearest } from "@johnmorrisdotca/wakusei-planets/nearest";

const planets = nearest("moon", { kind: "planet", count: 2, date: Date.UTC(2026, 11, 27, 16) });
console.log(planets.map((row) => `${row.id} ${row.angle.toFixed(2)} degrees`).join(", "));

const great = closestApproach("jupiter", "saturn", { from: Date.UTC(2020, 11, 1), to: Date.UTC(2021, 0, 1) });
console.log(great.time.toISOString(), great.angle?.toFixed(2), "degrees");

const mars = distanceRange("earth", "mars", { from: Date.UTC(1900, 0, 1), to: Date.UTC(2100, 0, 1) });
console.log(mars.min.distanceAu.toFixed(2), "to", mars.max.distanceAu.toFixed(2), "au");
```

## 宇宙ビュー

[宇宙ビュー](https://johnmorrisdotca.github.io/wakusei-planets/space.html)は、地球、月、太陽、惑星を、指定した日時の位置に、1つの WebGL コンテキストで表示します。月の満ち欠けと地球の昼の側は、実際の太陽の光から生まれます。地球から太陽系全体まで、実際の距離（開いたときの表示）か圧縮した縮尺（方向は正しく、距離を縮めたもの）でズームでき、時間は前にも後ろにも進められます。位置はこのパッケージ自身のモデルで計算します。

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@johnmorrisdotca/wakusei-planets/space/element/+esm"></script>

<wakusei-space time="2026-11-02T14:00Z" speed="0"></wakusei-space>
```

```ts
import { frameAt } from "@johnmorrisdotca/wakusei-planets/space";

const frame = frameAt(Date.UTC(2026, 10, 2, 14));
console.log(Math.hypot(...frame.sun).toFixed(3), "au to the Sun");
```

## コード作成ツール

[コード作成ツール](https://johnmorrisdotca.github.io/wakusei-planets/builder.html)は1画面です。どの惑星の系か、天体、見た目、大きさ、空、回転を選び、ページの作り方を選んでコードをコピーします。ファミリー共通の埋め込みパネルにこれらの選択肢を入れたもので、`embedCode` を使うので、パッケージと同じコードになります。ガイドは[自分のページに入れる](put-it-in-your-page.md)です。

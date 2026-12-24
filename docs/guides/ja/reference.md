---
title: 要素、データ、API
section: how-to
order: 38
description: 要素の属性、データ、外部のデータ、API、使用例、軽さの工夫をまとめています。
---

[English](../reference.md)

## 要素

| 属性 | 働き | 既定値 |
| --- | --- | --- |
| `body` | 天体の名前。 | `earth` |
| `look` | `line`、`realistic`、`painted`。 | `line` |
| `size` | 幅（ピクセル）。 | `320` |
| `time` | `now` か ISO 形式の日付：そのとき地球から見た天体の姿。指定しないと肖像。 | 肖像 |
| `moons` | 値なしの `moons` か `moons="major"` で惑星の主な衛星を表示します。`"all"` にすると、カタログに軌道のある小さな衛星も加えます。 | オフ |
| `moon-orbits` | `"off"` で惑星の表示の衛星の軌道を隠します。 | オン |
| `moon-status`、`moon-size-class`、`moon-group`、`moon-direction`、`moon-discovered` | 表示する衛星を絞り込みます。[カタログのガイド](moon-catalogue.md#衛星カタログを絞り込む)をご覧ください。 | 選んだ方式のすべて |
| `rate` | 現実の1秒あたりの、表示の中で進む秒数。`0` は時計を止め、何も描きません。日付のある絵は、時計が動いている間と止まったときに1回、`wakusei-timechange`（`{ time, running }`）を送ります。 | `1` |
| `turn` | 肖像が毎秒回る角度（度）。 | `12` |
| `tilt`、`pitch`、`phase`、`meridian` | 肖像の向き（度）。 | 天体自身の値 |
| `scale-to` | 別の天体との大きさの比で描きます。 | 枠いっぱい |
| `live` | `always`、`hover`、`off`：陰影のある天体が、ページの1つの WebGL コンテキストを使うとき。 | `always` |
| `lang` | 名前とラベルの言語：`en`、`ja`、`fr`。 | `en` |

純粋な部分は DOM を使いません：`BODIES`、`apparent(id, time)`、`system(planet, time)`、`orbitPath`、`portrait`、`lineSvg(id, options)`。

## データ

大きさ、扁平率、自転軸、自転は IAU と NASA の値です。水星から海王星は VSOP87B を削ったもの、冥王星は Horizons に当てはめた表です。月は月の理論 ELP2000-82B を削ったもの、木星の4つの大きな衛星は L1.2、ヒペリオンを含む土星の8つの衛星は TASS1.7（任意の表を読み込んだとき）を使い、ほかは JPL Horizons の位置に当てはめています。すべての天体を Horizons と比べて試験しています（[精度](accuracy.md)）。`line` と `illustrated` の見た目は実行中に何も取り寄せず、画像も使いません。[NOTICE.md](../../../NOTICE.md) をご覧ください。

同じデータは、ほかの言語向けのファイルとしても提供しています。リリースごとに、天体、軌道要素、探査機とその出来事の CSV と Parquet の表を、スキーマ、データのライセンス、チェックサムつきで添付します。pandas、polars、R、Rust で使えます（[データファイル](data-files.md)）。[自分でサーバーを動かす](serve-it-yourself.md)は、天体の情報、ある日の位置、2天体の距離を返す小さな Node サーバーです。こちらでは何もホストしないので、ご自分で動かします。

### 種類で天体や探査を探す

`TAGS` は、種類ごとの ID、英語・日本語・フランス語の表示名と検索語、日本語の読みを持ちます。カタログの各行には、上位の種類も含めた `tags` が並び順で入ります。たとえば天王星には `ice-giant` と `planet` の両方があります。宇宙ビューの検索欄でも種類を入力できます。

```ts
import { findBodies } from "@johnmorrisdotca/wakusei-planets/space";
import { findCatalogueMoons, moonCatalogueFacets } from "@johnmorrisdotca/wakusei-planets/moon-catalogue";
import { findSpacecraft } from "@johnmorrisdotca/wakusei-planets/spacecraft";

console.log(findBodies("Ice giants")); // Uranus and Neptune
console.log(findCatalogueMoons("不規則衛星", { host: "saturn" }).length);
console.log(moonCatalogueFacets("", { host: "saturn" }).tags["irregular-moon"]);
console.log(findSpacecraft("outer solar system flyby probes"));
```

`findAsteroids`、`findComets`、`findLandingSites` は `/asteroids`、`/comets`、`/landing-sites` にあります。`tag` に ID を1つか複数渡すと、どれかに当てはまるものを返します。衛星の母天体や発見年など、カタログのほかの条件とも組み合わせられます。`findBody` や `findCatalogueMoon` のような完全一致の検索は、これまでどおり個々の名前やコードを解決します。天体と探査機のデータファイルにも、同じタグ ID が入っています。

## 外部のデータ

パッケージは描くだけで、データは使う側が用意します。`@johnmorrisdotca/wakusei-planets/door` は、天体のより細かい地図や小天体のリストを、**ソース**として受け取ります。ソースは、ライセンスと出典を持つ小さなオブジェクトなので、ページはいつでも画面にあるのが誰のデータかを示せます。ソースがなければ、これまでと同じように、パッケージ自身の画像、タイル、級数から描きます。渡すソースは非営利のみや同一条件で共有でもかまいません。出典の行にはライセンスの横にそう表示され、パッケージがそれを同梱することはありません。

```js
import { createSourceBook, creditLine, smallBodyAt } from "@johnmorrisdotca/wakusei-planets/door";

// A source of your own: here two small bodies held in memory (the second has a number that is not one, so it is left out). A real one would read a catalogue, and says whose it is and under what licence.
const mine = {
  kind: "records",
  info: {
    id: "my-rocks",
    name: { en: "My rocks", ja: "私の小天体" },
    credit: { en: "My rocks, A. Person (2026)", ja: "私の小天体（A. Person、2026年）" },
    licence: { name: "CC BY-NC 4.0", url: "https://creativecommons.org/licenses/by-nc/4.0/", nonCommercial: true },
    url: "https://example.org/my-rocks",
    retrieved: "2026-11-10",
  },
  records: () => [
    { name: "Ceres", a: 2.7656, e: 0.0795, i: 10.588, node: 80.25, peri: 73.3, M0: 291.4, epoch: 2461000.5, H: 3.34 },
    { name: "Broken", a: Number.NaN, e: 0.1, i: 5, node: 0, peri: 0, M0: 0, epoch: 2461000.5, H: 12 },
  ],
};

// An element keeps a book like this one: `space.addSource(mine)` is `book.addSource(mine)`.
const book = createSourceBook();
book.addSource(mine);
await book.ready();
const [ceres] = book.smallBodies();
const [x, y, z] = smallBodyAt(ceres, 2461000.5);
console.log(`${book.smallBodies().length} small body, ${book.stats().records["my-rocks"].skipped} left out: ${ceres.name} is ${Math.hypot(x, y, z).toFixed(2)} au from the Sun`);
const credits = [{ source: mine.info, own: false, used: book.smallBodies().length }];
console.log(creditLine(credits, "en"));
console.log(creditLine(credits, "ja"));

book.enableSource("my-rocks", false);
console.log(`${book.smallBodies().length} small bodies with the source off`);
```

`<wakusei-space>` は小天体を1回のインスタンス描画で点として描き、`<wakusei-body>` と `<wakusei-space>` は、どちらも天体の地図を受け取って、自分の画像の上に重ねます。どちらにも `sources` と、ソースをすぐに確かめて取り外す方法を返す `addSource(source)`、`removeSource(id)`、`enableSource(id, false)`、外部のソースをオフにする属性 `data="own"`（読み込みを中止し、タイルを解放します）、出典の行に使う `credits()` とイベント `wakusei-creditschange` があります。

```js no-run
import { creditLine, tilesSource } from "@johnmorrisdotca/wakusei-planets/door";
import "@johnmorrisdotca/wakusei-planets/space/element";

const space = document.querySelector("wakusei-space");
space.addSource(mine); // the source above: its points are in the next frame
space.addSource(tilesSource("/my-tiles/")); // what tiles="/my-tiles/" means
space.addEventListener("wakusei-creditschange", () => console.log(creditLine(space.credits(), "en")));
```

すべての天体のタイルは48 MB の上限を共有し、1つのソースの同時読み込みは6件までで、止まっている間は何も送りません。`OWN_SOURCES` と `ownCredit` はパッケージ自身の出典を返し、`mapKeys` は自分のソースで場所のタイル名を付けるのに役立ち、`readSmallBodies` と `smallBodyAt` は小天体のリストを読んで、ある日の位置を返します。形とルールは[ガイド](data-door.md)にあります。

## API

リファレンスは、ソースのドキュメントコメントから作るサイトです。すべてのエクスポートに、概要、引数、戻り値と、サイトのビルド時に実行する例があります。[リファレンスを開く](https://johnmorrisdotca.github.io/wakusei-planets/docs/)。

| エントリーポイント | 内容 |
| --- | --- |
| `@johnmorrisdotca/wakusei-planets` | 純粋な部分：`BODIES`、`apparent`、`system`、`orbitPath`、`portrait`、`lineSvg`、`embedCode`、`lineupCode`、`lineupBodies`、`starLook`、`starLineSvg`。ブラウザー不要。 |
| `.../element` | `<wakusei-body>`。three.js は陰影のある見た目のときだけ読み込みます。 |
| `.../portrait` | `<wakusei-portrait>`：1つの場面にいくつもの天体。場面のモデル（`addBody`、`layoutPortrait`、`encodeScene`、`decodeScene`）はメインのエントリーにあります。 |
| `.../space` | ある日の太陽、月、惑星の位置を2つの縮尺で。乗って見るカメラの向きも：`frameAt`、`createTrack`、`placeSun`、`placeAround`、`ridePose`。ブラウザー不要。 |
| `.../space/element` | `<wakusei-space>`：地球、月、太陽、惑星をその位置に。 |
| `.../flat` | 平面地図の計算部分：`flatSun`、`sunriseLine`、`flatOrbiter`、`shadeNight`、`circleOutline`、`flatTrack`、線の地図の `toneMap`、印の `readMarks`、地図の座標計算と言葉。`.../flat/define` は `<wakusei-flat>` で、どの惑星や衛星も、写真か線の地図として、WebGL を使わない canvas の平面地図にします。 |
| `.../flat/system` | 太陽系の平面図の計算部分：`systemMarks`、`systemBelts`、`systemOrbit`、`craftPath`、`squeezeAu`、表示と言葉。`.../flat/system/define` は `<wakusei-flat-system>` で、WebGL を使わない canvas です。 |
| `.../plan` | 上から見た図：`planAt`、`planSvg`、`planText`。`.../plan/element` は `<wakusei-plan>` で、WebGL を使わない SVG です。 |
| `.../moon-pages` | 巨大惑星の衛星ページの数値：`moonPage`、`MOON_PAGE_HOSTS`、`MOON_PAGE_TIME`。`.../moon-pages/element` は4つのタブを持つ `<wakusei-moon-pages>` です。 |
| `.../landing-sites` | 月と火星の39件の軟着陸を、ただのデータで：`LANDING_SITES`、`landingSitesOf`、`findLandingSite`、`flagCodeOf`。ブラウザーも three.js も不要。 |
| `.../nearest` | ある日に天体にいちばん近い天体（`nearest`、`within`）、2天体の最接近（`closestApproach`、`conjunctions`）、離れている距離（`distance`、`distanceRange`）。ブラウザー不要。 |
| `.../sheets` | こども向けの印刷用ぬりえ：太陽、惑星、大きな衛星を太い線で、本当の色と3つの豆知識つきで。全惑星を同じ縮尺にしたものもあります。英語と日本語（`kidsSvg`、`kidsSheet`、`kidsFacts`）。 |
| `.../look` | 天体を three.js で描くのに必要なもの。 |
| `.../painter` | 自分の場面で使う天体オブジェクト。 |
| `.../all` | すべての天体の陰影の見た目をまとめて。 |
| `.../saturn`、`.../jupiter` など | 1つの天体の陰影の見た目。`.../moons-jupiter` などは惑星の衛星。 |

```ts
import * as pure from "@johnmorrisdotca/wakusei-planets";

console.log(Object.keys(pure).sort().join(", "));
```

## そのほかの使用例

天体をページに入れるコードを、ページの作り方ごとに書き出します。

```ts
import { EMBED_KINDS, embedCode } from "@johnmorrisdotca/wakusei-planets";

for (const kind of EMBED_KINDS) console.log(kind, embedCode({ body: "mars", look: "line", size: 240 }, kind).split("\n")[0]);
```

軌道上の衛星の位置を、自分で線を引くための点の列にします。

```ts
import { orbitPath } from "@johnmorrisdotca/wakusei-planets";

const path = orbitPath("io", Date.UTC(2026, 10, 2), 8);
console.log(path.length / 3, "points");
```

ある日に月がどれだけ照らされているか：

```ts
import { apparent } from "@johnmorrisdotca/wakusei-planets";

const moon = apparent("moon", Date.UTC(2026, 10, 24, 14));
if (moon.illumination < 0.9) throw new Error("the Moon is nearly full on 24 November 2026");
```

スクリプトを使えないページでは、埋め込みページを iframe で表示します。

```html
<iframe src="https://johnmorrisdotca.github.io/wakusei-planets/embed.html?body=mars&look=line" title="Mars" width="320" height="320" style="border:0"></iframe>
```

自分の three.js の場面に置く天体（ブラウザー用）：

```ts no-run
import * as THREE from "three";
import { painter } from "@johnmorrisdotca/wakusei-planets/painter";

const scene = new THREE.Scene();
const jupiter = painter.make(THREE, "Jupiter", { look: "realistic", invalidate: () => {}, ratio: 1 });
scene.add(jupiter.object);
```

ひとりで回る天体と動く空（HTML）：

```html
<wakusei-body body="jupiter" look="line" moons time="now" rate="600" size="360"></wakusei-body>
<wakusei-body body="venus" look="realistic" time="2026-11-02T12:00:00Z" turn="12" live="hover"></wakusei-body>
```

React では、サーバー側の描画が届かない場所で、ブラウザー専用の読み込みをします。

```tsx
import { useEffect } from "react";

export function WakuseiBody({ body = "saturn", look = "line" }: { body?: string; look?: "line" | "realistic" }) {
  useEffect(() => {
    // The element needs a browser, so it is imported here, never at the top of the file: a server render never reaches an effect.
    void import("@johnmorrisdotca/wakusei-planets/element");
    void import("@johnmorrisdotca/wakusei-planets/all");
  }, []);
  return <wakusei-body body={body} look={look} />;
}
```

Vue、Svelte、Angular のコンポーネント、Vite と webpack の設定、`<iframe>` はガイドにあります。どれも `pnpm test:usage` でビルドし、ブラウザーで開いて確かめています。

## 軽さの工夫

天体、宇宙、集合写真、衛星の軌道、探査機、平面地図のデモは、動きが分かる速さで現在から時間を進めます。一時停止すると、表示中の時刻がリンクに保存されます。動きを減らす設定では、時計は止まった状態で始まります。

天体がたくさんあるページでも軽いままです。kazoku-ui の共有レンダラーにより WebGL コンテキストはページに1つ（選んでいる天体だけが動き、ほかは静止画）、変化がなければ何も描かず、動いている間も毎秒30フレームまで、canvas は1辺4096ピクセル・600万ピクセルまでに抑えます。要素が消えればすべて解放し、画面の外や隠れたタブでは描かず、動きを減らしたい人にはゆっくり回し（止まるのは `turn="0"` だけです）、失われた WebGL コンテキストは自動で戻ります。テストでは、止まっているときと何度も変更したあとの、描画回数、アニメーションフレーム、コンテキスト、GPU オブジェクトを数えています（`pnpm test:freeze`、長時間の試験は `pnpm test:soak`）。

## 開発

```sh
pnpm install
pnpm lint          # Biome
pnpm test:coverage # Vitest with coverage floors
pnpm check         # lint, strict TypeScript, coverage, build and package checks
pnpm test:readme   # every ts block of the README, type-checked and run against the packed package
pnpm test:usage    # every way of using it in the README and the guides, built and opened
pnpm docs:check    # the reference site's checks
pnpm test:demo     # Playwright with screenshots and axe for the demo and docs
pnpm dev           # the demo on http://127.0.0.1:8225/wakusei-planets/
```

`docs/images` の画像は、パッケージ自身のスクリプトで作ります。

```sh
ONLY=hero-saturn-painted,builder-desk pnpm screenshots
```

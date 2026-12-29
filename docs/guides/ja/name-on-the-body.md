---
title: 天体に名前を書く
section: how-to
order: 7
description: 天体の名前をその球面に書きます。映画のタイトルのように天体に重なり、天体とともに回るか、見る人のほうを向いたままになります。四つの見た目、一つ・両側・全周、赤道か極の近く、ページの言語とフォントで書けます。
---

`<wakusei-body>` と `<wakusei-space>` に `body-label="painted"` をつけると、陰影つきの天体に名前を重ねて表示します。映画のタイトルのように、文字の下に天体の表面が透けて見えます。既定ではオフ (天体の横の名前はそのまま) で、画面上で小さすぎる天体には何も描きません。文字はファミリー共通の `@johnmorrisdotca/kazoku-ui/body-label` で描きます。

```html
<wakusei-body body="mars" look="realistic" body-label="painted"></wakusei-body>

<wakusei-space time="2026-11-02T14:00Z" body-label="etched" body-label-repeat="both" lang="ja"></wakusei-space>
```

オンにすると、既定では **Microma JP** のフォントを使い、`painted` の見た目で強さは半分です。名前は赤道上に一つ表示され、天体とともに回ります。でこぼこした衛星でも文字が隠れないように、名前を画面の手前に平らに重ねます。視点を傾けたり拡大したりすると、名前は天体の縁より内側に移動し、必要に応じて画面に収まるまで小さくなります。

## 属性

名前はファミリー共通の標準で、二つの要素でも chikyu-earth でも同じです。

| 属性 | 値 |
|---|---|
| `body-label` | 見た目。`painted` (表面の上に淡い文字)、`etched` (文字の部分だけ表面が明るくなる)、`outline` (文字の輪郭だけ)、`burned` (表面より暗い文字)。属性がない、またはこれ以外の値なら、名前は書きません。 |
| `body-label-strength` | どのくらいはっきり出すか。0 から 1、既定は `0.5` |
| `body-label-repeat` | `once` (既定、一つ)、`both` (反対側にもう一つ。天体が回っても必ずどちらかが見える)、`around` (ぐるり一周に入るだけ並べる) |
| `body-label-latitude` | 帯の緯度 (度)。`0` (既定) は赤道、`55` は北極の近く、`-55` は南極の近く。赤道から 70 度以内 |
| `body-label-facing` | つけると、名前の下で天体が回っても、名前は見る人のほうを向いたままです |
| `body-label-font` | Microma JP の代わりに使う、ページが読み込み済みの CSS フォントファミリー |
| `body-label-fallback-font` | フォントに収録されていない文字 (Microma JP なら漢字など) に使うファミリー (`"Noto Sans JP"`) |
| `body-label-tone` | 文字の色合い。`auto` (既定。明るい天体には暗い文字、暗い天体には淡い文字)、`light` と `dark` はどちらかに固定します |

プロパティ `bodyLabel` は同じ内容を一つのオブジェクトで受け取ります (`space.bodyLabel = { look: "painted", strength: 0.5, repeat: "once", latitude: 0, facing: false, font: "Microma JP", fallbackFont: "", tone: "auto" }`)。`null` なら名前なし。設定すると属性より優先されます (要素が属性を読むのに使うのは `/painter` の `readNameLabel(el)` です)。

## どの天体でも読める文字

淡い天体 (天王星、金星、土星、太陽、氷の衛星) では淡い文字が消え、暗い天体では暗い文字が消えます。そこで既定では、目立つほうの色合いの文字になります。`body-label-tone="auto"` は、天体の平均色 (`BODIES[id].colour`) を使います。金星のマゼラン地図を描くときは、地図の平均色を使います。その色の相対輝度が 0.5 より高ければ暗い文字、低ければ淡い文字になります。そのため金星は、淡い雲には暗い文字を、マゼランのレーダー地図には淡い文字を重ねます。ほかに暗い文字になるのは、土星、天王星、太陽、イオ、エウロパ、エンケラドス、テティス、ディオネ、レア、トリトン、ヒドラ、エリス、ハウメアで、火星、月、地球、水星、木星、海王星、冥王星、ガニメデ、カリスト、タイタンなどは淡い文字になります。強さはどの天体でも同じ意味で、0.5 なら天王星でも火星でも表面との差は同じです。暗い文字は `burned`、淡い文字は `painted` の見た目なので、`auto` が見た目を変えるのは `painted` だけで、明るい天体では `burned` になります。ページが指定した `etched`、`burned`、`outline` はそのまま描かれます。`light` か `dark` を指定すると、どの見た目よりも優先されます (`outline` は色合いが一つだけなのでそのままです)。どの天体でも同じ色合いにしたいページは、`body-label-tone="light"` か `"dark"` (`bodyLabel` のプロパティ `tone`) を指定します。`/painter` の `nameTone(colour)` と `nameLabelLook(options, colour)` は、同じ決まりをふつうの値に当てはめるものです。いま描かれている見た目は `stats.label.look` と `stats.bodyLabels.focus.look` で分かります。

## 文字

文字は、要素の `lang` の言語での天体の名前です。英語なら大文字で `EARTH`、日本語なら `地球`。Microma JP でラテン文字、ひらがな、カタカナ、日本語の句読点を描きます。漢字は `body-label-fallback-font` で指定したフォントで描きます。指定がなければページのサンセリフを使います。painter を使って自分で描くページ (`painter.make(three, "Mars", { label: { look: "painted", text: "HOME" } })`) は、好きな文字列を書けます。

## フォント

Microma JP (SIL Open Font License 1.1) は、この書体で名前を初めて書くときに一度だけ、kazoku-ui のコピーから 46 kB を取得します。`body-label-font` に別のフォントを指定すると、ページが読み込んだフォントを使います。名前の用意ができるとビューが描き直します。ラベルは kazoku-ui のモジュールの隣にある `fonts/MicromaJP-Regular.woff2` を探します。バンドラーがフォントを含めない場合は、最初の名前を書く前に `/painter` の `setBodyLabelFontUrl("/fonts/MicromaJP-Regular.woff2")` を呼び出してください。`OFL-Michroma.txt` と `OFL-M-PLUS-2.txt` はフォントと同じ場所に置いてください。両方のクレジットは [NOTICE.md](../../../NOTICE.md) にあります。

## 決まりごと

- 名前は天体と同じ光で照らされます。太陽の光なので、夜の側にある名前は暗くなります (宇宙ビューの `light="lit"` では天体と同じく見る人の側から照らします)。
- 画面上の半径が 24 CSS ピクセルより小さい天体には名前を書きません (`bodyLabel` の `minRadiusPx`)。遠くの準惑星、小さな衛星、太陽系全体の眺めはそのままで、ズームすると名前が現れます。土星の環は帯の外側にあります。太陽の名前はその円盤の上に、陰をつけず明るく描きます。
- 宇宙ビューでは、球面に名前を書いている天体の横の名前と点は、フェードで消えます (動きを減らす設定では一瞬で)。天体が上の項目の大きさより小さくなると、フェードで戻ります。`labels-always` をつけると、どちらも出したままにします。
- 名前を繰り返すときは、いちばん手前の名前のほかに、欠けずに全体が収まる名前も表示します。`body-label-facing` をつけると、天体が回っても名前は見る人のほうを向いたままです。
- 止まっているときは何も描き直しません。設定を変えると、名前を書いた一枚のテクスチャだけを描き直します。`pnpm test:freeze` が確かめます。
- `<wakusei-body>` の `stats.label` と `<wakusei-space>` の `stats.bodyLabels` (描かれている名前の数と、見ている天体の名前) は、いま描いているものを返します。返すのは文字と、見る人のほうを向くときの極まわりの回転です。

## 自分のシーンで

painter では、`make` が受け取るコンテキストの `label` が名前で、あとから変えたり外したりするのは painting の `setLabel`、書いてある内容を読むのは `painting.label` です。painter は天体を照らすのと同じ向きで名前を照らすので、three.js のライトは要りません。three.js の一部だけを渡すページ (`setThreeLoader`) は、名前を描くために `CanvasTexture`・`SRGBColorSpace`・`NormalBlending` を加えてください。足りないと天体は名前なしで描かれ、コンソールに警告が一度だけ出ます。

```ts no-run
import * as THREE from "three";
import { painter } from "@johnmorrisdotca/wakusei-planets/painter";

const mars = painter.make(THREE, "Mars", { look: "painted", label: { look: "painted", lang: "en" } });
mars.setLabel({ look: "etched", repeat: "both", strength: 0.8 });
console.log(mars.label?.text);
```

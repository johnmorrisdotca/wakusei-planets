// The same data feeds both translations; only the surrounding prose differs.
import type { Vec3 } from '../../src/vec.ts';

export const START='<!-- comparison:start -->';
export const END='<!-- comparison:end -->';
export const COMPARATORS=['wakusei','astronomyEngine','solarsystem','suncalc'] as const;
export type Comparator=typeof COMPARATORS[number];

export interface ResultRow {
  body: string;
  group: string;
  date: string;
  reference: readonly number[];
  vectors: { wakusei: readonly number[]; astronomyEngine?: readonly number[]; solarsystem?: Vec3; suncalc?: readonly number[] };
  errors: Record<Comparator, number | null>;
  alternatives?: { solarsystemOfDateArcsec: number };
}

interface SummaryRow {
  body: string;
  group: string;
  count: number;
  errors: Record<Comparator, { maxArcsec: number; worstDate: string; samples: number } | null>;
}

interface PackageProfile {
  version: string;
  license: string;
  gzipBytes: number;
  minifiedBytes?: number;
  sourceFiles?: number;
  bundleSha256?: string;
  sourceSha256?: string;
}

export interface Comparison {
  fixtureSha256: string;
  observerFixtureSha256: string;
  runtime: { node: string; nodeZlib: string; python: string; pythonZlib: string };
  configuration: { observer: { latitude: number; longitude: number; heightM: number } };
  packages: Record<Comparator, PackageProfile> & { wakusei: PackageProfile & { sourceRevision: string } };
  rows: ResultRow[];
  summary: SummaryRow[];
  modernSummary: SummaryRow[];
}

const names={wakusei:'wakusei',astronomyEngine:'astronomy-engine',solarsystem:'solarsystem',suncalc:'suncalc'};
const n=(x: number)=>x.toFixed(3);
function table(rows: SummaryRow[], limits: Record<string, number>, ja: boolean){
  const headings=ja?['天体','wakusei（秒角）','上限','astronomy-engine','solarsystem','suncalc']:['Body','wakusei (arcsec)','Limit','astronomy-engine','solarsystem','suncalc'];
  return ['| '+headings.join(' | ')+' |','|---|---:|---:|---:|---:|---:|',...rows.map(r=>{
    const cells=COMPARATORS.map(k=>r.errors[k]?n(r.errors[k].maxArcsec):'—');
    if(['ceres','eris'].includes(r.body))cells[2]+='†';
    return `| ${r.body} | ${cells[0]} | ${limits[r.body]===undefined?'—':n(limits[r.body])} | ${cells.slice(1).join(' | ')} |`;
  })].join('\n');
}
function sizes(data: Comparison, ja: boolean){
 const head=ja?'| パッケージ・版 | 測定したコード | gzip（バイト） | ライセンス |':'| Package/version | Measured code | Gzip bytes | Licence |';
 const profiles=ja?{wakusei:'メイン全出力＋/suncalc 全出力＋全ての任意テーブル（より細かい惑星級数 tables/vsop を除く）',astronomyEngine:'ESM エントリーの全出力',solarsystem:'Python 全モジュールのソース（下記参照）',suncalc:'ESM エントリーの全出力'}:{wakusei:'All main exports + all /suncalc exports + every optional table (not the finer planet series, tables/vsop)',astronomyEngine:'All ESM entry exports',solarsystem:'All Python module source (see caveat)',suncalc:'All ESM entry exports'};
 return [head,'|---|---|---:|---|',...Object.entries(data.packages).map(([key,v])=>{
   const k=key as Comparator;
   return `| ${names[k]} ${v.version} | ${profiles[k]} | ${v.gzipBytes.toLocaleString('en-US')} | ${v.license} |`;
 })].join('\n');
}
export function render(data: Comparison, limits: Record<string, number>, ja=false){
 const geometric=data.summary.filter(r=>r.group!=='apparentAirlessTopocentric');
 const horizon=data.summary.filter(r=>r.group==='apparentAirlessTopocentric');
 const modern=data.modernSummary.filter(r=>r.errors.astronomyEngine||r.errors.solarsystem||r.errors.suncalc);
 const alt=['ceres','eris'].map(body=>`${body}: ${n(Math.max(...data.rows.filter(r=>r.body===body).map(r=>r.alternatives!.solarsystemOfDateArcsec)))}`).join('; ');
 const body=ja?`
## 他のパッケージとの比較

同じ日時を各パッケージに渡し、JPL Horizons との方向のずれを測定しました。以下は**この少数の日付での一致度**であり、全期間での保証でも、観測そのものに対する精度の証明でもありません。小さい値ほど良い結果です。未対応・未測定は「—」で、ゼロ誤差という意味ではありません。

測定した wakusei は package.json 上の版 ${data.packages.wakusei.version}、**ソースのリビジョン [${data.packages.wakusei.sourceRevision.slice(0,7)}](https://github.com/johnmorrisdotca/wakusei-planets/tree/${data.packages.wakusei.sourceRevision})**（src/ を最後に変更したコミット）です。同じ版番号でも src/ が違う後のリリースは対象外です。

### 共有できる 1950–2050 年のサンプル

全期間の最大値だけでは、対応期間外の呼び出しや暦の問題が順位を支配します。まず 1950 年以降、2050-01-01T12:00:00Z までの共通サンプルを示します。天体によって日付とサンプル数は異なります。planet は3日、dwarf は4日、moon は5日、horizon は6日です。

${table(modern,limits,true)}

**Astronomy Engine が良い場合もあります。** この部分集合では地球・地心の太陽とイオで最大誤差が小さくなりました。全期間で勝つのは地球と地心の太陽だけで、差は0.05秒角未満です。wakusei は地球以外の8行（惑星と冥王星）、地球の月、エウロパ・ガニメデ・カリスト（全期間ではイオも）で小さい最大誤差を示しますが、個々の日付で常に勝つわけではありません。サイズでも勝者ではありません。

### 幾何学的位置：全ての参照日

単位はすべて秒角です。惑星は1800–2050年の5日、準惑星は1900–2099年の6日、衛星は1900–2100年の7日です。太陽は惑星と同じ5日に地心から測定します。ベクトルは地球のベクトルの符号を反転したものなので、その方向誤差は地球と同じで、独立した証拠ではありません。これらの期間はパッケージ共通の保証範囲ではありません。

${table(geometric,limits,true)}

惑星・準惑星は太陽中心、衛星は親天体中心（Nix・Hydra は冥王星系の重心）、太陽は地球中心です。参照は J2000 平均黄道の幾何学的ベクトルです。木星から冥王星は惑星単体の中心ではなく、惑星系の重心が Horizons の対象です。公開 API が明示しない中心の違いも小さな誤差に寄与し得ます。距離の誤差は順位付けしません。wakusei は tables/vsop (より細かい惑星級数) を除く全ての任意テーブルを読み込みます。Astronomy Engine の HelioVector・GeoMoon・JupiterMoons は J2000 赤道から固定黄道傾斜角で回転します。Python solarsystem は precession=False の平均日付黄道座標を IAU 1976 歳差・平均黄道傾斜角で J2000 に変換します。緯度を捨てる経度差ではなく、正規化した3次元ベクトル間の角度を安定な atan2 式で求めます。

† Ceres・Eris の Python スコアは、元期付き軌道要素を固定 J2000 座標と解釈した値です。公開 API はこの2天体の座標系を明確に保証していないため、確定的な順位には使いません。日付黄道と解釈した場合の全期間最大値は ${alt} 秒角です。両方の解釈を結果 JSON に保持しています。

Python パッケージの内部ユリウス日は、1800年のサンプルで2日、1900年1月のサンプルで1日早い値になります。入力日は修正していません。これは全期間表の大きな誤差の一因であり、通常期間の軌道精度だけを示す数値ではありません。Chiron は Python 側にありますが、共有できる参照・wakusei の実装がないため採点しません。

### 観測者から見た太陽・月：別の量

SunCalc の公開 API は視位置の地平座標を返すため、幾何学的な惑星表には混ぜません。既存の惑星・月の日付の和集合9日を使い、北緯35°・東経−105°・楕円体高0mで Horizons の視位置・大気差なしの方位角と高度を別途取得しました。各ライブラリーの大気差だけを数値的に取り除き、視差・光行差・光行時間・恒星時モデルの差は残して比較します。地平線より下も含み、天候や大気モデル自体の精度は測りません。

${table(horizon,limits,true)}

SunCalc 2.1.2 の TT−UT 多項式は約1900–2150年を対象とし、1800年は範囲外です。上の全期間値にはその外挿も含まれるため、通常期間の精度として宣伝してはいけません。1950–2050年の結果は最初の表にあります。この比較は方向だけです。出没時刻・食・位相の精度は証明しません。

### サイズ・ライセンス・再現

${sizes(data,true)}

JavaScript は esbuild 0.25.12 で全出力を ESM にバンドルして最小化し、gzip level 9 で圧縮します。wakusei の測定にはこの表で使う任意データと /suncalc を含み、メインの SVG・天体情報も含みます。Python はファイル名順の .py 全文を連結した gzip であり、JS バンドルとの単純な大小比較には使えません。どの値も言語ランタイム・インストール用メタデータ・画像を除きます。Python や Node の版によって gzip が少し変わることがあります。記録環境は Node ${data.runtime.node}（zlib ${data.runtime.nodeZlib}）、Python ${data.runtime.python}（zlib ${data.runtime.pythonZlib}）です。再現確認では最小化コードのバイト数とコードの指紋に一致を求めます。圧縮後のサイズ差は表示しますが、圧縮器の差を科学的な回帰とは判定しません。

同じ UTC インスタントを渡します。wakusei は理論を TT で実行し、Astronomy Engine は自身の Delta-T モデル、SunCalc は自身の TT−UT 多項式を使います。Python solarsystem は UT の日数をそのまま理論に使います。歴史的な Horizons の UT は近代的な UTC と同一ではなく、UT1・地球姿勢・将来の Delta-T の扱いも誤差に含まれます。入力時刻を調整して相手の結果を良くすることはしていません。同じ UTC 入力でも、内部の TT の仮定が一致するとは限りません。

リポジトリーのルートから次の順に実行します（Node 24以上、Python 3.12以上）。初回のインストールだけネットワークが必要です。通常の比較は保存した参照を使うためオフラインで実行できます。

~~~sh
pnpm install --frozen-lockfile
pnpm --dir scripts/compare install --frozen-lockfile --ignore-scripts
python3 -m venv scripts/compare/.venv
scripts/compare/.venv/bin/python -m pip install --require-hashes --only-binary=:all: --no-deps -r scripts/compare/requirements.txt
node scripts/compare/run.ts
node scripts/compare/run.ts --check
pnpm check
pnpm docs:check
~~~

Windows の仮想環境は Scripts/python.exe を使います。COMPARE_PYTHON で Python の実行ファイルを明示できます。run.ts は results.json とこの英日セクションを生成します。--check は生成済みの値と文書が一致するか確認します。test/comparison.test.ts は第三者のインストールなしで、同じ参照日の wakusei の値が公開上限を超えないことを検査します。上限は自動で緩めません。

参照ベクトル・APIパラメーター・全ての日付ごとの誤差とワースト日付は scripts/compare/ にあります。新しい地平座標の参照を取得する場合だけ python3 -I scripts/compare/fetch-observer.py を実行します。浮動小数点の丸めによるゼロを避けるため、極小の角度にも acos を使いません。Horizons ベクトルは0.1km単位に丸められています。適合テーブルは同じ Horizons を元に作ったものなので、この表はその参照への一致度を示します。全期間の精度、未知の日付での精度、パッケージ全体の優劣はこの少数の点だけでは証明できません。

出典：[Astronomy Engine API](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md)、[solarsystem](https://github.com/IoannisNasios/solarsystem/blob/master/README.md)、[SunCalc](https://github.com/mourner/suncalc/blob/master/README.md)、[Schlyter の日付座標系・暦の範囲](https://stjarnhimlen.se/comp/ppcomp.html)、[Horizons の定義](https://ssd.jpl.nasa.gov/horizons/manual.html)。

### 実行していないもの：README の主張だけ

[Caelis Engine](https://github.com/HermeticaLabs/caelis-engine/blob/main/README.md) は AGPL-3.0 で、VSOP87B と ELP/MPP02-LLR を使うと説明しています。[Pyswisseph](https://github.com/astrorigin/pyswisseph/blob/master/README.rst) は AGPL-3.0 で、JPL DE431 に基づく高精度エフェメリスと説明しています。[ephemeris](https://github.com/hemantgoswami/ephemeris/blob/master/README.md) は Moshier 系の実装と説明し、元の [README](https://github.com/mivion/ephemeris/blob/master/README.md) は GPL-2 を明記しています。これらは2026-11-07に確認した**公開READMEの主張**で、今回の測定値ではありません。どれもインストール・実行していません。各 README にこの表と同じ条件の数値上限はないため、誤差の数値を作って補うことはしません。
`:`
## Compared with other packages

Each package was given the same moments in time, and its direction error was measured against JPL Horizons. The results show **how closely each agrees on this small sample**. They do not guarantee accuracy over a whole date range, and they are not checked against physical observations. Smaller is better. A dash means unsupported or not measured, never zero error.

The wakusei code measured is package.json version ${data.packages.wakusei.version}, **source revision [${data.packages.wakusei.sourceRevision.slice(0,7)}](https://github.com/johnmorrisdotca/wakusei-planets/tree/${data.packages.wakusei.sourceRevision})**, the last commit that changed src/. These results do not cover a later release that has the same version number but a different src/.

### Shared samples from 1950–2050

Over the full range, the largest errors can come from dates a package does not support or from calendar bugs, so start with the dates that all the packages support, from 1950 to 2050-01-01T12:00:00Z. The number of dates depends on the body: 3 for planets, 4 for dwarf planets, 5 for moons and 6 for horizon positions.

${table(modern,limits,false)}

**Astronomy Engine is more accurate for some bodies.** On these dates its maximum error is smaller for the Earth, the geocentric Sun and Io. Over all the reference dates it is smaller only for the Earth and the geocentric Sun, by less than 0.05 arc-second. Wakusei's maximum error is smaller for eight other rows (Pluto and the planets other than the Earth), and for the Moon, Europa, Ganymede and Callisto (and Io over all the dates), though not on every single date. Wakusei is not the smallest package either.

### Geometric positions: all reference dates

All errors are in arcseconds. Planets use 5 dates from 1800 to 2050, dwarf planets 6 from 1900 to 2099, and moons 7 from 1900 to 2100. The geocentric Sun uses the same 5 dates as the Earth. Its vector is the Earth's vector reversed, so its error repeats the Earth's and is not independent evidence. Not every package claims to be valid over all of these years.

${table(geometric,limits,false)}

Planets and dwarfs are heliocentric; moons are relative to their parent (Nix/Hydra to the Pluto-system barycentre); the Sun is geocentric. The reference is geometric J2000 mean ecliptic. For Jupiter to Pluto, the Horizons target is the barycentre of the planet and its moons, not the centre of the planet. The packages do not document which centre they use, which may account for small differences. Distance errors are not compared. Wakusei loads every optional table except tables/vsop (the finer planet series). Astronomy Engine's HelioVector, GeoMoon and JupiterMoons are rotated from J2000 equatorial axes by the fixed obliquity. Python solarsystem uses precession=False; mean ecliptic-of-date directions are rotated to J2000 with IAU 1976 precession and mean obliquity. The error is the angle between the normalized 3D vectors, computed with atan2 for numerical stability, not just the difference in longitude, which would ignore latitude.

† The Python Ceres/Eris values interpret the epoch-based orbital elements as fixed J2000 axes. The public API does not say clearly which frame it uses for these two bodies, so do not treat these figures as a ranking. Interpreting them as ecliptic of date gives full-range maxima of ${alt} arcsec instead. The result JSON has both sets.

The Python package's internal Julian date is two days early at the 1800 sample and one day early at the January 1900 sample. The input date is not corrected. This adds to the large full-range errors, so they do not show the accuracy of its orbit models alone within the years it is meant for. The Python package also has Chiron, but it is not scored because this comparison has no reference data or wakusei result for it.

### Observer Sun/Moon directions: a separate quantity

SunCalc's public API returns apparent directions above the horizon, so it is not included in the geometric planet table. For all the planet and Moon dates together (9 moments), a separate Horizons request gives the apparent azimuth and elevation without atmosphere (AIRLESS) at latitude 35°, longitude −105°, ellipsoidal height 0 m. Only each package's atmospheric refraction is removed, numerically; its own models for parallax, aberration, light time and sidereal time are kept. Positions below the horizon are included. This does not measure the effect of weather or the accuracy of any refraction model.

${table(horizon,limits,false)}

SunCalc 2.1.2's TT−UT polynomial targets approximately 1900–2150; 1800 is outside it. Its full-range values above include extrapolation, so do not quote them as its normal accuracy. The results for 1950–2050 are in the first table. Only directions are tested, so these numbers say nothing about the accuracy of rise and set times, eclipses or phases.

### Size, licences and reproduction

${sizes(data,false)}

For JavaScript packages, every export is bundled as ESM with esbuild 0.25.12, minified, then gzipped at level 9. The wakusei profile includes the optional data used by these rows, /suncalc, and the main entry's SVG/facts API. The Python figure is all the .py source, concatenated in filename order and gzipped, so it cannot be compared directly with a JavaScript bundle. No size includes language runtimes, installation metadata or images. Gzip can vary slightly with Python/Node versions. Sizes were recorded with Node ${data.runtime.node} (zlib ${data.runtime.nodeZlib}) and Python ${data.runtime.python} (zlib ${data.runtime.pythonZlib}). A rerun reproduces the results only when its minified byte counts and code hashes are identical to these. Differences in compressed size are reported but do not count as a failure.

Each package receives the same UTC instant. Wakusei runs its theories in TT; Astronomy Engine uses its own Delta-T model; SunCalc uses its TT−UT polynomial; Python solarsystem uses UT day counts directly in its theory. For past dates, Horizons' UT differs from modern UTC, and the handling of UT1, the Earth's orientation and future Delta T also affects the errors. No input time is adjusted to improve another package's score. The same UTC input does not mean that every package assumes the same TT.

Run from the repository root (Node 24+, Python 3.12+). Only the installation needs network access; the comparison itself uses the reference data in the repository and runs offline.

~~~sh
pnpm install --frozen-lockfile
pnpm --dir scripts/compare install --frozen-lockfile --ignore-scripts
python3 -m venv scripts/compare/.venv
scripts/compare/.venv/bin/python -m pip install --require-hashes --only-binary=:all: --no-deps -r scripts/compare/requirements.txt
node scripts/compare/run.ts
node scripts/compare/run.ts --check
pnpm check
pnpm docs:check
~~~

On Windows use Scripts/python.exe in the virtual environment; set COMPARE_PYTHON to use a specific interpreter. run.ts writes results.json and these English/Japanese sections. --check verifies the stored results and the generated documentation. test/comparison.test.ts recomputes wakusei's column on the same dates without installing third-party comparators; published limits are never raised automatically.

scripts/compare/ contains the reference vectors, request parameters, errors for each date and the worst dates. To download the horizon reference data again, and only that, run python3 -I scripts/compare/fetch-observer.py. Small angles are computed with atan2 rather than acos, which would round them to zero. The geometric Horizons vectors are rounded to 0.1 km. The fitted tables were built from Horizons too, so this measures agreement with the ephemeris they came from. A small sample cannot prove accuracy over a whole range or on other dates, or that one package is better overall.

Sources: [Astronomy Engine API](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md), [solarsystem](https://github.com/IoannisNasios/solarsystem/blob/master/README.md), [SunCalc](https://github.com/mourner/suncalc/blob/master/README.md), [Schlyter’s mean-of-date conventions and calendar range](https://stjarnhimlen.se/comp/ppcomp.html), [Horizons definitions](https://ssd.jpl.nasa.gov/horizons/manual.html).

### Not executed: README claims only

[Caelis Engine](https://github.com/HermeticaLabs/caelis-engine/blob/main/README.md) is AGPL-3.0 and advertises VSOP87B plus ELP/MPP02-LLR. [Pyswisseph](https://github.com/astrorigin/pyswisseph/blob/master/README.rst) is AGPL-3.0 and describes a high-precision ephemeris based on JPL DE431. [ephemeris](https://github.com/hemantgoswami/ephemeris/blob/master/README.md) describes a Moshier-derived implementation; its upstream [README](https://github.com/mivion/ephemeris/blob/master/README.md) declares GPL-2. These are **claims from the publishers' READMEs**, read on 2026-11-07, not measurements from this run. None was installed or run. Their READMEs give no error bounds under these conditions, so they have no scores here.
`;
 return `${START}\n${body.trim()}\n${END}`;
}

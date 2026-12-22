# Roadmap

Plans are subject to review. MODULES-540 tracks the [API conventions](design/api-conventions.md) and the area drafts below. [日本語の設計概要](design/ja.md)

Wakusei-planets owns Solar System bodies and their positions. Chikyu-earth owns Earth places, the local horizon and the artificial satellite catalogue. Use both packages when a page combines their data. Hoshi-stars owns star maps and constellation boundaries.

| Area and draft | Ticket | Status | Accuracy or verification target |
|---|---|---|---|
| [Time](design/time.md) | 538 | UTC, UT1, TAI, GPS, TT, TDB and calendar conversion ship. | Match IERS leap seconds and Horizons time conventions. |
| [Positions](design/positions.md) | 528, 706 | VSOP87B planets, the ELP Moon, fitted tables and both JPL element spans ship. | Hold the body-specific Horizons limits in the [accuracy guide](guides/accuracy.md). |
| [Sky events](design/sky-events.md) | 534, 603, 605, 674, 675 | Event searches and the observing APIs are implemented. Eclipse and Moon card demos are on this branch. | Track each event type against the reference tables in the [sky events guide](guides/sky-events.md). |
| [SunCalc compatibility](design/suncalc.md) | 535, 537 | Both entries ship. Additional suncalc3 calls remain proposals. | Match both angle conventions and preserve the Horizons and USNO checks. |
| [Stars and constellations](design/stars.md) | 539, 734 | Bright-star catalogue and proper motion ship. The Moon card uses hoshi-stars for boundaries and this branch accepts spectral designations for rendering. | Check source-catalogue precision and IAU boundary cases. |
| [Small bodies and fact sheets](design/small-bodies.md) | 529, 673, 1353 | Comets, asteroids, published orbital facts and the scale and birthday features are implemented. A standalone meteor-shower list is planned. | Hold the published Horizons sample limits and credit the source of each fact. |
| [Space view](design/space-view.md) | 518, 816 | Element and controls ship. The dated demos on this branch add current-time playback. | Verify the projection and controls independently of ephemeris accuracy and pass the freeze gate. |
| [Ecliptic ephemeris](design/ephemeris-results.md) | 536 | Apparent positions, nodes, apsides and minor bodies are available. Rates, stations and mean node longitudes are on this branch. | Compare stations and true nodes with Horizons, and mean nodes with the published polynomial. |
| [Interstellar-tools review](design/interstellar-tools.md) | 530 | Catalogue scope and package owners recorded. | Verify every shipped value against its primary source. |
| Astrology | 536 | Separate package, low priority. | Houses and ayanamsa would need their own published reference checks and a name approved by the owner. |

## Package comparison

Unpacked bytes come from the linked npm releases and include all files in those tarballs. The [accuracy guide](guides/accuracy.md#compared-with-other-packages) gives the measured JavaScript gzip sizes and same-fixture results. That guide’s modern sample covers 1950–2050. The [licence survey](design/ephemeris-survey.md) records repository evidence.

| Package | Unpacked bytes | Types and licence | Horizons comparison |
|---|---:|---|---|
| [wakusei-planets 1.0.1](https://registry.npmjs.org/%40johnmorrisdotca%2fwakusei-planets/1.0.1) | 17,233,955 | Built-in declarations, MIT | Modern geometric sample, seven planets plus Earth 0.538–3.839 arcseconds, Moon 0.651 arcseconds. |
| [SunCalc 2.1.2](https://registry.npmjs.org/suncalc/2.1.2) | 57,762 | Built-in declarations, BSD-2-Clause from upstream repository | Measured for observer Sun and Moon directions over nine instants. |
| [Astronomy Engine 2.1.19](https://registry.npmjs.org/astronomy-engine/2.1.19) | 1,838,627 | Built-in declarations, MIT | Same modern geometric sample, the nine planet/dwarf entries 1.149–14.934 arcseconds, Moon 10.497 arcseconds. Its Earth and some satellite samples are closer to Horizons than ours. |
| [Astronomia 4.3.0](https://registry.npmjs.org/astronomia/4.3.0) | 18,984,340 | Built-in declarations, MIT | Same modern geometric sample, eight planets 0.084–2.097 arcseconds, Moon 4.964 arcseconds. |
| [Celestine 0.9.0](https://registry.npmjs.org/celestine/0.9.0) | 2,011,902 | Built-in declarations, MIT | Same modern geometric sample, seven planets 0.435–2.798 arcseconds, Moon 2.356 arcseconds. |
| [Astronomy Bundle core 9.38.0](https://registry.npmjs.org/%40astronomy-bundle%2fcore/9.38.0) | 359,782 | Built-in declarations, MIT in registry metadata | Unmeasured. The inspected core and Moon archives lacked a licence file. Size is for core. |

## Which package should I use?

Use SunCalc for a small Sun and Moon interface when its measured direction errors meet the application’s needs. Astronomy Engine provides a compact all-entry bundle for event searches and powers this package’s optional event entry. On the modern samples, Astronomia’s full VSOP87B gave smaller errors for seven of the eight planets than wakusei-planets, while wakusei-planets gave the smallest lunar error of the measured packages. Use wakusei-planets when the catalogue or visual components are also needed. [Additional benchmark detail](design/positions.md#additional-comparisons)

SunCalc は小規模な太陽・月の計算に向き、Astronomy Engine は現象の時刻を求める機能をコンパクトにまとめています。共通のサンプルでは、Astronomia の完全な VSOP87B は8惑星中7惑星で wakusei-planets より誤差が小さく、月の誤差は wakusei-planets が最小でした。カタログや描画も使う場合は、wakusei-planets の必要な入口だけを選べます。

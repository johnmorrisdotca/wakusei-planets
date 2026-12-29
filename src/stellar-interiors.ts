import { STELLAR_INTERIOR_DATA as data } from "./data/stellar-interior.ts";
import { type InteriorLayer, interiorOf } from "./interior.ts";
import type { InteriorProfile } from "./interior-profile.ts";
import { STAR_SUN, type StarNumbers } from "./star.ts";
import { STELLAR_MODEL_IDS } from "./stellar-model-ids.ts";

type Localized = { en: string; ja: string; fr: string };

export interface StellarExample {
  id: string;
  name: Localized;
  numbers: StarNumbers;
  interior: InteriorProfile;
  layerTemperaturesK?: readonly (readonly [number, number])[];
  /** The number of inner layers shown in a separate magnified detail. */
  detail?: number;
}

const MESA = "https://github.com/MESAHub/mesa/blob/24.08.1/";

function example(id: string, name: Localized, model: { radiusKm: number; temperatureK: number; layerTemperaturesK?: StellarExample["layerTemperaturesK"] }, luminosityClass: StarNumbers["luminosityClass"], path: string, layers: readonly InteriorLayer[], note: Localized, detail?: number): StellarExample {
  return {
    id,
    name,
    numbers: { name: name.en, temperatureK: model.temperatureK, radiusSun: model.radiusKm / 695700, luminosityClass },
    interior: { radiusKm: model.radiusKm, radiusAbout: true, layers, source: { page: MESA + path, read: "2026-11-27" }, note },
    ...(model.layerTemperaturesK === undefined ? {} : { layerTemperaturesK: model.layerTemperaturesK }),
    ...(detail === undefined ? {} : { detail }),
  };
}

const dwarf = example(STELLAR_MODEL_IDS.dwarf, { en: "0.20 M☉ red dwarf", ja: "0.20 太陽質量の赤色矮星", fr: "Naine rouge de 0,20 M☉" }, data.dwarf, "V", "data/star_data/zams_models/zams_z2m2_y28.data", [
  { id: "convective-interior", name: { en: "Convective interior", ja: "対流する内部", fr: "Intérieur convectif" }, madeOf: { en: "well-mixed hydrogen and helium", ja: "よく混ざった水素とヘリウム", fr: "hydrogène et hélium bien mélangés" }, outerKm: data.dwarf.radiusKm, about: false, colour: "#c66c44", flow: true },
], {
  en: "MESA 4afeff1, 0.199526 M☉. Age zero on the main sequence. Initial helium Y = 0.28, heavy elements Z = 0.02.",
  ja: "MESA 4afeff1、0.199526 太陽質量。年齢ゼロの主系列（ZAMS）のモデルです。初期ヘリウム質量分率 Y = 0.28、初期重元素質量分率 Z = 0.02。",
  fr: "MESA 4afeff1, 0,199526 M☉. Séquence principale d'âge zéro (ZAMS). Hélium initial Y = 0,28, éléments lourds Z = 0,02.",
});

const massive = example(STELLAR_MODEL_IDS.massive, { en: "20 M☉ hot main-sequence star", ja: "20 太陽質量の高温主系列星", fr: "Étoile chaude de la séquence principale de 20 M☉" }, data.massive, "V", "star/test_suite/20M_pre_ms_to_core_collapse/standard_zams.mod", [
  { id: "convective-core", name: { en: "Convective core", ja: "対流核", fr: "Noyau convectif" }, madeOf: { en: "hydrogen fuses into helium", ja: "水素が核融合してヘリウムになる", fr: "l'hydrogène fusionne en hélium" }, outerKm: data.massive.coreKm, about: true, colour: "#f6cc76", flow: true },
  { id: "radiative-envelope", name: { en: "Mostly radiative envelope", ja: "主に放射で熱を運ぶ外層", fr: "Enveloppe surtout radiative" }, madeOf: { en: "hydrogen and helium", ja: "水素とヘリウム", fr: "hydrogène et hélium" }, outerKm: data.massive.radiusKm, about: false, colour: "#698fac" },
], {
  en: "MESA c9ff9db, model 441. Mass 20 M☉, age 0.928 million years, initial Z = 0.0142. Thin surface convection zones lie within the envelope.",
  ja: "MESA c9ff9db、モデル 441。質量は 20 太陽質量、年齢は 92.8万年、初期重元素質量分率 Z = 0.0142。外層の表面近くには、薄い対流層がいくつかあります。",
  fr: "MESA c9ff9db, modèle 441. Masse de 20 M☉, âge de 0,928 million d'années, Z initial = 0,0142. De minces zones convectives de surface se trouvent dans l'enveloppe.",
});

const giant = example(STELLAR_MODEL_IDS.giant, { en: "Red giant at helium ignition", ja: "ヘリウム点火が始まる赤色巨星", fr: "Géante rouge à l'allumage de l'hélium" }, data.giant, "III", "star/test_suite/1M_pre_ms_to_wd/standard_start_he_core_flash.mod", [
  { id: "helium-core", name: { en: "Hydrogen-exhausted core", ja: "水素を使い尽くした中心核", fr: "Noyau épuisé en hydrogène" }, madeOf: { en: "mostly helium", ja: "主にヘリウム", fr: "surtout de l'hélium" }, outerKm: data.giant.coreKm, about: true, colour: "#efe0ba" },
  { id: "hydrogen-shell", name: { en: "Hydrogen-burning shell", ja: "水素燃焼殻", fr: "Couche de fusion de l'hydrogène" }, madeOf: { en: "hydrogen fuses into helium", ja: "水素が核融合してヘリウムになる", fr: "l'hydrogène fusionne en hélium" }, outerKm: data.giant.burningShellKm, about: true, colour: "#f29a46" },
  { id: "radiative-region", name: { en: "Radiative region", ja: "放射層", fr: "Zone radiative" }, madeOf: { en: "hydrogen and helium", ja: "水素とヘリウム", fr: "hydrogène et hélium" }, outerKm: data.giant.envelopeBaseKm, about: true, colour: "#936074" },
  { id: "convective-envelope", name: { en: "Convective envelope", ja: "対流外層", fr: "Enveloppe convective" }, madeOf: { en: "hydrogen and helium", ja: "水素とヘリウム", fr: "hydrogène et hélium" }, outerKm: data.giant.envelopeTopKm, about: true, colour: "#b3674a", flow: true },
  { id: "atmosphere", name: { en: "Outer layers", ja: "最外層", fr: "Couches externes" }, madeOf: { en: "hydrogen and helium", ja: "水素とヘリウム", fr: "hydrogène et hélium" }, outerKm: data.giant.radiusKm, about: false, colour: "#88433f" },
], {
  en: "MESA 15121, model 9589. Mass 0.804 M☉ from a 1 M☉ progenitor, age 12.284 billion years, initial Z = 0.02. The hydrogen shell supplies almost all the luminosity at this early onset of helium ignition.",
  ja: "MESA 15121、モデル 9589。初期質量は 1 太陽質量、このモデルの質量は 0.804 太陽質量。年齢は 122.84億年、初期重元素質量分率 Z = 0.02。ヘリウム点火が始まったばかりのこの時点では、光度のほとんどを水素燃焼殻がまかなっています。",
  fr: "MESA 15121, modèle 9589. Masse de 0,804 M☉, issue d'un progéniteur de 1 M☉, âge de 12,284 milliards d'années, Z initial = 0,02. La couche d'hydrogène fournit presque toute la luminosité au début de l'allumage de l'hélium.",
}, 2);

const whiteDwarf = example(STELLAR_MODEL_IDS.whiteDwarf, { en: "0.61 M☉ hot white dwarf", ja: "0.61 太陽質量の高温白色矮星", fr: "Naine blanche chaude de 0,61 M☉" }, data.whiteDwarf, "D", "star/test_suite/wd_cool_0.6M/co_wd_settled.mod", [
  { id: "carbon-oxygen-core", name: { en: "Carbon–oxygen core", ja: "炭素・酸素核", fr: "Noyau de carbone et d'oxygène" }, madeOf: { en: "mostly oxygen and carbon", ja: "主に酸素と炭素", fr: "surtout de l'oxygène et du carbone" }, outerKm: data.whiteDwarf.coreKm, about: true, colour: "#718fa9" },
  { id: "helium-layer", name: { en: "Helium-rich layer", ja: "ヘリウムに富む層", fr: "Couche riche en hélium" }, madeOf: { en: "helium above the C/O mixture", ja: "炭素・酸素の混合物を覆うヘリウム", fr: "hélium au-dessus du mélange C/O" }, outerKm: data.whiteDwarf.heliumOutsideKm, about: true, colour: "#aaa5d0" },
  { id: "hydrogen-layer", name: { en: "Hydrogen-rich envelope", ja: "水素に富む外層", fr: "Enveloppe riche en hydrogène" }, madeOf: { en: "mostly hydrogen", ja: "主に水素", fr: "surtout de l'hydrogène" }, outerKm: data.whiteDwarf.radiusKm, about: false, colour: "#e9d2a8" },
], {
  en: "MESA f3de5e0, model 1406. Mass 0.61132 M☉, age 433 million years from the progenitor calculation, initial Z = 0.02. This snapshot starts the cooling test.",
  ja: "MESA f3de5e0、モデル 1406。質量は 0.61132 太陽質量、前駆星の進化計算の開始から 4.33億年、初期重元素質量分率 Z = 0.02。冷却計算のテストの開始時点の構造です。",
  fr: "MESA f3de5e0, modèle 1406. Masse de 0,61132 M☉, âge de 433 millions d'années depuis le calcul du progéniteur, Z initial = 0,02. Cet instantané marque le début du test de refroidissement.",
});

const sun: StellarExample = {
  id: "Sun",
  name: { en: "Sun", ja: "太陽", fr: "Soleil" },
  numbers: STAR_SUN,
  interior: interiorOf("sun")!,
};

type SolarMassProfile = {
  radiusKm: number;
  temperatureK: number;
  coreKm: number;
  envelopeBaseKm: number;
  layerTemperaturesK: NonNullable<StellarExample["layerTemperaturesK"]>;
};

function solarMassExample(model: SolarMassProfile): StellarExample {
  const layers = sun.interior.layers;
  return example(STELLAR_MODEL_IDS.solarMass, { en: "1 M☉ Sun-like star", ja: "太陽に似た星（1 太陽質量）", fr: "Étoile de type solaire de 1 M☉" }, model, "V", "data/star_data/zams_models/zams_z2m2_y28.data", [
    { ...layers[0]!, outerKm: model.coreKm },
    { ...layers[1]!, outerKm: model.envelopeBaseKm },
    { ...layers[2]!, outerKm: model.radiusKm },
  ], {
    en: "MESA, start of the main sequence. Initial helium Y = 0.28, heavy elements Z = 0.02. The core extends to where the luminosity reaches 95% of its surface value.",
    ja: "MESA の主系列の始まりのモデルです。初期ヘリウム質量分率 Y = 0.28、初期重元素質量分率 Z = 0.02。中心から外へ向かって、光度が表面の値の95%に達する位置までを中心核としています。",
    fr: "MESA, début de la séquence principale. Hélium initial Y = 0,28, éléments lourds Z = 0,02. Le noyau s'étend jusqu'à 95 % de la luminosité de surface.",
  });
}

const { solarMass } = data as typeof data & { solarMass?: SolarMassProfile };
export const STELLAR_EXAMPLES = [dwarf, ...(solarMass === undefined ? [] : [solarMassExample(solarMass)]), giant, massive, whiteDwarf] as const;

/** A model is selected by an explicit name. Spectral class alone does not select an interior. */
export function stellarExample(id: string | null | undefined): StellarExample | undefined {
  if (id === "Sun" || id === "sun") return sun;
  return STELLAR_EXAMPLES.find((model) => model.id === id);
}

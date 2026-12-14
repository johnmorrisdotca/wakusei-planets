/** The French names of the comets whose French differs from the English name, by comet id. A comet not here keeps its English name in French. */
export const COMET_NAMES_FR: Readonly<Record<string, string>> = {
  "churyumov-gerasimenko": "Tchourioumov-Guérassimenko",
};

/** The French names of the meteor showers, by the IAU code the comet records carry. A code not here keeps its English name in French. */
export const SHOWER_NAMES_FR: Readonly<Record<string, string>> = {
  DRA: "Draconides",
  ETA: "Êta Aquarides",
  LEO: "Léonides",
  ORI: "Orionides",
  PER: "Perséides",
  TAU: "Taurides",
  URS: "Ursides",
};

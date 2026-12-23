/**
 * 상황 도식 글자 키 (유체역학 1~5장): 그래프 앞에 놓아 "어떤 상황의 그래프인지"를 먼저 그림으로 보여 줍니다.
 * 그림은 src/components/visual/SceneFluid1.tsx. 도식 이름은 다른 묶음과 겹치지 않게 f1-로 시작합니다.
 */
export const LABELS = {
  // 1장
  "f1-solid-fluid-shear": ["solid", "fluid", "force", "angle", "stop", "keep"],
  "f1-drop-scale": ["small", "large", "l", "weight", "tension"],
  "f1-gas-box": ["cold", "hot", "p", "m", "v"],
  "f1-droplet-half": ["pin", "pout", "sigma", "r"],
  "f1-compress-cylinder": ["liquid", "gas", "dp", "dv"],
  // 2장
  "f1-hydraulic-press": ["f1", "f2", "d1", "d2", "p"],
  "f1-static-element": ["top", "bottom", "w", "dy", "y"],
  "f1-atmosphere": ["z", "p", "p0", "note"],
  "f1-barometer": ["vacuum", "patm", "h", "liquid"],
  "f1-u-manometer": ["a", "oil", "hg", "atm", "h1", "h2"],
  "f1-submerged-plate": ["surface", "plate", "a", "yc", "yr", "fr"],
  "f1-wall-moment": ["surface", "h", "fr", "pivot", "m", "arm"],
  // 3장
  "f1-streamline-two-points": ["p1", "p2", "z1", "z2", "datum", "s"],
  "f1-curved-streamlines": ["center", "u", "p", "r"],
  "f1-orifice-meter": ["q", "p1", "p2", "dp", "plate"],
  "f1-rising-pipe": ["el", "hgl", "datum", "z", "p", "v"],
  "f1-air-stagnation": ["body", "stag", "flow", "p", "note"],
  // 4장
  "f1-corner-flow": ["pt", "x", "y", "wall", "flow"],
  "f1-nozzle-particle": ["u", "particle", "inlet", "x", "l"],
  "f1-cylinder-stagnation": ["cyl", "stag", "flow", "slow", "x"],
  "f1-tank-blowdown": ["tank", "sys", "valve", "mdot", "out"],
  // 5장
  "f1-moving-vane": ["nozzle", "theta", "jet", "rel", "cv", "ucv", "vane"],
  "f1-nozzle-anchor": ["p1", "u2", "fa", "pipe", "nozzle", "flange", "cv"],
  "f1-three-forms": ["kin", "pot", "pres", "u", "dz", "dp", "mass"],
} as const;

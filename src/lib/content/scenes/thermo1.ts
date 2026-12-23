/**
 * 상황 도식 글자 키 (열역학 1~5장): 그래프 앞에 놓아 "어떤 상황의 그래프인지"를 먼저 그림으로 보여 줍니다.
 * 그림은 src/components/visual/SceneThermo1.tsx. 도식 이름은 다른 묶음과 겹치지 않게 t1-로 시작합니다.
 */
export const LABELS = {
  // 1장
  "t1-sample-cube": ["gas", "small", "large"],
  "t1-same-mass": ["water", "air", "note"],
  "t1-gas-piston": ["gas", "s1", "s2", "w", "q"],
  "t1-sensor-dip": ["fluid", "sensor", "q", "reading"],
  // 2장
  "t1-pt-control": ["p", "t", "solid", "liquid", "vapor"],
  "t1-liquid-squeeze": ["p", "liquid", "note"],
  "t1-isotherm-bath": ["gas", "bath", "w", "q"],
  "t1-z-compare": ["ideal", "real", "same", "z"],
  "t1-real-molecules": ["ideal", "real", "note"],
  "t1-pressure-cooker": ["p", "steam", "water", "heat"],
  // 3장
  "t1-sat-mixture": ["vapor", "liquid", "x"],
  "t1-evap-piston": ["vapor", "liquid", "p", "q", "w"],
  "t1-kettle": ["power", "water", "t"],
  // 4장
  "t1-nozzle": ["inlet", "exit", "ui", "ue", "ti", "te"],
  "t1-mixing": ["hot", "cold", "mix", "cv"],
  // 5장
  "t1-cooling-object": ["object", "room", "q", "never"],
  "t1-staged-expansion": ["gas", "once", "gradual"],
  "t1-coupled-engines": ["hot", "cold", "e", "r", "w", "qh", "ql", "qhr", "qlr"],
  "t1-gas-carnot": ["hot", "cold", "gas", "qh", "ql", "w"],
  "t1-temp-gap": ["hot", "cold", "fhot", "fcold", "gap", "engine", "w"],
} as const;

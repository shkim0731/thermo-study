/**
 * 상황 도식 글자 키 (열역학 6~10장): 그래프 앞에 놓아 "어떤 상황의 그래프인지"를 먼저 그림으로 보여 줍니다.
 * 그림은 src/components/visual/SceneThermo2.tsx. 도식 이름은 다른 묶음과 겹치지 않게 짓습니다.
 */
export const LABELS = {
  // 6장
  "t2-two-paths": ["s1", "s2", "a", "c", "qa", "qc"],
  "t2-boiling": ["weight", "vapor", "liquid", "q", "x"],
  "t2-heat-block": ["before", "after", "q", "note"],
  "t2-gas-states": ["s1", "s2", "process", "q", "w"],
  "t2-free-expansion": ["before", "after", "gas", "vacuum", "wall"],
  "t2-heat-flow": ["hot", "cold", "q", "wall"],
  // 7장
  "t2-nozzle-rise": ["in", "out", "dz", "flow", "datum"],
  "t2-compressor": ["device", "in", "out", "w", "q", "cv"],
  "t2-cooler": ["in", "out", "pipe", "q", "surr"],
  "t2-two-stage": ["c1", "c2", "cooler", "w1", "w2", "q", "mid"],
  "t2-pump-compressor": ["pump", "pumpIn", "comp", "compIn", "w1", "w2", "same"],
  "t2-turbine": ["device", "in", "out", "w", "note"],
  // 8장
  "t2-tank-stream": ["tank", "tankNote", "stream", "streamNote", "surr"],
  // 9장
  "t2-reheat-plant": ["boiler", "reheater", "hp", "lp", "condenser", "pump", "qh", "qr", "whp", "wlp", "ql", "wp"],
  "t2-regen-plant": ["boiler", "turbine", "fwh", "condenser", "p1", "p2", "qh", "wt", "ql", "bleed"],
  // 10장
  "t2-ratio-pair": ["comp", "compNote", "piston", "pistonNote", "w"],
  "t2-gas-turbine": ["air", "comp", "burner", "turb", "exhaust", "qin", "wc", "wt"],
  "t2-regen-gt": ["air", "comp", "regen", "burner", "turb", "exhaust", "qin", "wc", "wt"],
  "t2-jet": ["diff", "comp", "burner", "turb", "nozzle", "in", "out", "qin", "shaft", "thrust"],
  "t2-piston-engine": ["tdc", "bdc", "stroke", "vmin", "vmax", "head", "q", "w"],
  "t2-stirling": ["hot", "cold", "regen", "qh", "ql", "note"],
} as const;

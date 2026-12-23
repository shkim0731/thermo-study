/**
 * 상황 도식 글자 키 (유체역학 6~9장): 그래프 앞에 놓아 "어떤 상황의 그래프인지"를 먼저 그림으로 보여 줍니다.
 * 그림은 src/components/visual/SceneFluid2.tsx. 도식 이름은 다른 묶음과 겹치지 않게 f2-로 시작합니다.
 */
export const LABELS = {
  // 6장
  "f2-element-flux": ["inX", "outX", "inY", "outY", "dx", "dy", "deformed"],
  "f2-stream-tube": ["psi1", "psi2", "q", "wide", "narrow"],
  "f2-corner-flow": ["wall", "streamline", "potential", "right"],
  "f2-half-body": ["u", "source", "stag", "b", "width", "body"],
  "f2-cylinder-flow": ["u", "front", "rear", "top", "theta"],
  "f2-pipe-laminar": ["p1", "p2", "r", "R", "umax", "L", "tau"],
  // 7장
  "f2-pipe-dp": ["u", "d", "l", "dp", "fluid"],
  "f2-re-regimes": ["low", "high", "u", "l"],
  "f2-fr-ma": ["channel", "depth", "u", "wave", "gas", "sound", "fr", "ma"],
  "f2-scales": ["u", "l", "p", "g", "t"],
  // 8장
  "f2-dye-pipe": ["laminar", "transition", "turbulent", "dye", "u"],
  "f2-pipe-force": ["p1", "p2", "tau", "r", "l", "cv"],
  "f2-turb-probe": ["probe", "mean", "fluct", "eddy"],
  "f2-rough-pipe": ["smooth", "rough", "eps", "sub", "u"],
  "f2-duct-orifice": ["circle", "square", "flat", "dh", "orifice", "vena", "p1", "p2"],
  // 9장
  "f2-car-drag": ["u", "fd", "area"],
  "f2-plate-regimes": ["low", "high", "u", "l", "viscous"],
  "f2-bl-station": ["u", "x1", "x2", "y", "delta"],
  "f2-plate-shear": ["u", "tau", "fd", "l"],
  "f2-three-bodies": ["normal", "cyl", "parallel", "u"],
  "f2-airfoil-alpha": ["sym", "camber", "u", "alpha", "chord", "lift"],
} as const;

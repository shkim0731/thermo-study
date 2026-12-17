// 열역학 모듈 콘텐츠 데이터 (강의노트 TM.pdf 1~3장 기준)
// 표기는 강의노트를 따릅니다: I·i = (비)내부에너지, H·h = (비)엔탈피, U = 속도.
import type { Module } from "./types";

// 표기는 강의노트를 따릅니다: I·i = (비)내부에너지, H·h = (비)엔탈피, U = 속도.
const r = String.raw;
export const thermo: Module = {
  id: "thermo",
  title: "열역학",
  en: "Thermodynamics",
  textbook: "Borgnakke & Sonntag, Fundamentals of Thermodynamics 10판",
  intro: "에너지가 열과 일로 오가며 물질의 상태를 바꾸는 원리를 배웁니다. 챕터마다 요약, 키워드 맵, 핵심 개념, 확인문제로 구성되어 있습니다.",
  source: "내용은 강의노트(Thermodynamics 1, 1~3장)와 Borgnakke & Sonntag 교재를 바탕으로 정리했습니다. 기호는 강의노트 표기(I, i = 내부에너지)를 따릅니다.",
  chapters: [
    {
      id: "ch1", no: 1, title: "서론과 기본 개념", en: "Introduction",
      lead: "열역학은 열과 일의 형태로 에너지가 전달될 때 물질의 상태가 어떻게 변하는지를 다룹니다. 분석의 출발점은 경계를 정한 계와, 그 계의 상태를 나타내는 압력·온도 같은 성질입니다.",
      summary: [
        "계(system)는 질량·에너지 출입에 따라 고립계, 밀폐계, 개방계로 나뉩니다.",
        "상태는 압력·온도 등에 대해 평형인 계의 조건이고, 과정은 상태 사이의 변화이며, 사이클은 처음 상태로 되돌아오는 과정의 합입니다.",
        "절대압력은 게이지압력과 대기압의 합이고, 대기압은 기압계의 액주 높이로 잽니다.",
        "두 물체가 각각 제3의 물체와 열평형이면 서로도 열평형이다(열역학 제0법칙).",
        "단순 압축성 계의 상태는 두 개의 독립적인 강성적 성질로 완전히 결정됩니다.",
        "성질(온도, 에너지, 엔탈피 등)은 상태함수이고, 일과 열은 경로에 따라 달라지는 경로함수입니다."
      ],
      keywords: [
        { id: "sys", term: "계", en: "System", desc: "분석 대상으로 경계를 정한 부분. 고립계(질량·에너지 출입 없음), 밀폐계(질량 출입 없음, 열·일 출입 있음), 개방계(질량·열·일 모두 출입)." },
        { id: "state", term: "상태", en: "State", desc: "압력·온도 조건에 대해 열역학적 평형에 있는 계의 조건. 성질의 값으로 표현됩니다." },
        { id: "process", term: "과정", en: "Process", desc: "계가 한 상태에서 다른 상태로 변하는 것. 열 또는 일의 전달이 함께 일어납니다." },
        { id: "cycle", term: "사이클", en: "Cycle", desc: "여러 과정을 거친 뒤 계가 처음 상태로 돌아오는 것. 한 사이클 동안 계의 에너지 변화는 0입니다." },
        { id: "pressure", term: "압력", en: "Pressure", desc: r`단위 면적당 작용하는 수직 방향 힘. 절대압력 \(P_{abs}=P_{gauge}+P_{atm}\).` },
        { id: "temp", term: "온도", en: "Temperature", desc: r`뜨겁고 차가운 정도. 미시적으로는 분자의 병진 운동에너지의 척도. \(K = {}^\circ\text{C} + 273.15\).` },
        { id: "zeroth", term: "열역학 제0법칙", en: "Zeroth law", desc: "A와 B, B와 C가 각각 열평형이면 A와 C도 열평형이다. 온도 측정의 근거가 됩니다." },
        { id: "intensive", term: "강성적 성질", en: "Intensive property", desc: "계의 크기(질량)와 무관한 성질. 예: 압력, 온도, 비체적, 밀도." },
        { id: "extensive", term: "종량적 성질", en: "Extensive property", desc: "계의 질량에 비례하는 성질. 예: 체적, 내부에너지, 엔탈피. 질량으로 나누면 비(比)성질(강성적)이 됩니다." },
        { id: "statefn", term: "상태함수", en: "Point function", desc: "처음과 끝 상태만으로 값이 정해지는 양. 온도, 에너지, 엔탈피, 엔트로피 등 모든 성질." },
        { id: "pathfn", term: "경로함수", en: "Path function", desc: r`과정의 경로에 따라 값이 달라지는 양. 일과 열. 미소량은 \(\delta W,\ \delta Q\)로 씁니다.` }
      ],
      map: {
        center: "계와 상태",
        nodes: [
          { k: "sys", x: 0.50, y: 0.14 }, { k: "state", x: 0.50, y: 0.50 },
          { k: "process", x: 0.80, y: 0.36 }, { k: "cycle", x: 0.86, y: 0.70 },
          { k: "pressure", x: 0.18, y: 0.30 }, { k: "temp", x: 0.16, y: 0.62 },
          { k: "zeroth", x: 0.16, y: 0.90 }, { k: "intensive", x: 0.42, y: 0.84 },
          { k: "extensive", x: 0.42, y: 0.98 }, { k: "statefn", x: 0.70, y: 0.88 },
          { k: "pathfn", x: 0.92, y: 0.10 }
        ],
        edges: [
          ["sys", "state", "가 가지는"], ["state", "process", "변화"], ["process", "cycle", "모이면"],
          ["pressure", "state", "결정"], ["temp", "state", "결정"], ["zeroth", "temp", "측정 근거"],
          ["intensive", "state", "2개로 결정"], ["extensive", "intensive", "÷ 질량"],
          ["statefn", "state", "에만 의존"], ["process", "pathfn", "일·열"]
        ]
      },
      sections: [
        { h: "계의 종류", body: r`<p>질량과 에너지(열·일)가 경계를 넘나드는지에 따라 구분합니다.</p>
<ul><li><b>고립계</b>: 질량 출입 없음, 열·일 출입 없음</li><li><b>밀폐계</b>: 질량 출입 없음, 열·일 출입 있음</li><li><b>개방계(검사체적)</b>: 질량·열·일 모두 출입</li></ul>
<p>계에 대한 에너지 보존은 다음과 같습니다(일은 계가 외부에 할 때 양수).</p>
\[\frac{dE_{cv}}{dt}=\frac{E_2-E_1}{\Delta t}=\dot Q_{heat}-\dot W_{work}\]` },
        { h: "압력", body: r`\[P=\lim_{\delta A\to\delta A'}\frac{\delta F_n}{\delta A},\qquad P_{abs}=P_{gauge}+P_{atm}\]
<p>\(1\,\text{Pa}=1\,\text{N/m}^2\), \(1\,\text{bar}=100{,}000\,\text{Pa}\), \(1\,\text{atm}=101{,}325\,\text{Pa}\). 대기압보다 낮은 압력은 게이지압력이 음수입니다.</p>
<p>기압계에서는 \(P_{atm}=\rho g h + P_{vapor}\)이며, 수은의 증기압은 매우 작아 \(P_{atm}\approx\rho g h = 760\,\text{mmHg}\)입니다.</p>` },
        { h: "온도와 열평형", body: r`<p>온도 차이가 있으면 열이 이동하고, 충분한 시간이 지나 순 열흐름이 없어지면 열평형입니다. 섭씨 눈금은 1 atm에서 물의 어는점을 0 ℃, 끓는점을 100 ℃로 정합니다.</p>
\[K = 273.15 + {}^\circ\text{C}\]` },
        { h: "상태함수와 경로함수", body: r`<p>단순 기체계에서 경계가 움직일 때의 일은</p>
\[\delta W = F\,dx = PA\,dL = P\,dV,\qquad W_{1-2}=\int_1^2 P\,dV\]
<p>같은 두 상태 사이라도 경로 A와 B의 P–V 곡선 아래 면적이 다르므로 \(W_{1-2,A}\neq W_{1-2,B}\)입니다. 일과 열은 경로함수, 성질은 상태함수입니다.</p>
\[dE_{cv}=\delta Q-\delta W\]` }
      ],
      questions: [
        { type: "ox", q: "밀폐계(closed system)는 경계를 통해 질량은 출입하지 않지만 열과 일은 출입할 수 있다.", answer: true, explain: "밀폐계는 질량 출입만 없고 열·일 전달은 가능합니다. 셋 다 없는 것은 고립계입니다." },
        { type: "mc", q: "대기압이 101 kPa인 곳에서 게이지압력이 250 kPa인 타이어 내부의 절대압력은?", options: ["149 kPa", "250 kPa", "351 kPa", "101 kPa"], answer: 2, explain: r`\(P_{abs}=P_{gauge}+P_{atm}=250+101=351\,\text{kPa}\).` },
        { type: "ox", q: "일(work)은 처음과 끝 상태만 같으면 경로와 관계없이 같은 값을 갖는다.", answer: false, explain: r`일은 경로함수입니다. \(W=\int P\,dV\)는 P–V 선도에서 경로 아래 면적이므로 경로마다 다릅니다.` },
        { type: "mc", q: "다음 중 강성적 성질(intensive property)이 아닌 것은?", options: ["압력", "온도", "비체적", "체적"], answer: 3, explain: "체적은 질량에 비례하는 종량적 성질입니다. 질량으로 나눈 비체적은 강성적 성질입니다." },
        { type: "ox", q: "A가 B와 열평형이고 B가 C와 열평형이면, A와 C를 접촉시켜도 순 열전달은 없다.", answer: true, explain: "열역학 제0법칙의 내용입니다. 온도계(B)로 온도를 비교할 수 있는 근거가 됩니다." },
        { type: "mc", q: "단순 압축성 계의 상태를 완전히 결정하는 데 필요한 독립적인 강성적 성질의 수는?", options: ["1개", "2개", "3개", "4개"], answer: 1, explain: "단순 압축성 계는 두 개의 독립적인 강성적 성질(예: P와 T, P와 v)로 상태가 정해집니다." },
        { type: "ox", q: "한 사이클을 마친 계의 에너지 변화량은 0이다.", answer: true, explain: r`사이클은 처음 상태로 돌아오므로 상태함수인 에너지의 변화는 0입니다: \(\oint dE = 0\).` }
      ]
    },
    {
      id: "ch2", no: 2, title: "순수물질의 성질", en: "Properties of a pure substance",
      lead: "물처럼 화학 조성이 균일한 순수물질은 압력과 온도에 따라 액체, 증기, 또는 둘이 섞인 포화 혼합물로 존재합니다. 상태를 정하고 물성표에서 값을 읽는 방법이 이후 모든 계산의 바탕이 됩니다.",
      summary: [
        "순수물질은 화학 조성이 균일하고 변하지 않는 물질입니다. 상이 섞여 있어도 순수물질이며, 공기도 화학 변화가 없으면 순수물질로 봅니다.",
        "P–T 상선도에는 삼중점과 임계점이 있고, T–v 선도에서 상태는 압축액, 포화 혼합물, 과열증기로 나뉩니다.",
        "포화 혼합물에서 건도 x는 전체 질량 중 증기의 질량 비율이며, 비체적 등은 v = v_f + x v_fg로 계산합니다.",
        "포화 증기선에서 멀리 떨어진 기체는 이상기체 Pv = RT로 근사할 수 있습니다.",
        "상태는 먼저 포화표(B.1.1, B.1.2)와 비교해 상을 판정한 뒤, 해당 표(B.1.3 과열증기, B.1.4 압축액)에서 값을 읽고 필요하면 선형 보간합니다."
      ],
      keywords: [
        { id: "pure", term: "순수물질", en: "Pure substance", desc: "화학 조성이 균일하고 변하지 않는 물질. 물의 모든 상(액체, 증기, 혼합물)이 해당합니다." },
        { id: "phase", term: "상선도", en: "Phase diagram", desc: "P–T 평면에 고체·액체·증기 영역과 경계(포화선)를 나타낸 그림. 온도를 올리거나 압력을 낮추면 증발합니다." },
        { id: "triple", term: "삼중점", en: "Triple point", desc: "고체·액체·증기가 공존하는 상태. 물은 약 0.01 ℃, 0.6113 kPa." },
        { id: "critical", term: "임계점", en: "Critical point", desc: "포화 액체선과 포화 증기선이 만나는 점. 이보다 높으면 액체와 증기의 구분이 사라집니다. 물은 약 374 ℃, 22.1 MPa." },
        { id: "sat", term: "포화 상태", en: "Saturated state", desc: "주어진 압력에서 상변화가 일어나는 상태. 포화온도 T_sat와 포화압력 P_sat는 일대일로 대응합니다." },
        { id: "compressed", term: "압축액", en: "Compressed (subcooled) liquid", desc: "주어진 압력에서 포화온도보다 낮은 액체(v < v_f). 표 B.1.4." },
        { id: "superheated", term: "과열증기", en: "Superheated vapor", desc: "주어진 압력에서 포화온도보다 높은 증기(v > v_g). 표 B.1.3." },
        { id: "quality", term: "건도", en: "Quality, x", desc: r`포화 혼합물에서 증기 질량의 비율. \(x=m_{vap}/m\), 포화액 x = 0, 포화증기 x = 1.` },
        { id: "ideal", term: "이상기체", en: "Ideal gas", desc: r`분자 간 힘을 무시할 수 있는 기체. \(Pv=RT\), \(R=\bar R/M\), \(\bar R=8.3145\ \text{kJ/kmol}\cdot\text{K}\).` },
        { id: "table", term: "물성표", en: "Property table", desc: "부록 B.1(물): B.1.1 포화(온도 기준), B.1.2 포화(압력 기준), B.1.3 과열증기, B.1.4 압축액, B.1.5 포화 고체-증기." },
        { id: "interp", term: "선형 보간", en: "Interpolation", desc: r`표의 두 값 사이를 직선으로 추정. \(y_3=y_1+(x_3-x_1)\dfrac{y_2-y_1}{x_2-x_1}\).` }
      ],
      map: {
        nodes: [
          { k: "pure", x: 0.50, y: 0.10 }, { k: "phase", x: 0.22, y: 0.30 },
          { k: "triple", x: 0.10, y: 0.58 }, { k: "critical", x: 0.30, y: 0.62 },
          { k: "sat", x: 0.56, y: 0.44 }, { k: "compressed", x: 0.36, y: 0.88 },
          { k: "superheated", x: 0.86, y: 0.50 }, { k: "quality", x: 0.62, y: 0.76 },
          { k: "ideal", x: 0.88, y: 0.18 }, { k: "table", x: 0.86, y: 0.86 },
          { k: "interp", x: 0.62, y: 0.98 }
        ],
        edges: [
          ["pure", "phase", "상 구분"], ["phase", "triple", ""], ["phase", "critical", ""],
          ["phase", "sat", "경계선"], ["sat", "compressed", "T < T_sat"], ["sat", "superheated", "T > T_sat"],
          ["sat", "quality", "혼합 비율"], ["superheated", "ideal", "P↓ T↑ 근사"],
          ["quality", "table", "v_f, v_g"], ["superheated", "table", "B.1.3"], ["table", "interp", "표 사이 값"]
        ]
      },
      sections: [
        { h: "순수물질과 상", body: r`<p>액체와 증기 사이의 경계는 두 방법으로 넘습니다. 온도를 올리면(끓는점) 증발하고, 압력을 낮춰도 증발합니다. 빨래가 낮은 온도에서 마르는 것은 물-공기 혼합물이라 순수물질의 상변화와는 다릅니다.</p>
<p>T–v 선도에서 정압선을 따라가면 압축액 → 포화액(x = 0) → 포화 혼합물 → 포화증기(x = 1) → 과열증기 순서로 지납니다.</p>` },
        { h: "건도와 포화 혼합물의 성질", body: r`\[x=\frac{m_{vap}}{m}=\frac{m_{vap}}{m_{vap}+m_{liq}},\qquad 0\le x\le 1\]
\[v=(1-x)\,v_f+x\,v_g=v_f+x\,v_{fg},\qquad v_{fg}=v_g-v_f\]
<p>내부에너지, 엔탈피, 엔트로피도 같은 방식입니다: \(i=i_f+x\,i_{fg}\), \(h=h_f+x\,h_{fg}\), \(s=s_f+x\,s_{fg}\).</p>` },
        { h: "이상기체", body: r`\[Pv=RT,\qquad PV=mRT,\qquad R=\frac{\bar R}{M},\quad \bar R=8.3145\ \frac{\text{kJ}}{\text{kmol}\cdot\text{K}}\]
<p>분자 간 상호작용이 없다고 보는 근사로, 포화 증기선에서 멀리 떨어진(저압·고온) 기체에서 잘 맞습니다. 공기의 \(R=0.287\ \text{kJ/kg}\cdot\text{K}\).</p>` },
        { h: "물성표로 상태 정하기", body: r`<ol><li><b>상 판정</b>: 주어진 P(또는 T)에서 포화표의 \(v_f, v_g\) 또는 \(T_{sat}\)와 비교합니다.<br>\(v\lt v_f\) 또는 \(T\lt T_{sat}\) → 압축액(B.1.4), \(v_f\lt v\lt v_g\) → 포화 혼합물(B.1.1/B.1.2), \(v\gt v_g\) 또는 \(T\gt T_{sat}\) → 과열증기(B.1.3)</li>
<li><b>보간</b>: 표의 두 값 사이에 있으면 선형 보간합니다.</li></ol>
\[y_3=y_1+(x_3-x_1)\,\frac{y_2-y_1}{x_2-x_1}\]
<p>예) 2 MPa에서 \(v_f=0.001177\), \(v_g=0.09963\ \text{m}^3/\text{kg}\)이고 \(v=0.04495\)이면 포화 혼합물이며 \(x=\dfrac{0.04495-0.001177}{0.09963-0.001177}\approx0.45\), \(T=T_{sat}=212.42\ {}^\circ\text{C}\).</p>` }
      ],
      questions: [
        { type: "ox", q: "물-증기 혼합물은 두 상이 섞여 있으므로 순수물질이 아니다.", answer: false, explain: "화학 조성이 균일하면 상이 섞여 있어도 순수물질입니다. 반면 물-공기 혼합물은 순수물질이 아닙니다." },
        { type: "mc", q: "포화 혼합물에서 건도 x의 정의는?", options: ["액체 질량 / 증기 질량", "증기 질량 / 전체 질량", "증기 체적 / 전체 체적", "액체 질량 / 전체 질량"], answer: 1, explain: r`\(x=m_{vap}/m\)입니다. 체적비가 아니라 질량비라는 점에 유의합니다.` },
        { type: "mc", q: "1 MPa(포화온도 179.91 ℃)에서 190 ℃인 물의 상태는?", options: ["압축액", "포화 혼합물", "과열증기", "고체"], answer: 2, explain: "주어진 압력에서 포화온도보다 높으므로 과열증기이며, 표 B.1.3에서 값을 읽습니다." },
        { type: "mc", q: "10 MPa에서 v_f = 0.001452 m³/kg일 때, v = 0.00104 m³/kg인 물의 상태는?", options: ["압축액", "포화액", "포화 혼합물", "과열증기"], answer: 0, explain: r`\(v\lt v_f\)이므로 압축액입니다. 표 B.1.4에서 보간하면 약 101 ℃입니다.` },
        { type: "ox", q: "임계점보다 높은 압력에서는 액체와 증기를 구분하는 뚜렷한 상변화가 없다.", answer: true, explain: "임계점에서 포화 액체선과 포화 증기선이 만나고, 그 위에서는 액체-증기 구분이 사라집니다." },
        { type: "mc", q: "어떤 압력에서 v_f = 0.001, v_g = 0.201 m³/kg이다. 건도 0.5인 혼합물의 비체적은?", options: ["0.100 m³/kg", "0.101 m³/kg", "0.201 m³/kg", "0.050 m³/kg"], answer: 1, explain: r`\(v=v_f+x(v_g-v_f)=0.001+0.5\times0.200=0.101\ \text{m}^3/\text{kg}\).` },
        { type: "ox", q: "이상기체 식 Pv = RT는 포화 증기선 가까이의 증기에서 가장 정확하다.", answer: false, explain: "이상기체 근사는 포화 증기선에서 멀리 떨어진 저압·고온 영역에서 잘 맞고, 포화선 근처에서는 오차가 큽니다." }
      ]
    },
    {
      id: "ch3", no: 3, title: "열역학 제1법칙과 에너지", en: "First law and energy",
      lead: "제1법칙은 에너지 보존입니다. 계의 에너지 변화는 들어온 열에서 계가 한 일을 뺀 값과 같습니다. 일과 열을 계산하는 방법, 그리고 엔탈피와 비열이라는 편리한 성질을 함께 배웁니다.",
      summary: [
        "계의 총에너지는 내부에너지, 운동에너지, 위치에너지의 합이며, 변화량은 열 전달에서 일을 뺀 값입니다: E₂ − E₁ = Q₁₋₂ − W₁₋₂.",
        "사이클에서는 에너지 변화가 0이므로 순 열전달과 순 일이 같습니다.",
        "경계 이동 일은 W = ∫P dV이며, 폴리트로픽 과정 PVⁿ = C에서 n에 따라 정압·등온·정적 과정이 됩니다.",
        "열은 온도 차로 전달되는 에너지이며 전도, 대류, 복사의 세 방식이 있습니다. Q = 0이면 단열 과정입니다.",
        "엔탈피 H ≡ I + PV를 쓰면 정압 과정의 열전달이 Q₁₋₂ = H₂ − H₁로 간단해집니다.",
        "정적비열 C_v와 정압비열 C_p는 온도 변화에 따른 내부에너지·엔탈피 변화를 나타내며, 이상기체에서는 C_p0 = C_v0 + R입니다."
      ],
      keywords: [
        { id: "first", term: "열역학 제1법칙", en: "First law", desc: r`에너지 보존. \(E_2-E_1=Q_{1-2}-W_{1-2}\), 사이클에서는 \(\oint\delta Q=\oint\delta W\).` },
        { id: "energy", term: "총에너지", en: "Total energy", desc: r`\(E=m(i+ke+pe)=mi+\tfrac12 mU^2+mgz\). 내부·운동·위치에너지의 합(U는 속도).` },
        { id: "work", term: "일", en: "Work", desc: r`힘이 변위를 따라 전달하는 에너지. \(\delta W=F\,dx\). 계가 외부에 일을 하면 양수.` },
        { id: "bwork", term: "경계 이동 일", en: "Boundary work", desc: r`준평형 과정에서 경계가 움직일 때의 일. \(W_{1-2}=\int_1^2 P\,dV\), P–V 선도 아래 면적.` },
        { id: "poly", term: "폴리트로픽 과정", en: "Polytropic process", desc: r`\(PV^n=C\). n = 0 정압, n = 1 등온(이상기체), n = ∞ 정적.` },
        { id: "heat", term: "열", en: "Heat", desc: "온도 차에 의해 경계를 넘어 전달되는 에너지. Q = 0이면 단열 과정." },
        { id: "mech", term: "열전달 방식", en: "Heat transfer modes", desc: r`전도 \(\dot Q=-kA\,dT/dx\), 대류 \(\dot Q=hA\Delta T\), 복사 \(\dot Q=\varepsilon\sigma A(T_H^4-T_L^4)\).` },
        { id: "internal", term: "내부에너지", en: "Internal energy", desc: r`물질 내부 분자의 에너지. 총량 I, 비내부에너지 i (교재 표기 U, u).` },
        { id: "enthalpy", term: "엔탈피", en: "Enthalpy", desc: r`\(H\equiv I+PV\), \(h\equiv i+Pv\). 정압 과정에서 \(Q_{1-2}=H_2-H_1\).` },
        { id: "cv", term: "정적비열", en: "Cv", desc: r`\(C_v=(\partial i/\partial T)_v\). 체적 일정 시 단위 질량을 1도 올리는 데 필요한 열.` },
        { id: "cp", term: "정압비열", en: "Cp", desc: r`\(C_p=(\partial h/\partial T)_p\). 이상기체에서 \(C_{p0}=C_{v0}+R\).` }
      ],
      map: {
        nodes: [
          { k: "first", x: 0.50, y: 0.12 }, { k: "energy", x: 0.18, y: 0.26 },
          { k: "internal", x: 0.14, y: 0.58 }, { k: "enthalpy", x: 0.34, y: 0.80 },
          { k: "work", x: 0.56, y: 0.44 }, { k: "bwork", x: 0.60, y: 0.74 },
          { k: "poly", x: 0.66, y: 0.98 }, { k: "heat", x: 0.86, y: 0.30 },
          { k: "mech", x: 0.88, y: 0.62 }, { k: "cv", x: 0.10, y: 0.92 },
          { k: "cp", x: 0.36, y: 1.0 }
        ],
        edges: [
          ["first", "energy", "ΔE"], ["first", "work", "− W"], ["first", "heat", "+ Q"],
          ["energy", "internal", "주된 항"], ["internal", "enthalpy", "+ PV"],
          ["work", "bwork", "∫P dV"], ["bwork", "poly", "PVⁿ = C"], ["heat", "mech", "전도·대류·복사"],
          ["internal", "cv", "∂i/∂T"], ["enthalpy", "cp", "∂h/∂T"]
        ]
      },
      sections: [
        { h: "에너지 방정식", body: r`\[E=mi+\tfrac12 mU^2+mgz\]
\[\frac{dE_{cv}}{dt}=\dot Q_{heat}-\dot W_{work}\quad\Rightarrow\quad E_2-E_1=Q_{1-2}-W_{1-2}\]
<p>사이클에서는 \(\oint dE=0\)이므로 \(\oint\delta Q=\oint\delta W\)입니다. 열역학 문제에서는 보통 운동·위치에너지 변화를 무시해 \(I_2-I_1=Q_{1-2}-W_{1-2}\)로 씁니다.</p>` },
        { h: "경계 이동 일과 폴리트로픽 과정", body: r`\[W_{1-2}=\int_1^2 P\,dV,\qquad PV^n=C\]
<table class="eq"><tr><th>n</th><th>과정</th><th>일</th></tr>
<tr><td>0</td><td>정압</td><td>\(P(V_2-V_1)\)</td></tr>
<tr><td>1</td><td>등온(이상기체)</td><td>\(P_1V_1\ln\dfrac{V_2}{V_1}\)</td></tr>
<tr><td>n ≠ 1</td><td>폴리트로픽</td><td>\(\dfrac{P_2V_2-P_1V_1}{1-n}\)</td></tr>
<tr><td>∞</td><td>정적</td><td>0</td></tr></table>
<p>피스톤에 선형 스프링이 달려 압력이 체적에 대해 직선으로 변하면 \(W_{1-2}=\tfrac12(P_1+P_2)(V_2-V_1)\)입니다.</p>` },
        { h: "열과 열전달 방식", body: r`<p>\(Q=mq\). 열은 매질과 운동 여부에 따라 세 가지로 전달됩니다.</p>
\[\underbrace{\dot Q=-kA\frac{dT}{dx}}_{\text{전도}}\qquad\underbrace{\dot Q=hA\,\Delta T}_{\text{대류}}\qquad\underbrace{\dot Q=\varepsilon\sigma A\,(T_H^4-T_L^4)}_{\text{복사}}\]
<p>자세한 내용은 열전달 모듈에서 다룹니다.</p>` },
        { h: "엔탈피", body: r`<p>정압 과정에서 \(W_{1-2}=P(V_2-V_1)\)이므로</p>
\[Q_{1-2}=(I_2+P_2V_2)-(I_1+P_1V_1)=H_2-H_1,\qquad H\equiv I+PV,\ \ h\equiv i+Pv\]` },
        { h: "비열", body: r`\[C_v=\left(\frac{\partial i}{\partial T}\right)_v,\qquad C_p=\left(\frac{\partial h}{\partial T}\right)_p\]
<p><b>액체·고체</b>(거의 비압축성): \(dh\approx di\approx C\,dT\), \(C_v\approx C_p\).</p>
<p><b>이상기체</b>: i와 h가 온도만의 함수이며 \(h=i+RT\)에서 \(C_{p0}=C_{v0}+R\). 공기는 \(C_{v0}=0.717\), \(C_{p0}=1.004\ \text{kJ/kg}\cdot\text{K}\).</p>
<p>예) 공기 3 kg을 300 kPa 정압에서 27 ℃ → 600 K로 가열: \(W=P(V_2-V_1)=258.2\ \text{kJ}\), \(Q=mC_{v0}\Delta T+W\approx903.5\ \text{kJ}\).</p>` }
      ],
      questions: [
        { type: "ox", q: "사이클 과정에서는 계가 받은 순 열량과 계가 한 순 일이 같다.", answer: true, explain: r`사이클에서 \(\oint dE=0\)이므로 \(\oint\delta Q=\oint\delta W\)입니다.` },
        { type: "mc", q: "폴리트로픽 과정 PVⁿ = C에서 n = 1이고 작동유체가 이상기체이면 어떤 과정인가?", options: ["정압 과정", "등온 과정", "정적 과정", "단열 과정"], answer: 1, explain: "PV = mRT = 일정이므로 온도가 일정한 등온 과정입니다. n = 0은 정압, n = ∞는 정적입니다." },
        { type: "mc", q: "강체 용기(체적 일정) 안의 기체를 가열할 때 경계 이동 일은?", options: ["P·V", "0", "Q와 같다", "mRT"], answer: 1, explain: r`\(dV=0\)이므로 \(W=\int P\,dV=0\)이고, 가한 열은 모두 내부에너지 증가로 갑니다.` },
        { type: "ox", q: "정압 과정에서 밀폐계가 받은 열은 엔탈피 변화와 같다.", answer: true, explain: r`\(Q_{1-2}=I_2-I_1+P(V_2-V_1)=H_2-H_1\) (운동·위치에너지 무시).` },
        { type: "mc", q: "매질 없이 전자기파로 전달되는 열전달 방식은?", options: ["전도", "대류", "복사", "증발"], answer: 2, explain: r`복사는 매질이 필요 없으며 \(\dot Q=\varepsilon\sigma A(T_H^4-T_L^4)\)로 나타냅니다.` },
        { type: "mc", q: "공기를 이상기체로 볼 때 R = 0.287, C_v0 = 0.717 kJ/kg·K이다. C_p0는?", options: ["0.430 kJ/kg·K", "0.717 kJ/kg·K", "1.004 kJ/kg·K", "1.400 kJ/kg·K"], answer: 2, explain: r`\(C_{p0}=C_{v0}+R=0.717+0.287=1.004\ \text{kJ/kg}\cdot\text{K}\).` },
        { type: "mc", q: "7 MPa의 공기가 n = 1.5인 폴리트로픽 과정으로 체적이 8배가 될 때 최종 압력은 약?", options: ["875 kPa", "309 kPa", "2475 kPa", "110 kPa"], answer: 1, explain: r`\(P_2=P_1(V_1/V_2)^{n}=7000\times(1/8)^{1.5}\approx309\ \text{kPa}\).` },
        { type: "ox", q: "비압축성에 가까운 액체에서는 정적비열과 정압비열이 거의 같다.", answer: true, explain: r`\(dh=di+d(Pv)\approx di\)이므로 \(C_v\approx C_p\approx C\)입니다.` }
      ]
    }
  ]
};

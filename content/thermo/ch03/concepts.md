## 에너지 방정식

$$E=mi+\tfrac12 mU^2+mgz$$

$$\frac{dE_{cv}}{dt}=\dot Q_{heat}-\dot W_{work}\quad\Rightarrow\quad E_2-E_1=Q_{1-2}-W_{1-2}$$

사이클에서는 $\oint dE=0$이므로 $\oint\delta Q=\oint\delta W$입니다. 열역학 문제에서는 보통 운동·위치에너지 변화를 무시해 $I_2-I_1=Q_{1-2}-W_{1-2}$로 씁니다.

## 경계 이동 일과 폴리트로픽 과정

$$W_{1-2}=\int_1^2 P\,dV,\qquad PV^n=C$$

| n | 과정 | 일 |
| --- | --- | --- |
| 0 | 정압 | $P(V_2-V_1)$ |
| 1 | 등온(이상기체) | $P_1V_1\ln\dfrac{V_2}{V_1}$ |
| n ≠ 1 | 폴리트로픽 | $\dfrac{P_2V_2-P_1V_1}{1-n}$ |
| ∞ | 정적 | 0 |

피스톤에 선형 스프링이 달려 압력이 체적에 대해 직선으로 변하면 $W_{1-2}=\tfrac12(P_1+P_2)(V_2-V_1)$입니다.

## 열과 열전달 방식

$Q=mq$. 열은 매질과 운동 여부에 따라 세 가지로 전달됩니다.

$$\underbrace{\dot Q=-kA\frac{dT}{dx}}_{\text{전도}}\qquad\underbrace{\dot Q=hA\,\Delta T}_{\text{대류}}\qquad\underbrace{\dot Q=\varepsilon\sigma A\,(T_H^4-T_L^4)}_{\text{복사}}$$

자세한 내용은 열전달 모듈에서 다룹니다.

## 엔탈피

정압 과정에서 $W_{1-2}=P(V_2-V_1)$이므로

$$Q_{1-2}=(I_2+P_2V_2)-(I_1+P_1V_1)=H_2-H_1,\qquad H\equiv I+PV,\ \ h\equiv i+Pv$$

## 비열

$$C_v=\left(\frac{\partial i}{\partial T}\right)_v,\qquad C_p=\left(\frac{\partial h}{\partial T}\right)_p$$

**액체·고체**(거의 비압축성): $dh\approx di\approx C\,dT$, $C_v\approx C_p$.

**이상기체**: i와 h가 온도만의 함수이며 $h=i+RT$에서 $C_{p0}=C_{v0}+R$. 공기는 $C_{v0}=0.717$, $C_{p0}=1.004\ \text{kJ/kg}\cdot\text{K}$.

예) 공기 3 kg을 300 kPa 정압에서 27 ℃ → 600 K로 가열: $W=P(V_2-V_1)=258.2\ \text{kJ}$, $Q=mC_{v0}\Delta T+W\approx903.5\ \text{kJ}$.

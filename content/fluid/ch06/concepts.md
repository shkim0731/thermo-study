## 유체 요소의 운동과 와도

- **왜 필요한가**: 5장의 검사체적은 경계에서 드나드는 양의 합만 알려 줌 → 유동장 **모든 점**의 속도 $\vec U(x,y,z,t)$를 구하려면 검사체적을 한 점으로 줄인 **유체 요소**에 $ma=\sum F$를 써야 함
  - 그 첫걸음: 요소가 어떻게 움직이고 찌그러지는지를 속도 기울기로 나타내기
- 요소의 운동 = 아래 네 가지의 합

| 운동 | 원인이 되는 속도 기울기 | 바뀌는 것 |
| --- | --- | --- |
| 병진 | 없음(속도 자체) | 위치 |
| 선형 변형 | $\partial u/\partial x$, $\partial v/\partial y$, $\partial w/\partial z$ | 길이·체적 |
| 회전 | $\partial v/\partial x-\partial u/\partial y$ | 방향 |
| 각 변형 | $\partial v/\partial x+\partial u/\partial y$ | 모양(모서리 각) |

- **체적 팽창률**: 단위 체적당 체적 변화율 = 선형 변형의 합

$$\frac{1}{\delta V}\frac{d(\delta V)}{dt}=\frac{\partial u}{\partial x}+\frac{\partial v}{\partial y}+\frac{\partial w}{\partial z}=\nabla\cdot\vec U$$

- **회전**: 서로 수직인 두 변이 도는 각속도의 평균(반시계 방향 +)
  - $x$ 방향 변: $\partial v/\partial x$ (반시계), $y$ 방향 변: $\partial u/\partial y$ (시계)

$$\omega_z=\frac12\left(\frac{\partial v}{\partial x}-\frac{\partial u}{\partial y}\right),\qquad\vec\omega=\frac12\,\nabla\times\vec U$$

- **와도**: $\vec\zeta=2\vec\omega=\nabla\times\vec U$
  - $\nabla\times\vec U=0$ → **비회전 유동** → 뒤에서 퍼텐셜 유동으로 이어짐
- **각변형률**: $\dot\gamma=\partial v/\partial x+\partial u/\partial y$ → 점성 전단응력의 원인($\tau=\mu\dot\gamma$)
  - 두 변이 같은 크기로 반대로 돌면 각 변형만, 같은 방향으로 돌면 회전만
- 글자 구별: 속도의 $z$ 성분 $w$ ↔ 각속도 $\omega$

## 미분형 연속 방정식

- **큰 그림에서의 자리**: $ma=\sum F$보다 먼저 지켜야 할 조건이 질량 보존 → 속도장이 될 수 있는 함수를 걸러 냄
  - 미지수 $u,v,w,P$ 4개 ↔ 식 4개(연속 1 + 운동 방정식 3)
- 방법: 5장의 질량 보존을 미소 육면체 $\delta x\,\delta y\,\delta z$에 적용, 중심값에서 1차 근사(테일러 급수)로 양쪽 면의 값을 씀
  - $x$ 방향 순유출 = $\dfrac{\partial(\rho u)}{\partial x}\,\delta x\,\delta y\,\delta z$ ($y$, $z$ 방향도 같은 꼴)
- 쌓이는 율 = 유입 − 유출 → **미분형 연속 방정식**

$$\frac{\partial\rho}{\partial t}+\frac{\partial(\rho u)}{\partial x}+\frac{\partial(\rho v)}{\partial y}+\frac{\partial(\rho w)}{\partial z}=0$$

- 벡터 꼴: $\dfrac{\partial\rho}{\partial t}+\nabla\cdot(\rho\vec U)=0$

| 조건 | 식 |
| --- | --- |
| 일반(비정상·압축성) | $\partial\rho/\partial t+\nabla\cdot(\rho\vec U)=0$ |
| 정상 | $\nabla\cdot(\rho\vec U)=0$ |
| 비압축성($\rho$ 일정, 정상·비정상 모두) | $\nabla\cdot\vec U=0$ |

- **비압축성의 뜻**: $\nabla\cdot\vec U$ = 체적 팽창률 = 0
  - 한 방향으로 늘어나면 다른 방향으로 그만큼 줄어야 함
  - 예: 2차원에서 $u=ax$ → $\partial v/\partial y=-a$ → $v=-ay$ (+ $x$만의 함수)
- 원통좌표(비압축성): 속도 성분 $u_r,u_\theta,u_z$

$$\frac1r\frac{\partial(ru_r)}{\partial r}+\frac1r\frac{\partial u_\theta}{\partial\theta}+\frac{\partial u_z}{\partial z}=0$$

## 유동함수

- **왜 필요한가**: 가장 단순한 유동(정상·비압축성·2차원)에서는 미지수 $u$, $v$ 둘을 함수 하나 $\psi(x,y)$로 바꿀 수 있음 → 속도장 찾기가 한결 쉬워짐
- **유동함수** $\psi$의 정의

$$u=\frac{\partial\psi}{\partial y},\qquad v=-\frac{\partial\psi}{\partial x}$$

- 성질 ① **연속 방정식을 저절로 만족**
  - $\dfrac{\partial u}{\partial x}+\dfrac{\partial v}{\partial y}=\dfrac{\partial^2\psi}{\partial x\,\partial y}-\dfrac{\partial^2\psi}{\partial y\,\partial x}=0$
- 성질 ② **$\psi$ = 일정인 선이 유선**
  - $d\psi=-v\,dx+u\,dy=0$ → $\dfrac{dy}{dx}=\dfrac{v}{u}$ (속도 벡터에 접하는 선, 4장의 유선 정의)
- 성질 ③ **두 유선 사이의 유량 = $\psi$ 값의 차**

$$q=\psi_2-\psi_1\quad(\text{단위 깊이당 체적유량, m}^2/\text{s})$$

- 유선을 넘는 흐름은 없음 → 두 유선 사이는 관처럼 유량 일정
  - 유선 간격이 좁은 곳 = 속도가 빠른 곳
- 구하는 법: $u=\partial\psi/\partial y$를 $y$로 적분 → $x$만의 함수 $f(x)$를 $v=-\partial\psi/\partial x$로 결정
  - 예: $u=ax$, $v=-ay$ → $\psi=axy$ (유선은 쌍곡선 $xy$ = 일정)
- 원통좌표: $u_r=\dfrac1r\dfrac{\partial\psi}{\partial\theta}$, $u_\theta=-\dfrac{\partial\psi}{\partial r}$
- 한계: 2차원 비압축성 유동에서만 정의 → 점성이 있어도 쓸 수 있음(비회전 조건은 필요 없음)

## 응력과 운동 방정식

- **큰 그림에서의 자리**: 이제 $ma=\sum F$의 힘 쪽 → 미소 요소에 $\delta\vec F=\delta m\,\dfrac{D\vec U}{Dt}$ (가속도는 4장의 물질도함수)
- 요소에 작용하는 힘 = **체적력** + **표면력**
  - 체적력: 중력 $\delta m\,\vec g$
  - 표면력 = 응력 × 면적 → 수직응력 $\sigma$(면에 수직), 전단응력 $\tau$(면을 따라)
- **응력의 아래첨자**: 첫째 = 작용하는 면(그 면에 수직인 축), 둘째 = 힘의 방향
  - $\sigma_{xx}$: $x$ 면에 수직, $\tau_{yx}$: $y$ 면에서 $x$ 방향
- 순 표면력은 **마주 보는 면의 응력 차**에서 나옴(응력이 균일하면 0)

$$\delta F_{sx}=\left(\frac{\partial\sigma_{xx}}{\partial x}+\frac{\partial\tau_{yx}}{\partial y}+\frac{\partial\tau_{zx}}{\partial z}\right)\delta x\,\delta y\,\delta z$$

- **미분형 운동 방정식**($x$ 방향, $y$·$z$도 같은 꼴)

$$\rho g_x+\frac{\partial\sigma_{xx}}{\partial x}+\frac{\partial\tau_{yx}}{\partial y}+\frac{\partial\tau_{zx}}{\partial z}=\rho\left(\frac{\partial u}{\partial t}+u\frac{\partial u}{\partial x}+v\frac{\partial u}{\partial y}+w\frac{\partial u}{\partial z}\right)$$

- 어떤 유체에도 성립하지만 응력이 미지수 → 응력을 속도·압력으로 나타내는 관계가 필요
  - 우변의 $u\,\partial u/\partial x$ 같은 항 때문에 **비선형** 연립 편미분방정식
- **비점성 유동**: $\mu=0$으로 보면 전단응력 = 0, 수직응력 = 압력(방향과 무관, 누르는 쪽이 −)
  - $\tau=0$, $\sigma_{xx}=\sigma_{yy}=\sigma_{zz}=-P$
- **오일러 방정식**: $ma=F_{\text{압력}}+F_{\text{중력}}$ (점성력을 버림)

$$\rho\left(\frac{\partial\vec U}{\partial t}+(\vec U\cdot\nabla)\vec U\right)=-\nabla P+\rho\vec g$$

- 2장($\vec U=0$)이면 $0=-\nabla P+\rho\vec g$ → 정수압 식으로 되돌아감
- 연속 + 오일러로 $\vec U$, $P$를 구하면 되지만 비선형이라 **여전히 풀기 어려움** → 가정을 하나 더

## 비회전 유동과 속도 퍼텐셜

- **큰 그림에서의 자리**: 버리는 힘·조건이 늘수록 풀 수 있는 범위는 좁아지지만 식은 쉬워짐

| 유동 | 지배 방정식 | 더한 가정 |
| --- | --- | --- |
| 실제 유동 | 나비에–스토크스 | (뉴턴 유체) |
| 비점성 유동 | 오일러 | $\mu=0$ |
| 퍼텐셜 유동 | $\nabla^2\phi=0$ | + 비회전·비압축성 |
| 베르누이 식 | $P+\tfrac12\rho U^2+\rho gz$ = 일정 | + 정상 |

- 포함관계: 실제 유동 ⊃ 비점성 유동 ⊃ 퍼텐셜 유동 ⊃ 베르누이 식
- **비회전 유동**: $\vec\omega=0$ ↔ $\vec\zeta=\nabla\times\vec U=0$ ↔ $\dfrac{\partial v}{\partial x}=\dfrac{\partial u}{\partial y}$ (다른 성분도 같은 꼴)
  - 벽에서 먼 곳의 균일한 흐름처럼 점성의 영향이 닿지 않는 영역(경계층·후류 밖)
- **속도 퍼텐셜** $\phi$: 속도를 스칼라 함수의 기울기로 둠

$$\vec U=\nabla\phi\quad\Rightarrow\quad u=\frac{\partial\phi}{\partial x},\quad v=\frac{\partial\phi}{\partial y},\quad w=\frac{\partial\phi}{\partial z}$$

- 비회전 조건은 저절로 만족: $\dfrac{\partial v}{\partial x}-\dfrac{\partial u}{\partial y}=\dfrac{\partial^2\phi}{\partial x\,\partial y}-\dfrac{\partial^2\phi}{\partial y\,\partial x}=0$
- 비압축성 연속 방정식 $\nabla\cdot\vec U=0$은 따로 만족시켜야 함 → **라플라스 방정식**

$$\nabla^2\phi=\frac{\partial^2\phi}{\partial x^2}+\frac{\partial^2\phi}{\partial y^2}+\frac{\partial^2\phi}{\partial z^2}=0$$

- 2차원 비회전·비압축성 유동에서는 $\psi$도 $\nabla^2\psi=0$을 만족
- **$\phi$와 $\psi$의 관계**: $u=\dfrac{\partial\phi}{\partial x}=\dfrac{\partial\psi}{\partial y}$, $v=\dfrac{\partial\phi}{\partial y}=-\dfrac{\partial\psi}{\partial x}$
  - 등퍼텐셜선의 기울기 $-u/v$ × 유선의 기울기 $v/u$ = $-1$ → **항상 직교**
  - 예: $\phi=x^2-y^2$ → $u=2x$, $v=-2y$ → $\psi=2xy$
- 원통좌표: $u_r=\dfrac{\partial\phi}{\partial r}=\dfrac1r\dfrac{\partial\psi}{\partial\theta}$, $u_\theta=\dfrac1r\dfrac{\partial\phi}{\partial\theta}=-\dfrac{\partial\psi}{\partial r}$
- 푸는 순서: $\phi$(또는 $\psi$) → 속도장 → 베르누이 식으로 압력(비회전이면 유선이 달라도 같은 상수)

## 기본 퍼텐셜 유동

- **왜 필요한가**: 라플라스 방정식의 단순한 해 몇 개가 복잡한 유동을 쌓는 벽돌이 됨
- 네 가지 기본 유동($r,\theta$는 원점 기준 극좌표, $x=r\cos\theta$, $y=r\sin\theta$)

| 유동 | 속도 | $\phi$ | $\psi$ |
| --- | --- | --- | --- |
| 균일류 | $u=U_0$, $v=0$ | $U_0x$ | $U_0y$ |
| 용출·흡입 | $u_r=\dfrac{m}{2\pi r}$, $u_\theta=0$ | $\dfrac{m}{2\pi}\ln r$ | $\dfrac{m}{2\pi}\theta$ |
| 자유 와류 | $u_r=0$, $u_\theta=\dfrac{\Gamma}{2\pi r}$ | $\dfrac{\Gamma}{2\pi}\theta$ | $-\dfrac{\Gamma}{2\pi}\ln r$ |
| 더블릿 | $u_r=-\dfrac{K\cos\theta}{r^2}$, $u_\theta=-\dfrac{K\sin\theta}{r^2}$ | $\dfrac{K\cos\theta}{r}$ | $-\dfrac{K\sin\theta}{r}$ |

- **용출(source)·흡입(sink)**: 한 점에서 사방으로 퍼지거나 모이는 흐름
  - 용출 세기 $m$ = 단위 깊이당 체적유량(m²/s), $m>0$ 용출, $m<0$ 흡입
  - 질량 보존: $(2\pi r)\,u_r=m$ → 속도는 $1/r$로 줄어듦
- **자유 와류**: 유선이 동심원, 속도는 $1/r$ (배수구 주위의 흐름)
  - 세기는 **순환** $\Gamma=\oint\vec U\cdot d\vec s$ (중심을 감싸는 닫힌 곡선), 반시계 방향 +
  - 원을 그리며 돌지만 요소 자체는 돌지 않음 → 중심 밖에서 와도 0 (**비회전**)
- 비교: **강제 와류** $u_\theta=\Omega r$ (통째로 도는 강체 회전) → 와도 $2\Omega$ → 회전 유동, 퍼텐셜 유동이 아님
- **더블릿**: 세기가 같은 용출과 흡입을 한없이 가까이 붙인 것
  - 간격 $2a\to0$, 세기 $m\to\infty$, $K=ma/\pi$는 일정하게 유지
  - 유선은 원점에서 $x$축에 접하는 원들 → 균일류와 더하면 원기둥이 됨
- 원점($r=0$)은 속도가 무한대인 특이점 → 유동 영역에서 빼고 씀

## 중첩과 반무한체

- **왜 가능한가**: 미분방정식의 성격이 다름

| 방정식 | 차수 | 선형성 |
| --- | --- | --- |
| 오일러 | 1계 편미분 | 비선형 |
| 나비에–스토크스 | 2계 편미분 | 비선형 |
| 라플라스 $\nabla^2\phi=0$ | 2계 편미분 | **선형** |

- **중첩**: $\nabla^2\phi_1=0$, $\nabla^2\phi_2=0$이면 $\phi_3=\phi_1+\phi_2$도 해 ($\psi$도 같음)
  - 속도는 두 유동의 벡터 합, 압력은 더할 수 없음(베르누이 식으로 따로 계산)
- **유선 = 고체 경계**: 비점성 유동은 벽에서 미끄러져도 되므로 유선을 넘는 흐름만 없으면 됨 → 어떤 유선이든 고체 벽으로 바꿔 볼 수 있음
- **반무한체** = 균일류 + 용출

$$\psi=U_0r\sin\theta+\frac{m}{2\pi}\theta,\qquad\phi=U_0r\cos\theta+\frac{m}{2\pi}\ln r$$

$$u_r=U_0\cos\theta+\frac{m}{2\pi r},\qquad u_\theta=-U_0\sin\theta$$

- **정체점**: 용출의 바깥 속도와 균일류가 비기는 곳, $\theta=\pi$, $r=b$

$$b=\frac{m}{2\pi U_0}$$

- 정체점을 지나는 유선 $\psi=m/2=\pi bU_0$ → 물체 표면

$$r=\frac{b\,(\pi-\theta)}{\sin\theta}$$

- 물체 모양: 앞이 둥글고 뒤로 끝없이 이어짐, 반폭은 $\pi b$에 가까워짐(용출 유량 $m$ = $U_0\times2\pi b$)
- 속도 크기 → 베르누이 식으로 압력

$$U^2=U_0^2\left(1+\frac{2b}{r}\cos\theta+\frac{b^2}{r^2}\right),\qquad P_0+\tfrac12\rho U_0^2=P+\tfrac12\rho U^2$$

- 다른 조합: 균일류 + 용출 + 흡입 = 닫힌 타원꼴 물체(랭킨 오벌), 간격을 0으로 줄이면 원기둥

## 원기둥 둘레 유동과 달랑베르 역설

- **큰 그림에서의 자리**: 속도장 → 항력·양력으로 가는 첫 시도 → 그리고 퍼텐셜 유동의 한계
- **원기둥** = 균일류 + 더블릿, $r=a$에서 $\psi=0$이 되도록 $K=U_0a^2$

$$\psi=U_0r\left(1-\frac{a^2}{r^2}\right)\sin\theta,\qquad\phi=U_0r\left(1+\frac{a^2}{r^2}\right)\cos\theta$$

$$u_r=U_0\left(1-\frac{a^2}{r^2}\right)\cos\theta,\qquad u_\theta=-U_0\left(1+\frac{a^2}{r^2}\right)\sin\theta$$

- 표면($r=a$): $u_r=0$, $u_{\theta s}=-2U_0\sin\theta$
  - 앞뒤($\theta=\pi,0$)는 정체점, 위아래($\theta=\pm\pi/2$)는 $2U_0$로 가장 빠름
- 표면 압력(베르누이 식, 중력 무시)

$$\frac{P_s-P_0}{\tfrac12\rho U_0^2}=1-4\sin^2\theta$$

- 압력 분포가 앞뒤·위아래 대칭 → 표면 압력을 적분한 힘

$$F_x=-\int_0^{2\pi}P_s\cos\theta\,a\,d\theta=0,\qquad F_y=-\int_0^{2\pi}P_s\sin\theta\,a\,d\theta=0$$

- **달랑베르 역설**: 비점성 이론으로는 흐름 속 물체의 항력이 0 ↔ 실제로는 항력이 있음
  - 실제: 점성 때문에 경계층이 생기고 뒤쪽에서 박리 → 뒤쪽 압력이 회복되지 않음(9장)
  - 결론: 항력을 구하려면 버렸던 **점성력**을 되살려야 함 → 나비에–스토크스 방정식
- **회전하는 원기둥** = 균일류 + 더블릿 + 자유 와류(순환 $\Gamma$)

$$u_{\theta s}=-2U_0\sin\theta+\frac{\Gamma}{2\pi a},\qquad\sin\theta_{stag}=\frac{\Gamma}{4\pi U_0a}$$

- 정체점이 한쪽으로 쏠려 위아래 **비대칭** → 흐름에 수직인 힘(양력, 단위 길이당)

$$F_y=-\rho U_0\Gamma,\qquad F_x=0$$

- 부호: 반시계 방향 순환($\Gamma>0$)이면 아래로, 시계 방향이면 위로 → 회전하는 공이 휘는 **매그너스 효과**, 날개 양력의 바탕

## 나비에–스토크스 방정식

- **큰 그림에서의 자리**: $ma=F_{\text{압력}}+F_{\text{점성}}+F_{\text{중력}}$의 세 힘을 모두 살린 식 → 과목의 정점
- 필요한 것: 운동 방정식의 응력을 속도 기울기로 잇는 관계(**뉴턴 유체**, 비압축성)

$$\sigma_{xx}=-P+2\mu\frac{\partial u}{\partial x},\qquad\tau_{yx}=\mu\left(\frac{\partial u}{\partial y}+\frac{\partial v}{\partial x}\right),\qquad\tau_{zx}=\mu\left(\frac{\partial u}{\partial z}+\frac{\partial w}{\partial x}\right)$$

- 전단응력 = $\mu$ × 각변형률(1장 $\tau=\mu\,du/dy$의 일반 꼴), 수직응력 = 압력 + 선형 변형에 따른 점성 응력
- 운동 방정식에 대입하고 $\nabla\cdot\vec U=0$으로 정리 → **나비에–스토크스 방정식**

$$\rho\left(\frac{\partial\vec U}{\partial t}+(\vec U\cdot\nabla)\vec U\right)=-\nabla P+\rho\vec g+\mu\nabla^2\vec U$$

- $x$ 성분

$$\rho\left(\frac{\partial u}{\partial t}+u\frac{\partial u}{\partial x}+v\frac{\partial u}{\partial y}+w\frac{\partial u}{\partial z}\right)=-\frac{\partial P}{\partial x}+\rho g_x+\mu\left(\frac{\partial^2u}{\partial x^2}+\frac{\partial^2u}{\partial y^2}+\frac{\partial^2u}{\partial z^2}\right)$$

| 항 | 뜻 | 버린 장 |
| --- | --- | --- |
| $\rho\,D\vec U/Dt$ | 질량 × 가속도(단위 체적당) | 2장($\vec U=0$) |
| $-\nabla P$ | 압력 힘 | — |
| $\rho\vec g$ | 중력 | — |
| $\mu\nabla^2\vec U$ | 점성력 | 2·3장, 오일러·퍼텐셜 유동 |

- 성격: **2계·비선형·편미분** 방정식 → 연속 방정식과 함께 미지수 $u,v,w,P$ 4개
  - 점성 항이 2계 도함수 → 벽에서 **점착 조건**(유체 속도 = 벽 속도)까지 줄 수 있음
- 해 구하기는 어려움: 해가 있는가, 하나뿐인가, **안정한가**
  - 안정성을 가르는 수: 레이놀즈 수 $Re=\rho UL_c/\mu$ ($L_c$ = 대표 길이, 7장)
  - 낮은 $Re$(느림·작음·끈끈함) → 층류(안정) ↔ 높은 $Re$ → 난류(8장)
- **엄밀해**가 가능한 경우: 층류·정상 + 단순한 형상 → 비선형 항이 사라짐
  - 그 밖: 수학적 근사, 또는 잘게 나눠 수치로 푸는 전산유체역학(CFD)

## 평행 평판 사이의 층류

- **큰 그림에서의 자리**: N–S 방정식 → 속도장 → 유량·압력강하를 처음부터 끝까지 구해 보는 첫 엄밀해
- 가정: 정상, 층류, $x$ 방향으로만 흐름($v=w=0$), 판이 넓어 $\partial u/\partial z=0$
  - 연속 방정식 → $\partial u/\partial x=0$ → $u=u(y)$ (완전 발달) → 가속도 항이 모두 0
- 남는 N–S 방정식($y$가 위쪽)

$$0=-\frac{\partial P}{\partial x}+\mu\frac{d^2u}{dy^2},\qquad0=-\frac{\partial P}{\partial y}-\rho g,\qquad0=-\frac{\partial P}{\partial z}$$

- $y$ 식: 단면 안에서는 정수압 분포 → $\partial P/\partial x$는 $x$만의 함수이고 $u$는 $y$만의 함수이므로 **$\partial P/\partial x$ = 일정**
- **고정된 두 평판**(간격 $2h$, $y$는 중심에서): 경계조건 $u(\pm h)=0$

$$u=\frac{1}{2\mu}\frac{\partial P}{\partial x}\left(y^2-h^2\right),\qquad u_{max}=-\frac{h^2}{2\mu}\frac{\partial P}{\partial x}$$

- 흐름 방향으로 압력이 낮아져야($\partial P/\partial x<0$) $u>0$, 포물선 분포
- 단위 폭당 유량 $q$, 길이 $L$ 구간의 압력강하 $\Delta P=-(\partial P/\partial x)L$

$$q=\int_{-h}^{h}u\,dy=\frac{2h^3\Delta P}{3\mu L},\qquad U_{ave}=\frac{q}{2h}=\frac{h^2\Delta P}{3\mu L}=\frac23u_{max}$$

- 읽는 법: $\Delta P=\dfrac{3\mu qL}{2h^3}$ → 유량·점성·길이에 비례, 간격의 세제곱에 반비례
- **쿠에트 유동**(간격 $b$, 아래 판 고정, 위 판이 $U_0$로 움직임, $y$는 아래 판에서): $u(0)=0$, $u(b)=U_0$

$$u=U_0\frac{y}{b}+\frac{1}{2\mu}\frac{\partial P}{\partial x}\left(y^2-by\right)$$

- 압력 기울기가 없으면 직선 분포 $u=U_0y/b$ → 전단응력 $\tau=\mu U_0/b$가 어디서나 같음(1장의 점성 실험)
- 일반 꼴 = 판이 끄는 직선 분포 + 압력이 미는 포물선 분포(식이 선형이 되어 더할 수 있음)
  - 무차원 꼴: $\dfrac{u}{U_0}=\dfrac yb+G\,\dfrac yb\left(1-\dfrac yb\right)$, $G=-\dfrac{b^2}{2\mu U_0}\dfrac{\partial P}{\partial x}$
  - $G<-1$(충분히 큰 역압력 기울기)이면 아래 판 근처에서 **역류**

## 원관 속의 층류

- **큰 그림에서의 자리**: 관 안의 속도장 → 압력손실. 8장 관 유동의 출발점이 되는 엄밀해(**푸아죄유 유동**)
- 가정: 정상, 층류, 축 방향으로만 흐름($u_r=u_\theta=0$), 축대칭, 완전 발달($\partial u_z/\partial z=0$) → $u_z=u_z(r)$
- 원통좌표의 N–S 방정식에서 남는 $z$ 성분(관이 수평이거나 압력에 정수압을 포함)

$$0=-\frac{\partial P}{\partial z}+\mu\,\frac1r\frac{d}{dr}\left(r\frac{du_z}{dr}\right)$$

- 두 번 적분: $u_z=\dfrac{1}{4\mu}\dfrac{\partial P}{\partial z}r^2+C_1\ln r+C_2$
  - 경계조건: 중심 $r=0$에서 유한 → $C_1=0$, 벽 $r=R$에서 $u_z=0$(점착 조건)

$$u_z=\frac{1}{4\mu}\frac{\partial P}{\partial z}\left(r^2-R^2\right)=u_{max}\left(1-\frac{r^2}{R^2}\right)$$

- 유량: $Q=\displaystyle\int_0^R u_z\,2\pi r\,dr$, 길이 $L$ 구간의 압력강하 $\Delta P=-(\partial P/\partial z)L$

$$Q=\frac{\pi R^4\Delta P}{8\mu L}\quad\Longleftrightarrow\quad\Delta P=\frac{8\mu LQ}{\pi R^4}$$

- 평균·최대 속도

$$U_{ave}=\frac{Q}{\pi R^2}=\frac{R^2\Delta P}{8\mu L},\qquad u_{max}=\frac{R^2\Delta P}{4\mu L}=2\,U_{ave}$$

- 읽는 법: $\Delta P\propto\mu LQ/R^4$ → 같은 유량에서 반지름이 절반이면 압력강하 16배
- 벽면 전단응력: $\tau_w=\mu\left|\dfrac{du_z}{dr}\right|_{r=R}=\dfrac{R\,\Delta P}{2L}=\dfrac{4\mu U_{ave}}{R}$
  - 힘의 평형으로 확인: 압력 힘 $\Delta P\,\pi R^2$ = 벽 마찰력 $\tau_w\,2\pi RL$ (가속도 0)

| | 고정 평판(간격 $2h$) | 원관(반지름 $R$) |
| --- | --- | --- |
| 속도 분포 | $u_{max}(1-y^2/h^2)$ | $u_{max}(1-r^2/R^2)$ |
| $U_{ave}/u_{max}$ | $2/3$ | $1/2$ |
| 압력강하 | $\propto 1/h^3$ | $\propto 1/R^4$ |

- 한계: 층류일 때만 성립(대략 $Re<2000$ 남짓) → 난류는 해석해가 없어 실험과 마찰계수로 다룸(7·8장)

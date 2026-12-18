/** 열역학 모듈 히어로 그림: 피스톤-실린더 계 (열 Q 유입, 일 W 출력) */
export default function ThermoArt() {
  return (
    <svg viewBox="0 0 440 400" aria-hidden="true" style={{ colorScheme: "dark" }}>
      <defs>
        <linearGradient id="gas" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#f0a072" />
          <stop offset="1" stopColor="#7fb4dd" />
        </linearGradient>
        <linearGradient id="steel" x1="0" x2="1">
          <stop offset="0" stopColor="#9fb3c4" />
          <stop offset=".5" stopColor="#e6eef4" />
          <stop offset="1" stopColor="#8ea3b5" />
        </linearGradient>
        <linearGradient id="fire" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e2552d" />
          <stop offset="1" stopColor="#ffc15e" />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="372" rx="150" ry="12" fill="#0b2233" opacity=".6" />
      {/* 실린더 벽 */}
      <rect x="110" y="70" width="14" height="250" fill="url(#steel)" />
      <rect x="276" y="70" width="14" height="250" fill="url(#steel)" />
      <rect x="110" y="318" width="180" height="14" fill="url(#steel)" />
      {/* 기체 */}
      <rect x="124" y="170" width="152" height="148" fill="url(#gas)" opacity=".9" />
      <g fill="#fff" opacity=".75">
        <circle cx="150" cy="290" r="4" />
        <circle cx="190" cy="250" r="3" />
        <circle cx="240" cy="280" r="4" />
        <circle cx="215" cy="205" r="3" />
        <circle cx="160" cy="215" r="3" />
        <circle cx="255" cy="230" r="3" />
        <circle cx="185" cy="300" r="3" />
      </g>
      {/* 스톱 */}
      <rect x="124" y="104" width="14" height="8" className="fill-on-deep-mute" />
      <rect x="262" y="104" width="14" height="8" className="fill-on-deep-mute" />
      {/* 피스톤 */}
      <rect x="124" y="148" width="152" height="22" rx="2" fill="url(#steel)" />
      <rect x="193" y="40" width="14" height="108" fill="url(#steel)" />
      <rect x="160" y="26" width="80" height="16" rx="3" fill="#cfdbe5" />
      {/* 일 화살표 */}
      <path d="M330 170 V70" className="fill-none stroke-k-equation" strokeWidth="4" />
      <path d="M320 82 L330 62 L340 82 Z" className="fill-k-equation" />
      <text x="346" y="110" className="fill-k-equation" fontSize="26" fontWeight="700" fontStyle="italic">
        W
      </text>
      <text x="346" y="134" fill="#c9d8e4" fontSize="14">
        일 (경계 이동)
      </text>
      {/* 불꽃 */}
      <path d="M175 368 C168 352 182 344 178 330 C192 340 196 352 190 368 Z" fill="url(#fire)" />
      <path d="M200 368 C190 348 206 336 202 316 C222 334 222 352 214 368 Z" fill="url(#fire)" />
      <path d="M226 368 C220 354 232 346 230 334 C242 344 244 356 238 368 Z" fill="url(#fire)" />
      <path d="M70 360 C70 330 100 336 104 320" className="fill-none stroke-hot" strokeWidth="4" />
      <path d="M96 316 L112 314 L104 330 Z" className="fill-hot" />
      <text x="36" y="350" className="fill-hot" fontSize="26" fontWeight="700" fontStyle="italic">
        Q
      </text>
      <text x="20" y="376" fill="#c9d8e4" fontSize="14">
        열 전달
      </text>
      {/* 라벨 */}
      <text x="200" y="248" fill="#13344d" fontSize="16" fontWeight="700" textAnchor="middle">
        기체 (계)
      </text>
      <text x="200" y="268" fill="#13344d" fontSize="14" textAnchor="middle">
        P, T, v
      </text>
      <text x="300" y="112" fill="#c9d8e4" fontSize="13">
        스톱
      </text>
      <text x="20" y="40" fill="#fff" fontSize="18" fontStyle="italic">
        E₂ − E₁ = Q − W
      </text>
    </svg>
  );
}

import React from 'react';

export type ModuleVisualKey =
  | 'home-visit'
  | 'me'
  | 'unsafe-products'
  | 'evidence'
  | 'evaluation'
  | 'criteria'
  | 'analytics';

interface ModuleCardVisualProps {
  variant: ModuleVisualKey;
}

export default function ModuleCardVisual({ variant }: ModuleCardVisualProps) {
  switch (variant) {
    case 'home-visit':
      return (
        <svg
          viewBox="0 0 320 156"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full object-cover select-none"
          aria-hidden="true"
        >
          {/* Subtle Concentric Depth Rings */}
          <circle cx="160" cy="86" r="108" stroke="white" strokeOpacity="0.14" strokeWidth="1.5" />
          <circle cx="160" cy="86" r="76" stroke="white" strokeOpacity="0.18" strokeWidth="1.5" />
          <circle cx="160" cy="86" r="44" stroke="white" strokeOpacity="0.12" strokeWidth="1.5" />

          {/* Back Layered Card */}
          <rect
            x="66"
            y="62"
            width="188"
            height="68"
            rx="14"
            fill="white"
            fillOpacity="0.45"
          />

          {/* Main Floating SOAP Card */}
          <g filter="url(#shadow-hv)">
            <rect x="48" y="38" width="224" height="78" rx="14" fill="white" />
          </g>

          {/* Home + Medical Cross Badge */}
          <rect x="64" y="54" width="38" height="38" rx="10" fill="#CCFBF1" />
          <path
            d="M74 73.5L83 66L92 73.5V84C92 84.8 91.3 85.5 90.5 85.5H75.5C74.7 85.5 74 84.8 74 84V73.5Z"
            fill="#0D9488"
          />
          <path d="M83 72.5V79.5M79.5 76H86.5" stroke="white" strokeWidth="2.2" strokeLinecap="round" />

          {/* Simulated Content Lines */}
          <rect x="112" y="57" width="84" height="8" rx="4" fill="#0F172A" />
          <rect x="112" y="71" width="112" height="6" rx="3" fill="#CBD5E1" />
          <rect x="112" y="83" width="68" height="6" rx="3" fill="#99F6E4" />

          {/* Check Circle */}
          <circle cx="248" cy="77" r="12" fill="#14B8A6" />
          <path
            d="M243 77L246.5 80.5L253.5 73.5"
            stroke="white"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Floating Tag Top-Left */}
          <g filter="url(#shadow-hv-sm)">
            <rect x="34" y="20" width="82" height="22" rx="11" fill="#0F766E" />
            <text
              x="75"
              y="34.5"
              textAnchor="middle"
              fill="white"
              fontSize="10"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              INHOMESSS
            </text>
          </g>

          {/* Floating Tag Bottom-Right */}
          <g filter="url(#shadow-hv-sm)">
            <rect x="198" y="106" width="82" height="22" rx="11" fill="#0F172A" />
            <text
              x="239"
              y="120.5"
              textAnchor="middle"
              fill="#5EEAD4"
              fontSize="10"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              SOAP Ready
            </text>
          </g>

          <defs>
            <filter id="shadow-hv" x="34" y="28" width="252" height="106" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#042F2E" floodOpacity="0.22" />
            </filter>
            <filter id="shadow-hv-sm" x="26" y="16" width="264" height="124" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#042F2E" floodOpacity="0.2" />
            </filter>
          </defs>
        </svg>
      );

    case 'me':
      return (
        <svg
          viewBox="0 0 320 156"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full object-cover select-none"
          aria-hidden="true"
        >
          <circle cx="160" cy="84" r="110" stroke="white" strokeOpacity="0.14" strokeWidth="1.5" />
          <circle cx="160" cy="84" r="74" stroke="white" strokeOpacity="0.18" strokeWidth="1.5" />

          {/* Back Sheet */}
          <rect x="64" y="60" width="192" height="72" rx="14" fill="white" fillOpacity="0.4" />

          {/* Main Incident Report Card */}
          <g filter="url(#shadow-me)">
            <rect x="46" y="34" width="228" height="86" rx="14" fill="white" />
          </g>

          {/* Alert Shield Icon */}
          <rect x="62" y="50" width="38" height="38" rx="10" fill="#FFE4E6" />
          <circle cx="81" cy="69" r="11" stroke="#E11D48" strokeWidth="2.4" />
          <path d="M81 63.5V70" stroke="#E11D48" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="81" cy="74.5" r="1.4" fill="#E11D48" />

          {/* Severity Scale Pills A–I */}
          <rect x="112" y="50" width="104" height="8" rx="4" fill="#0F172A" />
          <rect x="112" y="66" width="24" height="18" rx="6" fill="#DCFCE7" />
          <text x="124" y="78.5" textAnchor="middle" fill="#15803D" fontSize="10" fontWeight="700" fontFamily="sans-serif">
            A-B
          </text>
          <rect x="142" y="66" width="28" height="18" rx="6" fill="#FEF3C7" />
          <text x="156" y="78.5" textAnchor="middle" fill="#B45309" fontSize="10" fontWeight="700" fontFamily="sans-serif">
            C-D
          </text>
          <rect x="176" y="66" width="30" height="18" rx="6" fill="#FFE4E6" />
          <text x="191" y="78.5" textAnchor="middle" fill="#BE123C" fontSize="10" fontWeight="700" fontFamily="sans-serif">
            E-I
          </text>

          {/* Mini 4-step bar */}
          <rect x="62" y="98" width="44" height="6" rx="3" fill="#FDA4AF" />
          <rect x="112" y="98" width="44" height="6" rx="3" fill="#FB7185" />
          <rect x="162" y="98" width="44" height="6" rx="3" fill="#F43F5E" />
          <rect x="212" y="98" width="44" height="6" rx="3" fill="#E11D48" />

          {/* Floating Tag */}
          <g filter="url(#shadow-me-sm)">
            <rect x="192" y="20" width="90" height="22" rx="11" fill="#881337" />
            <text
              x="237"
              y="34.5"
              textAnchor="middle"
              fill="white"
              fontSize="10"
              fontWeight="700"
              fontFamily="sans-serif"
            >
              NCC MERP
            </text>
          </g>

          <defs>
            <filter id="shadow-me" x="32" y="24" width="256" height="114" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#4C0519" floodOpacity="0.24" />
            </filter>
            <filter id="shadow-me-sm" x="184" y="16" width="106" height="38" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#4C0519" floodOpacity="0.22" />
            </filter>
          </defs>
        </svg>
      );

    case 'unsafe-products':
      return (
        <svg
          viewBox="0 0 320 156"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full object-cover select-none"
          aria-hidden="true"
        >
          <circle cx="160" cy="84" r="108" stroke="white" strokeOpacity="0.18" strokeWidth="1.5" />
          <circle cx="160" cy="84" r="72" stroke="white" strokeOpacity="0.22" strokeWidth="1.5" />

          {/* Main Inspection Card */}
          <g filter="url(#shadow-up)">
            <rect x="52" y="38" width="216" height="82" rx="14" fill="white" />
          </g>

          {/* 3D-Style Capsule Illustration */}
          <g transform="translate(74, 58) rotate(-25 22 22)">
            <rect x="2" y="10" width="44" height="22" rx="11" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
            <path d="M24 10H35C41.0751 10 46 14.9249 46 21C46 27.0751 41.0751 32 35 32H24V10Z" fill="#F59E0B" />
            <path d="M11 16H19" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
          </g>

          {/* Test Kit Lines */}
          <rect x="134" y="54" width="96" height="8" rx="4" fill="#0F172A" />
          <rect x="134" y="69" width="114" height="6" rx="3" fill="#CBD5E1" />
          <rect x="134" y="83" width="60" height="16" rx="8" fill="#FEF3C7" />
          <text x="164" y="94" textAnchor="middle" fill="#B45309" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
            Test Kit
          </text>
          <rect x="200" y="83" width="48" height="16" rx="8" fill="#DCFCE7" />
          <text x="224" y="94" textAnchor="middle" fill="#15803D" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
            คบส.
          </text>

          {/* Floating Magnifier / Alert Pill */}
          <g filter="url(#shadow-up-sm)">
            <rect x="34" y="22" width="84" height="22" rx="11" fill="#78350F" />
            <text x="76" y="36.5" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="700" fontFamily="sans-serif">
              Steroid Scan
            </text>
          </g>

          <defs>
            <filter id="shadow-up" x="38" y="28" width="244" height="110" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#78350F" floodOpacity="0.24" />
            </filter>
            <filter id="shadow-up-sm" x="26" y="18" width="100" height="38" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#78350F" floodOpacity="0.22" />
            </filter>
          </defs>
        </svg>
      );

    case 'evidence':
      return (
        <svg
          viewBox="0 0 320 156"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full object-cover select-none"
          aria-hidden="true"
        >
          <circle cx="160" cy="86" r="108" stroke="white" strokeOpacity="0.16" strokeWidth="1.5" />
          <circle cx="160" cy="86" r="74" stroke="white" strokeOpacity="0.2" strokeWidth="1.5" />

          {/* Back Folder Tab */}
          <path
            d="M72 42C72 37.5817 75.5817 34 80 34H126L138 46H240C244.418 46 248 49.5817 248 54V116C248 120.418 244.418 124 240 124H80C75.5817 124 72 120.418 72 116V42Z"
            fill="#E0F2FE"
          />

          {/* Main Floating Checklist Document */}
          <g filter="url(#shadow-ev)">
            <rect x="60" y="50" width="200" height="76" rx="13" fill="white" />
          </g>

          {/* Checklist Rows */}
          <circle cx="82" cy="70" r="8" fill="#0EA5E9" />
          <path d="M78.5 70L81 72.5L85.5 68" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="98" y="66" width="110" height="7" rx="3.5" fill="#0F172A" />

          <circle cx="82" cy="91" r="8" fill="#10B981" />
          <path d="M78.5 91L81 93.5L85.5 89" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="98" y="87" width="88" height="7" rx="3.5" fill="#94A3B8" />

          <circle cx="82" cy="110" r="6" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.8" />
          <rect x="98" y="107" width="124" height="6" rx="3" fill="#CBD5E1" />

          {/* Floating Drive Link Pill */}
          <g filter="url(#shadow-ev-sm)">
            <rect x="196" y="26" width="88" height="22" rx="11" fill="#0369A1" />
            <text x="240" y="40.5" textAnchor="middle" fill="white" fontSize="10" fontWeight="700" fontFamily="sans-serif">
              Google Drive
            </text>
          </g>

          <defs>
            <filter id="shadow-ev" x="46" y="40" width="228" height="104" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#0C4A6E" floodOpacity="0.22" />
            </filter>
            <filter id="shadow-ev-sm" x="188" y="22" width="104" height="38" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#0C4A6E" floodOpacity="0.22" />
            </filter>
          </defs>
        </svg>
      );

    case 'evaluation':
      return (
        <svg
          viewBox="0 0 320 156"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full object-cover select-none"
          aria-hidden="true"
        >
          <circle cx="160" cy="84" r="108" stroke="white" strokeOpacity="0.14" strokeWidth="1.5" />
          <circle cx="160" cy="84" r="74" stroke="white" strokeOpacity="0.18" strokeWidth="1.5" />

          {/* Back Sheet */}
          <rect x="66" y="60" width="188" height="70" rx="14" fill="white" fillOpacity="0.38" />

          {/* Main Scoring Card */}
          <g filter="url(#shadow-eval)">
            <rect x="48" y="36" width="224" height="84" rx="14" fill="white" />
          </g>

          {/* Circular Score Ring */}
          <circle cx="92" cy="78" r="24" stroke="#EDE9FE" strokeWidth="7" />
          <circle
            cx="92"
            cy="78"
            r="24"
            stroke="#7C3AED"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="124 151"
            transform="rotate(-90 92 78)"
          />
          <text x="92" y="82" textAnchor="middle" fill="#4C1D95" fontSize="13" fontWeight="800" fontFamily="sans-serif">
            82
          </text>

          {/* Rubric Bars */}
          <rect x="130" y="54" width="96" height="8" rx="4" fill="#0F172A" />
          <rect x="130" y="70" width="120" height="8" rx="4" fill="#EDE9FE" />
          <rect x="130" y="70" width="98" height="8" rx="4" fill="#8B5CF6" />
          <rect x="130" y="86" width="120" height="8" rx="4" fill="#EDE9FE" />
          <rect x="130" y="86" width="76" height="8" rx="4" fill="#A78BFA" />

          {/* Floating Pass Badge */}
          <g filter="url(#shadow-eval-sm)">
            <rect x="200" y="20" width="84" height="22" rx="11" fill="#4C1D95" />
            <text x="242" y="34.5" textAnchor="middle" fill="#DDD6FE" fontSize="10" fontWeight="700" fontFamily="sans-serif">
              เกณฑ์ ≥ 80%
            </text>
          </g>

          <defs>
            <filter id="shadow-eval" x="34" y="26" width="252" height="112" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#2E1065" floodOpacity="0.25" />
            </filter>
            <filter id="shadow-eval-sm" x="192" y="16" width="100" height="38" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#2E1065" floodOpacity="0.24" />
            </filter>
          </defs>
        </svg>
      );

    case 'criteria':
      return (
        <svg
          viewBox="0 0 320 156"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full object-cover select-none"
          aria-hidden="true"
        >
          <circle cx="160" cy="84" r="108" stroke="white" strokeOpacity="0.16" strokeWidth="1.5" />
          <circle cx="160" cy="84" r="72" stroke="white" strokeOpacity="0.2" strokeWidth="1.5" />

          {/* 3D Open Manual / Handbook */}
          <g filter="url(#shadow-cr)">
            {/* Left Page */}
            <path
              d="M66 44C66 39.5817 69.5817 36 74 36H152C156.418 36 160 39.5817 160 44V120H74C69.5817 120 66 116.418 66 112V44Z"
              fill="white"
            />
            {/* Right Page */}
            <path
              d="M160 44C160 39.5817 163.582 36 168 36H246C250.418 36 254 39.5817 254 44V112C254 116.418 250.418 120 246 120H160V44Z"
              fill="#F8FAFC"
            />
            {/* Book Spine Shadow */}
            <rect x="157" y="36" width="6" height="84" fill="#059669" fillOpacity="0.14" />
          </g>

          {/* Left Page Content (64 pts) */}
          <rect x="80" y="50" width="48" height="16" rx="5" fill="#D1FAE5" />
          <text x="104" y="61" textAnchor="middle" fill="#047857" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
            64 คะแนน
          </text>
          <rect x="80" y="75" width="64" height="6" rx="3" fill="#CBD5E1" />
          <rect x="80" y="87" width="54" height="6" rx="3" fill="#CBD5E1" />
          <rect x="80" y="99" width="60" height="6" rx="3" fill="#A7F3D0" />

          {/* Right Page Content (18 pts) */}
          <rect x="174" y="50" width="48" height="16" rx="5" fill="#DCFCE7" />
          <text x="198" y="61" textAnchor="middle" fill="#15803D" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
            18 คะแนน
          </text>
          <rect x="174" y="75" width="64" height="6" rx="3" fill="#CBD5E1" />
          <rect x="174" y="87" width="50" height="6" rx="3" fill="#CBD5E1" />
          <rect x="174" y="99" width="58" height="6" rx="3" fill="#6EE7B7" />

          {/* Bookmark Ribbon */}
          <path d="M228 36H242V62L235 56L228 62V36Z" fill="#047857" />

          <defs>
            <filter id="shadow-cr" x="52" y="26" width="216" height="112" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#064E3B" floodOpacity="0.24" />
            </filter>
          </defs>
        </svg>
      );

    case 'analytics':
      return (
        <svg
          viewBox="0 0 320 156"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full object-cover select-none"
          aria-hidden="true"
        >
          <circle cx="160" cy="96" r="110" stroke="white" strokeOpacity="0.14" strokeWidth="1.5" />
          <circle cx="160" cy="96" r="74" stroke="white" strokeOpacity="0.18" strokeWidth="1.5" />

          {/* Upward Trend Arrow (inspired by Pepperistic Studio Card #3) */}
          <path
            d="M116 74L142 50L158 62L190 32"
            stroke="#C7D2FE"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M174 32H190V48"
            stroke="#C7D2FE"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* 3D Extruded Bar 1 */}
          <g filter="url(#shadow-an)">
            <path d="M98 112L110 105V156H98V112Z" fill="#312E81" />
            <path d="M110 105L134 114V156H110V105Z" fill="white" />
          </g>

          {/* 3D Extruded Bar 2 */}
          <g filter="url(#shadow-an)">
            <path d="M148 86L160 79V156H148V86Z" fill="#312E81" />
            <path d="M160 79L184 88V156H160V79Z" fill="white" />
          </g>

          {/* 3D Extruded Bar 3 */}
          <g filter="url(#shadow-an)">
            <path d="M198 58L210 51V156H198V58Z" fill="#312E81" />
            <path d="M210 51L234 60V156H210V51Z" fill="white" />
          </g>

          {/* Floating KPI Pill */}
          <g filter="url(#shadow-an-sm)">
            <rect x="34" y="24" width="84" height="22" rx="11" fill="#1E1B4B" />
            <text x="76" y="38.5" textAnchor="middle" fill="#A5B4FC" fontSize="10" fontWeight="700" fontFamily="sans-serif">
              DRP • KPI
            </text>
          </g>

          <defs>
            <filter id="shadow-an" x="88" y="45" width="156" height="120" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#1E1B4B" floodOpacity="0.28" />
            </filter>
            <filter id="shadow-an-sm" x="26" y="20" width="100" height="38" filterUnits="userSpaceOnUse">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#1E1B4B" floodOpacity="0.24" />
            </filter>
          </defs>
        </svg>
      );
  }
}

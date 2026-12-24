/**
 * 6 ilustraciones SVG multicapa con acabado 3D soft claymorphism
 * (gradientes radiales, luz especular superior-izquierda y relieve redondeado).
 * Peso prácticamente cero para teléfonos de gama baja y 100% offline.
 */

interface ClayIconProps {
  className?: string;
}

/** Cronómetro deportivo 3D clay naranja/dorado con banderín de meta (Modo Carrera). */
export function ModeCareerIcon({ className = 'h-14 w-14' }: ClayIconProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="mc-body" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FDBA74" />
          <stop offset="55%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#C2410C" />
        </radialGradient>
        <radialGradient id="mc-dial" cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFEDD5" />
        </radialGradient>
        <linearGradient id="mc-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      {/* Top button & crown */}
      <rect x="33" y="8" width="14" height="9" rx="4.5" fill="url(#mc-gold)" />
      <rect x="37" y="15" width="6" height="6" rx="2" fill="#B45309" />
      <rect x="55" y="18" width="9" height="6" rx="3" transform="rotate(38 55 18)" fill="url(#mc-gold)" />
      {/* Outer clay ring */}
      <circle cx="38" cy="45" r="27" fill="url(#mc-body)" />
      {/* Specular highlight */}
      <ellipse cx="26" cy="30" rx="8" ry="4" transform="rotate(-32 26 30)" fill="#FFF7ED" opacity="0.55" />
      {/* Cream dial */}
      <circle cx="38" cy="45" r="20" fill="url(#mc-dial)" />
      {/* Dial ticks */}
      <circle cx="38" cy="30" r="2.2" fill="#EA580C" />
      <circle cx="53" cy="45" r="2.2" fill="#EA580C" />
      <circle cx="38" cy="60" r="2.2" fill="#EA580C" />
      <circle cx="23" cy="45" r="2.2" fill="#EA580C" />
      {/* Clock hands */}
      <path d="M38 45 L38 34" stroke="#9A3412" strokeWidth="4" strokeLinecap="round" />
      <path d="M38 45 L46 41" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
      <circle cx="38" cy="45" r="4" fill="#C2410C" />
      <circle cx="37" cy="44" r="1.4" fill="#FED7AA" />
      {/* Little finish flag badge */}
      <rect x="58" y="42" width="3.5" height="24" rx="1.75" fill="#78350F" />
      <path d="M61 43 C67 41, 71 45, 76 43 L76 55 C71 57, 67 53, 61 55 Z" fill="#1E293B" />
      <rect x="61" y="43" width="5" height="6" fill="#FFFFFF" opacity="0.95" />
      <rect x="66" y="49" width="5" height="6" fill="#FFFFFF" opacity="0.95" />
      <rect x="71" y="43" width="5" height="6" fill="#FFFFFF" opacity="0.95" />
    </svg>
  );
}

/** Dos escudos 3D clay enfrentados (azul y coral) con destello dorado (Versus Local). */
export function ModeVersusIcon({ className = 'h-14 w-14' }: ClayIconProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="mv-blue" cx="32%" cy="24%" r="76%">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="48%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </radialGradient>
        <radialGradient id="mv-red" cx="32%" cy="24%" r="76%">
          <stop offset="0%" stopColor="#FCA5A5" />
          <stop offset="48%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#991B1B" />
        </radialGradient>
        <radialGradient id="mv-gold" cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="65%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
      </defs>
      {/* Left royal blue shield */}
      <g transform="rotate(-12 26 42)">
        <path
          d="M12 22 C12 19, 26 15, 26 15 C26 15, 40 19, 40 22 L40 42 C40 53, 26 62, 26 62 C26 62, 12 53, 12 42 Z"
          fill="url(#mv-blue)"
          stroke="#FDE68A"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <ellipse cx="21" cy="27" rx="5" ry="2.5" transform="rotate(-24 21 27)" fill="#EFF6FF" opacity="0.55" />
      </g>
      {/* Right coral red shield */}
      <g transform="rotate(12 54 42)">
        <path
          d="M40 22 C40 19, 54 15, 54 15 C54 15, 68 19, 68 22 L68 42 C68 53, 54 62, 54 62 C54 62, 40 53, 40 42 Z"
          fill="url(#mv-red)"
          stroke="#FDE68A"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <ellipse cx="49" cy="27" rx="5" ry="2.5" transform="rotate(-20 49 27)" fill="#FEF2F2" opacity="0.5" />
      </g>
      {/* Central golden sparkle star */}
      <path
        d="M40 18 L43.8 31.2 L56 35 L43.8 38.8 L40 52 L36.2 38.8 L24 35 L36.2 31.2 Z"
        fill="url(#mv-gold)"
        stroke="#FFF8EE"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="38" cy="31" r="2.2" fill="#FFFBEB" opacity="0.9" />
    </svg>
  );
}

/** Libro abierto 3D clay verde esmeralda y crema con destello (Modo Estudio). */
export function ModeStudyIcon({ className = 'h-14 w-14' }: ClayIconProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="ms-cover" cx="35%" cy="22%" r="78%">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="55%" stopColor="#059669" />
          <stop offset="100%" stopColor="#065F46" />
        </radialGradient>
        <linearGradient id="ms-pageL" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#FFF8EE" />
          <stop offset="100%" stopColor="#F4E9D8" />
        </linearGradient>
        <linearGradient id="ms-pageR" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#EFE4D3" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <radialGradient id="ms-star" cx="38%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
      </defs>
      {/* Green clay book cover */}
      <rect x="8" y="25" width="64" height="42" rx="10" fill="url(#ms-cover)" />
      {/* Left cream page */}
      <path d="M14 23 C24 19, 34 21, 40 27 L40 60 C34 55, 24 53, 14 56 Z" fill="url(#ms-pageL)" />
      {/* Right cream page */}
      <path d="M66 23 C56 19, 46 21, 40 27 L40 60 C46 55, 56 53, 66 56 Z" fill="url(#ms-pageR)" />
      {/* Rounded page lines */}
      <rect x="19" y="32" width="15" height="3.5" rx="1.75" fill="#CBD5E1" />
      <rect x="19" y="39" width="13" height="3.5" rx="1.75" fill="#CBD5E1" />
      <rect x="19" y="46" width="11" height="3.5" rx="1.75" fill="#CBD5E1" />
      <rect x="46" y="32" width="15" height="3.5" rx="1.75" fill="#CBD5E1" />
      <rect x="46" y="39" width="13" height="3.5" rx="1.75" fill="#CBD5E1" />
      <rect x="46" y="46" width="11" height="3.5" rx="1.75" fill="#CBD5E1" />
      {/* Center golden bookmark ribbon */}
      <path d="M37 25 L43 25 L43 66 L40 62 L37 66 Z" fill="#F59E0B" />
      {/* Floating golden sparkle */}
      <path d="M58 9 L60.2 15.8 L67 18 L60.2 20.2 L58 27 L55.8 20.2 L49 18 L55.8 15.8 Z" fill="url(#ms-star)" />
    </svg>
  );
}

/** Pergamino enrollado cálido con cinta dorada y lupa 3D clay violeta (Modo Documento). */
export function ModeDocumentIcon({ className = 'h-14 w-14' }: ClayIconProps) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="md-paper" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#FFF3DC" />
          <stop offset="100%" stopColor="#EBD7B7" />
        </linearGradient>
        <radialGradient id="md-lens" cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#DDD6FE" />
          <stop offset="55%" stopColor="#8B5CF6" />
          <stop offset="100%" stopColor="#5B21B6" />
        </radialGradient>
        <radialGradient id="md-glass" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#DBEAFE" />
        </radialGradient>
      </defs>
      {/* Top & bottom scroll rolls */}
      <rect x="13" y="13" width="44" height="11" rx="5.5" fill="#E6CFA8" />
      <rect x="16" y="18" width="38" height="44" rx="4" fill="url(#md-paper)" />
      <rect x="13" y="57" width="44" height="11" rx="5.5" fill="#DEC295" />
      {/* Script lines */}
      <rect x="22" y="27" width="24" height="4" rx="2" fill="#B45309" opacity="0.4" />
      <rect x="22" y="35" width="20" height="4" rx="2" fill="#B45309" opacity="0.32" />
      <rect x="22" y="43" width="17" height="4" rx="2" fill="#B45309" opacity="0.28" />
      {/* Golden seal dot */}
      <circle cx="24" cy="52" r="4" fill="#F59E0B" />
      {/* 3D Clay magnifying glass */}
      <rect x="57" y="50" width="9" height="20" rx="4.5" transform="rotate(-40 57 50)" fill="#5B21B6" />
      <circle cx="51" cy="41" r="15" fill="url(#md-lens)" />
      <circle cx="51" cy="41" r="10.2" fill="url(#md-glass)" />
      <ellipse cx="47" cy="36" rx="4.2" ry="2.2" transform="rotate(-35 47 36)" fill="#FFFFFF" opacity="0.9" />
    </svg>
  );
}

/** Moneda/ficha 3D clay violeta con borde dorado y texto "50/50" limpio. */
export function Lifeline5050Icon({ className = 'h-12 w-12' }: ClayIconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="lf-rim" cx="32%" cy="24%" r="74%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="60%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
        <radialGradient id="lf-face" cx="35%" cy="26%" r="72%">
          <stop offset="0%" stopColor="#A78BFA" />
          <stop offset="52%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#4C1D95" />
        </radialGradient>
      </defs>
      {/* 3D coin depth base */}
      <circle cx="32" cy="35" r="26" fill="#92400E" opacity="0.45" />
      {/* Outer golden rim */}
      <circle cx="32" cy="31" r="26" fill="url(#lf-rim)" />
      {/* Inner violet clay face */}
      <circle cx="32" cy="31" r="21" fill="url(#lf-face)" />
      {/* Top specular arc */}
      <ellipse cx="24" cy="18" rx="9" ry="4" transform="rotate(-24 24 18)" fill="#EDE9FE" opacity="0.4" />
      <text
        x="32"
        y="36"
        textAnchor="middle"
        fill="#FFF8EE"
        fontFamily="Fredoka, ui-rounded, sans-serif"
        fontWeight="700"
        fontSize="13.5"
        letterSpacing="-0.4"
      >
        50/50
      </text>
    </svg>
  );
}

/** Bombilla dorada cálida 3D clay con destellos (Pista Bíblica). */
export function LifelineHintIcon({ className = 'h-12 w-12' }: ClayIconProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="lh-bulb" cx="36%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="50%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
        <linearGradient id="lh-base" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#94A3B8" />
          <stop offset="50%" stopColor="#CBD5E1" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>
      {/* Rays */}
      <rect x="30.2" y="3" width="3.6" height="8" rx="1.8" fill="#F59E0B" />
      <rect x="11" y="13" width="3.6" height="7.5" rx="1.8" transform="rotate(-48 11 13)" fill="#F59E0B" />
      <rect x="50" y="10" width="3.6" height="7.5" rx="1.8" transform="rotate(48 50 10)" fill="#F59E0B" />
      {/* Clay bulb */}
      <path
        d="M32 13 C20 13, 13 21.5, 13 31 C13 38, 17.5 42.5, 21 46.5 C22.5 48.2, 23 50, 23 52 L41 52 C41 50, 41.5 48.2, 43 46.5 C46.5 42.5, 51 38, 51 31 C51 21.5, 44 13, 32 13 Z"
        fill="url(#lh-bulb)"
      />
      {/* Specular shine */}
      <ellipse cx="24" cy="24" rx="5.5" ry="3.2" transform="rotate(-32 24 24)" fill="#FFFFFF" opacity="0.72" />
      {/* Inner warm glow curve */}
      <path d="M27 42 Q32 34 37 42" stroke="#FFFBEB" strokeWidth="3" strokeLinecap="round" fill="none" />
      {/* Rounded metallic screw base */}
      <rect x="23" y="48" width="18" height="5.5" rx="2.75" fill="url(#lh-base)" />
      <rect x="25" y="54" width="14" height="5" rx="2.5" fill="url(#lh-base)" />
      <path d="M28 59 Q32 62.5 36 59 Z" fill="#475569" />
    </svg>
  );
}

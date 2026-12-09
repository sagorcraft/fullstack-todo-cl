/*
 * A friendly little cat sitting on the create-todo card.
 * Gentle idle loop only: breathing, a slow tail swish, a head tilt and a blink.
 * Purely decorative (aria-hidden, no pointer events), so it never gets in the way.
 */
export default function Mascot() {
  return (
    <svg className="mascot" viewBox="0 0 64 58" aria-hidden="true">
      <path className="cat-tail" d="M46 51 Q63 52 59 33" fill="none" stroke="#ff9f43" strokeWidth="6" strokeLinecap="round" />
      <path d="M57 38 L60.5 40.5" stroke="#e67e22" strokeWidth="2" strokeLinecap="round" />

      <g className="cat-body">
        <ellipse cx="30" cy="45" rx="17" ry="12" fill="#ff9f43" />
        <ellipse cx="30" cy="48" rx="9" ry="7" fill="#ffe8c8" />
        <path d="M17 40 L21 42 M43 40 L39 42" stroke="#e67e22" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="21" cy="56" rx="5.5" ry="3" fill="#ffe8c8" />
        <ellipse cx="39" cy="56" rx="5.5" ry="3" fill="#ffe8c8" />
      </g>

      <g className="cat-head">
        {/* ears */}
        <path d="M15 22 L17 5 L28 14 Z" fill="#ff9f43" />
        <path d="M45 22 L43 5 L32 14 Z" fill="#ff9f43" />
        <path d="M18.5 17 L19 9.5 L24.5 14 Z" fill="#ff9fb8" />
        <path d="M41.5 17 L41 9.5 L35.5 14 Z" fill="#ff9fb8" />
        {/* face */}
        <ellipse cx="30" cy="25" rx="16" ry="13" fill="#ff9f43" />
        <path d="M30 12.5 L30 17 M25.5 13.5 L26.5 17 M34.5 13.5 L33.5 17" stroke="#e67e22" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="30" cy="31" rx="7" ry="5" fill="#ffe8c8" />
        <circle cx="20" cy="30" r="3" fill="#ff7a9c" opacity="0.4" />
        <circle cx="40" cy="30" r="3" fill="#ff7a9c" opacity="0.4" />
        {/* eyes */}
        <g className="cat-eye">
          <ellipse cx="23.5" cy="25" rx="2.4" ry="3" fill="#2d3436" />
          <circle cx="24.3" cy="23.8" r="0.9" fill="#fff" />
        </g>
        <g className="cat-eye">
          <ellipse cx="36.5" cy="25" rx="2.4" ry="3" fill="#2d3436" />
          <circle cx="37.3" cy="23.8" r="0.9" fill="#fff" />
        </g>
        {/* nose + smile + whiskers */}
        <path d="M30 29 L28 27.4 L32 27.4 Z" fill="#ff6b8b" />
        <path d="M30 29 Q28 32.2 25.8 30.6 M30 29 Q32 32.2 34.2 30.6" fill="none" stroke="#6b3e1f" strokeWidth="0.9" strokeLinecap="round" />
        <path d="M17 28 L10 26.5 M17 30.5 L10 31.5 M43 28 L50 26.5 M43 30.5 L50 31.5" stroke="#fff" strokeOpacity="0.85" strokeWidth="0.9" strokeLinecap="round" />
      </g>
    </svg>
  );
}

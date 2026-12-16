export function HarborMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="1.5" y="1.5" width="29" height="29" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6 22.5h20M8 22.5V14h5v8M19 22.5V11h6v11.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6 25.5c2.2 1.2 4.2 1.2 6.4 0s4.2-1.2 6.4 0 4.2 1.2 6.2 0" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export function HarborPlate() {
  return (
    <figure className="plate">
      <svg viewBox="0 0 560 680" role="img" aria-label="A quiet harbor and two storehouses">
        <rect x="18" y="18" width="524" height="644" fill="none" stroke="currentColor" strokeWidth="1.25" />
        <rect x="32" y="32" width="496" height="616" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.45" />
        <text x="48" y="68" className="plate-kicker">
          Clinton, Tennessee
        </text>
        <text x="512" y="68" textAnchor="end" className="plate-kicker">
          Plate 01
        </text>
        <path d="M48 92h464" stroke="currentColor" strokeWidth="0.6" opacity="0.45" />

        <path d="M118 214 L168 168 H286 L248 214 Z" fill="currentColor" opacity="0.08" />
        <path d="M118 214 H248 V392 H78 V250 Z" fill="#1d4e5f" opacity="0.1" stroke="currentColor" strokeWidth="1.25" />
        <path d="M118 214 L168 168 H286 L248 214" fill="none" stroke="currentColor" strokeWidth="1.25" />
        <path d="M148 392 V318 H188 V392" fill="none" stroke="currentColor" strokeWidth="1.15" />
        <path d="M108 268 H138 M108 292 H138" stroke="currentColor" strokeWidth="1.15" />

        <path d="M268 292 L330 236 H456 L404 292 Z" fill="#8a6434" opacity="0.18" />
        <path d="M248 292 H424 V470 H248 Z" fill="#fbf8f3" stroke="currentColor" strokeWidth="1.25" />
        <path d="M268 292 L330 236 H456 L404 292" fill="none" stroke="currentColor" strokeWidth="1.25" />
        <path d="M312 470 V372 H360 V470" fill="none" stroke="currentColor" strokeWidth="1.15" />
        <circle cx="352" cy="422" r="2" fill="currentColor" />
        <rect x="278" y="322" width="28" height="36" fill="#8a6434" opacity="0.55" />
        <rect x="372" y="322" width="28" height="36" fill="none" stroke="currentColor" strokeWidth="1.15" />

        <path d="M48 470 H512" stroke="currentColor" strokeWidth="1.15" />
        <path d="M48 498 C120 486, 180 512, 250 498 C330 482, 390 512, 512 492" fill="none" stroke="#1d4e5f" strokeWidth="1.15" />
        <path d="M48 528 C140 514, 210 544, 290 526 C370 508, 430 540, 512 522" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        <path d="M48 560 C150 546, 230 574, 320 556 C400 540, 450 568, 512 552" fill="none" stroke="#1d4e5f" strokeWidth="0.9" opacity="0.8" />
        <path d="M424 292 V438 H470 V404" fill="none" stroke="currentColor" strokeWidth="1.15" />
        <path d="M470 404 H508" stroke="currentColor" strokeWidth="1.15" />
        <path d="M488 404 V470" stroke="currentColor" strokeWidth="1.15" />

        <path d="M132 548 C148 536, 176 536, 192 548 L184 566 H140 Z" fill="none" stroke="currentColor" strokeWidth="1.15" />
        <path d="M162 548 V516" stroke="currentColor" strokeWidth="1.15" />
        <path d="M162 526 H184" stroke="currentColor" strokeWidth="1.15" />
        <circle cx="96" cy="520" r="5" fill="none" stroke="#8a6434" strokeWidth="1.25" />
        <path d="M96 525 V544" stroke="#8a6434" strokeWidth="1.15" />

        <text x="48" y="618" className="plate-caption">
          Storehouses on a calm quay
        </text>
      </svg>
    </figure>
  );
}

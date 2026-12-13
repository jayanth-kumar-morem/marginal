/**
 * Line illustrations for the landing page, drawn as SVG so they need no asset, stay sharp at any
 * size and take the brand colours from CSS. One per step of "How it works", plus the paradox loop.
 */
import { cn } from '@/lib/utils';

type Props = { className?: string };

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

/**
 * The gradients every illustration paints with, defined once per page. Each illustration used to
 * carry its own copy, but an SVG inside a hidden block (the mobile-only copies) cannot lend its
 * gradients to a visible one with the same id, and the visible one then painted nothing.
 */
export function IllustrationDefs() {
  return (
    <svg aria-hidden="true" width="0" height="0" className="absolute" focusable="false">
      <defs>
        <linearGradient id="m-brand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF204E" />
          <stop offset="100%" stopColor="#A0153E" />
        </linearGradient>
        <radialGradient id="m-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF204E" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FF204E" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/** A document whose lines dissolve into a padlock. */
export function SealIllustration({ className }: Props) {
  return (
    <svg viewBox="0 0 320 240" className={cn('text-white/70', className)} aria-hidden="true">
      <circle cx="210" cy="130" r="90" fill="url(#m-glow)" />
      <g {...stroke}>
        <path d="M70 40h90l30 30v130H70z" />
        <path d="M160 40v30h30" />
        {[88, 104, 120, 136, 152].map((y, index) => (
          <path key={y} d={`M88 ${y}h${80 - index * 10}`} strokeDasharray={index > 1 ? '3 6' : undefined} opacity={1 - index * 0.15} />
        ))}
      </g>
      <g stroke="url(#m-brand)" strokeWidth="2.25" fill="none" strokeLinecap="round">
        <rect x="180" y="118" width="70" height="56" rx="10" fill="#0b1020" />
        <path d="M195 118v-16a20 20 0 0 1 40 0v16" />
        <circle cx="215" cy="142" r="6" />
        <path d="M215 148v10" />
      </g>
    </svg>
  );
}

/** Two documents slide into a closed room; only a beam of light leaves. */
export function CompareIllustration({ className }: Props) {
  return (
    <svg viewBox="0 0 320 240" className={cn('text-white/70', className)} aria-hidden="true">
      <circle cx="160" cy="120" r="100" fill="url(#m-glow)" />
      <g {...stroke}>
        <path d="M30 70h50v66H30z" />
        <path d="M38 86h34M38 98h26M38 110h30" opacity="0.6" />
        <path d="M240 104h50v66h-50z" />
        <path d="M248 120h34M248 132h22M248 144h30" opacity="0.6" />
        <path d="M84 103h26" strokeDasharray="3 5" />
        <path d="M236 137h-26" strokeDasharray="3 5" />
      </g>
      <g stroke="url(#m-brand)" strokeWidth="2.25" fill="#0b1020" strokeLinejoin="round">
        <path d="M110 70l50-26 50 26v80l-50 26-50-26z" />
        <path d="M110 70l50 26 50-26M160 96v80" fill="none" opacity="0.7" />
      </g>
      <path d="M160 176v40" stroke="#FF204E" strokeWidth="2" strokeLinecap="round" />
      <circle cx="160" cy="220" r="4" fill="#FF204E" />
    </svg>
  );
}

/** The value curve: steep while the report is new to you, flat once you knew it. */
export function PriceIllustration({ className }: Props) {
  return (
    <svg viewBox="0 0 320 240" className={cn('text-white/70', className)} aria-hidden="true">
      <g {...stroke} opacity="0.5">
        <path d="M40 200h250M40 200V30" />
        {[70, 110, 150].map((y) => (
          <path key={y} d={`M40 ${y}h250`} strokeDasharray="2 8" opacity="0.5" />
        ))}
      </g>
      <path
        d="M40 200C90 200 110 120 150 80S240 40 290 38"
        stroke="url(#m-brand)"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M40 200C90 200 110 120 150 80S240 40 290 38V200H40z" fill="url(#m-glow)" opacity="0.6" />
      <circle cx="150" cy="80" r="7" fill="#0b1020" stroke="#FF204E" strokeWidth="2.5" />
      <path d="M150 88v112" stroke="#FF204E" strokeDasharray="3 5" strokeWidth="1.5" />
      <g fontFamily="var(--font-mono)" fontSize="10" fill="currentColor">
        <text x="48" y="222">already known</text>
        <text x="218" y="222">new to you</text>
      </g>
    </svg>
  );
}

/** A receipt with a perforated edge, a tick and a refund arrow. */
export function SettleIllustration({ className }: Props) {
  return (
    <svg viewBox="0 0 320 240" className={cn('text-white/70', className)} aria-hidden="true">
      <circle cx="160" cy="120" r="96" fill="url(#m-glow)" />
      <g {...stroke}>
        <path d="M110 30h100v170l-10-8-10 8-10-8-10 8-10-8-10 8-10-8-10 8-10-8-10 8z" fill="#0b1020" />
        <path d="M126 60h68M126 76h50M126 92h60" opacity="0.6" />
        <path d="M126 150h68" strokeDasharray="2 5" />
      </g>
      <circle cx="160" cy="122" r="16" fill="none" stroke="url(#m-brand)" strokeWidth="2.5" />
      <path d="M152 122l6 6 10-12" stroke="#FF204E" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g {...stroke}>
        <path d="M250 70a40 40 0 1 1-12 66" />
        <path d="M232 132l6 6 8-6" />
      </g>
      <g fontFamily="var(--font-mono)" fontSize="9" fill="currentColor" opacity="0.8">
        <text x="236" y="58">refund</text>
        <text x="40" y="128">deleted ✓</text>
      </g>
    </svg>
  );
}

/** Arrow's loop, see → know → no need to pay → can't see, broken by the room. */
export function ParadoxDiagram({ className }: Props) {
  return (
    <svg viewBox="0 0 360 360" className={cn('text-white/70', className)} aria-hidden="true">
      <circle cx="180" cy="180" r="120" fill="none" stroke="currentColor" strokeWidth="1.25" strokeDasharray="4 8" opacity="0.5" />
      <path d="M180 60a120 120 0 0 1 104 60" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M284 240a120 120 0 0 1-208 0" stroke="currentColor" strokeWidth="1.5" fill="none" />
      <path d="M76 120a120 120 0 0 1 52-52" stroke="url(#m-brand)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="180" cy="180" r="56" fill="url(#m-glow)" />
      <rect x="146" y="150" width="68" height="60" rx="14" fill="#0b1020" stroke="url(#m-brand)" strokeWidth="2" />
      <text x="180" y="186" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="11" fill="#FF204E">
        price
      </text>
      <g fontFamily="var(--font-display)" fontSize="13" fill="currentColor">
        <text x="180" y="46" textAnchor="middle">see it</text>
        <text x="312" y="184" textAnchor="middle">know it</text>
        <text x="180" y="326" textAnchor="middle">why pay?</text>
        <text x="40" y="184" textAnchor="middle">don&apos;t sell</text>
      </g>
      <g stroke="#FF204E" strokeWidth="2.5" strokeLinecap="round">
        <path d="M92 86l22 22M114 86l-22 22" />
      </g>
    </svg>
  );
}

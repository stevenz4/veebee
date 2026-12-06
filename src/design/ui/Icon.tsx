import { palette } from '../tokens';

export type IconName = 'alert' | 'check' | 'play' | 'arrow';

interface IconProps {
  name: IconName;
  size?: number;
}

/** Inline icons, decorative (aria-hidden): the text next to them carries the meaning. */
export function Icon({ name, size = 18 }: IconProps) {
  const common = { width: size, height: size, viewBox: '0 0 18 18', 'aria-hidden': true, focusable: false } as const;
  switch (name) {
    case 'alert':
      return (
        <svg {...common}>
          <circle cx="9" cy="9" r="8.5" fill={palette.white} />
          <path d="M9 4.6v5.4" fill="none" stroke={palette.fault} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="9" cy="13.2" r="1.4" fill={palette.fault} />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <circle cx="9" cy="9" r="8.5" fill={palette.ink} />
          <path d="M5.2 9.2l2.6 2.6 5-5.4" fill="none" stroke={palette.white} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'play':
      return (
        <svg {...common}>
          <path d="M5 3v12l10-6z" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'arrow':
      return (
        <svg {...common}>
          <path d="M3 9h11M10 4.5L14.5 9 10 13.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

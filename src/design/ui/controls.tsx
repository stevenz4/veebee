import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary';
  size?: 'normal' | 'small';
  icon?: IconName;
}

/** Pill button with a hard shadow; it sinks into the shadow when pressed. Primary = lime. */
export function Button({ variant = 'secondary', size = 'normal', icon, className, children, ...rest }: ButtonProps) {
  const cls = ['vb-btn', variant === 'primary' && 'vb-btn--primary', size === 'small' && 'vb-btn--small', className]
    .filter(Boolean)
    .join(' ');
  return (
    <button type="button" className={cls} {...rest}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  );
}

interface SegmentedProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** A choice between a few options; the selected one is ink with lime text. */
export function Segmented<T extends string>({ label, options, value, onChange }: SegmentedProps<T>) {
  return (
    <div className="vb-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A state, straight: ok (lime, check), fault (red, alert) or neutral. */
export function Chip({ tone = 'neutral', children }: { tone?: 'neutral' | 'ok' | 'fault'; children: ReactNode }) {
  const icon: IconName | null = tone === 'ok' ? 'check' : tone === 'fault' ? 'alert' : null;
  return (
    <span className={`vb-chip vb-chip--${tone}`}>
      {icon && <Icon name={icon} />}
      {children}
    </span>
  );
}

/** Names a player or gives a hint on the court. Labels never tilt. */
export function Label({ tone = 'default', children }: { tone?: 'default' | 'selected' | 'hint'; children: ReactNode }) {
  const cls = tone === 'default' ? 'vb-label' : `vb-label vb-label--${tone}`;
  return <span className={cls}>{children}</span>;
}

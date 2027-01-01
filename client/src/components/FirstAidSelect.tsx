import { Bandage, Bug, Droplet, Flame, HeartPulse, PersonStanding, Thermometer, Wind } from 'lucide-react';
import { cn } from '@/lib/utils';

const FIRST_AID_CONDITIONS = [
  { label: 'Burns', icon: Flame },
  { label: 'Cuts and wounds', icon: Bandage },
  { label: 'Choking', icon: Wind },
  { label: 'Sprains', icon: PersonStanding },
  { label: 'Nosebleed', icon: Droplet },
  { label: 'Fainting', icon: HeartPulse },
  { label: 'Fever', icon: Thermometer },
  { label: 'Insect stings', icon: Bug },
];

interface FirstAidSelectProps {
  onSelect: (condition: string) => void;
  disabled?: boolean;
  layout: 'list' | 'strip';
}

const FirstAidSelect = ({ onSelect, disabled = false, layout }: FirstAidSelectProps) => (
  <ul className={cn(layout === 'list' ? 'space-y-0.5' : 'no-scrollbar flex gap-2 overflow-x-auto px-4 py-2')}>
    {FIRST_AID_CONDITIONS.map(({ label, icon: Icon }) => (
      <li key={label} className="shrink-0">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onSelect(label)}
          className={cn(
            'flex items-center gap-2.5 text-sm font-medium transition-colors disabled:opacity-50',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
            layout === 'list'
              ? 'w-full rounded-lg px-3 py-2.5 text-left hover:bg-accent'
              : 'min-h-10 rounded-full border bg-card px-3.5 hover:bg-accent'
          )}
        >
          <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
          {label}
        </button>
      </li>
    ))}
  </ul>
);

export default FirstAidSelect;

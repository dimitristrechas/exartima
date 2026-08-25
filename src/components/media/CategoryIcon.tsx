import { hasCategoryIcon } from '@/shared/categoryIcons';

type CategoryIconProps = {
  categorySlug?: string;
  className?: string;
};

const commonSvgProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
};

function NeutralIcon({ className }: { className?: string }) {
  return (
    <svg {...commonSvgProps} className={className}>
      <title>Placeholder εικόνας εξαρτήματος</title>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" stroke="none" />
      <path d="M3 16l5-5 4 4 6-6 3 3" />
    </svg>
  );
}

function FrenaIcon({ className }: { className?: string }) {
  return (
    <svg {...commonSvgProps} className={className}>
      <title>Εικονίδιο κατηγορίας φρένων</title>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M17.5 6.5c2.5 3 2.5 8 0 11" strokeLinecap="round" />
    </svg>
  );
}

function AnaptixiIcon({ className }: { className?: string }) {
  return (
    <svg {...commonSvgProps} className={className}>
      <title>Εικονίδιο κατηγορίας ανάφλεξης</title>
      <path d="M12 2v3" strokeLinecap="round" />
      <rect x="9" y="5" width="6" height="7" rx="1" />
      <path d="M11 12v6" strokeLinecap="round" />
      <path d="M13 12v6" strokeLinecap="round" />
      <path d="M10 18h4v3h-4z" />
    </svg>
  );
}

function SymplektisIcon({ className }: { className?: string }) {
  return (
    <svg {...commonSvgProps} className={className}>
      <title>Εικονίδιο κατηγορίας συμπλέκτη</title>
      <circle cx="12" cy="12" r="7" />
      <path d="M12 6l3.5 2v4l-3.5 2-3.5-2v-4z" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YalokatharistiresIcon({ className }: { className?: string }) {
  return (
    <svg {...commonSvgProps} className={className}>
      <title>Εικονίδιο κατηγορίας υαλοκαθαριστήρων</title>
      <path d="M4 14c5-7 11-7 16 0" strokeLinecap="round" />
      <path d="M6 14l4 6" strokeLinecap="round" />
      <path d="M18 14l-4 6" strokeLinecap="round" />
    </svg>
  );
}

function AnarsiIcon({ className }: { className?: string }) {
  return (
    <svg {...commonSvgProps} className={className}>
      <title>Εικονίδιο κατηγορίας ανάρτησης</title>
      <path d="M8 2h8" strokeLinecap="round" />
      <path d="M8 22h8" strokeLinecap="round" />
      <path
        d="M9.5 2c3 4 3 6 0 10 3 4 3 6 0 10M14.5 2c-3 4-3 6 0 10-3 4-3 6 0 10"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CategoryIcon({ categorySlug, className }: CategoryIconProps) {
  if (hasCategoryIcon(categorySlug ?? '')) {
    switch (categorySlug) {
      case 'frena':
        return <FrenaIcon className={className} />;
      case 'anaptixi':
        return <AnaptixiIcon className={className} />;
      case 'symplektis':
        return <SymplektisIcon className={className} />;
      case 'yalokatharistires':
        return <YalokatharistiresIcon className={className} />;
      case 'anarsi':
        return <AnarsiIcon className={className} />;
      default:
        return <NeutralIcon className={className} />;
    }
  }

  return <NeutralIcon className={className} />;
}

import styles from './Logo.module.css';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect x="0.5" y="0.5" width="31" height="31" rx="8" fill="var(--color-accent, #f5b301)" />
      <g
        fill="currentColor"
        transform="translate(16 16) rotate(35) scale(.74) translate(-16 -15.3)"
      >
        <rect x="13.5" y="1" width="5" height="3.6" rx="1" />
        <path d="M12.4 5.6h7.2l-1 7h-5.2Z" />
        <rect x="8.5" y="13.6" width="15" height="5.6" rx="1.2" />
        <rect x="11" y="20.2" width="10" height="5" rx="0.8" />
        <path
          d="M16 25.2v2.4M12.6 25.2v4.4h5.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <span className={styles.logo}>
      <LogoMark className={styles.mark} />
      <span className={styles.word}>
        exartima<span className={styles.tld}>.app</span>
      </span>
    </span>
  );
}

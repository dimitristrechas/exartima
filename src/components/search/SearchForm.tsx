import styles from './SearchForm.module.css';

type SearchFormProps = {
  defaultValue?: string;
  variant?: 'hero' | 'inline';
};

export function SearchForm({ defaultValue = '', variant = 'inline' }: SearchFormProps) {
  const isHero = variant === 'hero';

  return (
    <search>
      <form action="/search" method="get" className={isHero ? styles.hero : styles.inline}>
        <div className={styles.field}>
          <label htmlFor="search-q" className={styles.label}>
            Αναζήτηση εξαρτήματος ή όρου συνεργείου
          </label>
          <input
            id="search-q"
            type="search"
            name="q"
            defaultValue={defaultValue}
            placeholder="Ψάξε εξάρτημα ή όρο που άκουσες στο συνεργείο…"
            className={styles.input}
            autoComplete="off"
          />
        </div>
        <button type="submit" className={styles.button}>
          Αναζήτηση
        </button>
      </form>
    </search>
  );
}

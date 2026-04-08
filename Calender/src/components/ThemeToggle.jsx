import styles from '../App.module.css'

function ThemeToggle({ theme, onToggleTheme }) {
  const isLight = theme === 'light'

  return (
    <button
      type="button"
      className={styles.themeToggle}
      onClick={onToggleTheme}
      aria-label="Toggle light and dark mode"
    >
      <span className={styles.themeIcon} aria-hidden="true">
        {isLight ? '☼' : '☾'}
      </span>
      <span>{isLight ? 'Light' : 'Dark'} Mode</span>
    </button>
  )
}

export default ThemeToggle
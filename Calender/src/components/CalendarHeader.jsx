import styles from '../App.module.css'

function CalendarHeader({ currentMonth, onPreviousMonth, onNextMonth }) {
  const monthLabel = currentMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  return (
    <header className={styles.calendarHeader}>
      <button
        type="button"
        className={styles.navButton}
        onClick={onPreviousMonth}
        aria-label="Go to previous month"
      >
        <span aria-hidden="true">&#8592;</span>
      </button>

      <h1 className={styles.monthTitle}>{monthLabel}</h1>

      <button
        type="button"
        className={styles.navButton}
        onClick={onNextMonth}
        aria-label="Go to next month"
      >
        <span aria-hidden="true">&#8594;</span>
      </button>
    </header>
  )
}

export default CalendarHeader
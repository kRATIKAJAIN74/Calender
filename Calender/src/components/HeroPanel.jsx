import styles from '../App.module.css'

function getSelectionLabel(selection) {
  if (!selection.startDate) {
    return 'Pick a day or date range to begin planning.'
  }

  if (!selection.endDate) {
    return `Selected day: ${selection.startDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })}`
  }

  return `Range: ${selection.startDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })} - ${selection.endDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })}`
}

function HeroPanel({ currentMonth, selection, onResetSelection, heroImageUrl }) {
  const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long' })
  const year = currentMonth.getFullYear()

  return (
    <aside className={styles.heroPanel}>
      <div className={styles.heroImage}>
        <div className={styles.hangingWrap}>
          <span className={styles.wallHook} aria-hidden="true" />
          <span className={styles.hangerThread} aria-hidden="true" />

          <article className={styles.calendarSheet}>
            <div className={styles.spiralRow} aria-hidden="true">
              <span className={styles.spiralRing} />
              <span className={styles.spiralRing} />
              <span className={styles.spiralRing} />
              <span className={styles.spiralRing} />
              <span className={styles.spiralRing} />
              <span className={styles.spiralRing} />
              <span className={styles.spiralRing} />
              <span className={styles.spiralRing} />
              <span className={styles.spiralRing} />
              <span className={styles.spiralRing} />
              <span className={styles.spiralRing} />
              <span className={styles.spiralRing} />
              <span className={styles.spiralRing} />
            </div>

            <div
              className={styles.sheetImage}
              style={{
                backgroundImage: `linear-gradient(140deg, rgba(255, 255, 255, 0.14), rgba(11, 14, 22, 0.26)), url(${heroImageUrl})`,
              }}
            />

            <div className={styles.sheetMeta}>
              <p className={styles.heroBadge}>Wall Planner</p>
              <h2 className={styles.heroMonth}>{monthName}</h2>
              <p className={styles.heroYear}>{year}</p>
            </div>
          </article>
        </div>
      </div>

      <div className={styles.heroFooter}>
        <p className={styles.selectionLabel}>{getSelectionLabel(selection)}</p>
        <button
          type="button"
          className={styles.resetButton}
          onClick={onResetSelection}
          disabled={!selection.startDate}
        >
          Reset Selection
        </button>
      </div>
    </aside>
  )
}

export default HeroPanel
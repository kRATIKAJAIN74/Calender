import styles from '../App.module.css'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function buildCalendarCells(monthDate) {
  const year = monthDate.getFullYear()
  const month = monthDate.getMonth()
  const firstOfMonth = new Date(year, month, 1)
  const firstWeekday = firstOfMonth.getDay()
  const startDate = new Date(year, month, 1 - firstWeekday)
  const cells = []

  for (let index = 0; index < 42; index += 1) {
    const cellDate = new Date(startDate)
    cellDate.setDate(startDate.getDate() + index)

    cells.push({
      date: cellDate,
      isCurrentMonth: cellDate.getMonth() === month,
      isWeekend: cellDate.getDay() === 0 || cellDate.getDay() === 6,
    })
  }

  return cells
}

function CalendarGrid({
  currentMonth,
  today,
  selection,
  onSelectDate,
  transitionDirection,
  holidays,
}) {
  const cells = buildCalendarCells(currentMonth)

  const startDate = selection.startDate
  const endDate = selection.endDate

  const holidayMap = new Map(
    holidays.map((h) => [
      `${h.month}-${h.day}`,
      { name: h.name, purpose: h.purpose },
    ]),
  )

  return (
    <section
      key={`${currentMonth.getFullYear()}-${currentMonth.getMonth()}`}
      className={`${styles.gridSection} ${
        transitionDirection === 'prev' ? styles.slidePrev : styles.slideNext
      }`}
      aria-label="Calendar grid"
    >
      <div className={styles.weekdayRow}>
        {WEEKDAYS.map((dayName) => (
          <div
            key={dayName}
            className={`${styles.weekdayCell} ${
              dayName === 'Sun' || dayName === 'Sat' ? styles.weekendLabel : ''
            }`}
          >
            {dayName}
          </div>
        ))}
      </div>

      <div className={styles.daysGrid}>
        {cells.map((cell) => {
          const { date, isCurrentMonth, isWeekend } = cell
          const dayLabel = date.getDate()
          const isToday = isSameDay(date, today)
          const isStart = !!startDate && isSameDay(date, startDate)
          const isEnd = !!endDate && isSameDay(date, endDate)
          const isSingleSelection = !!startDate && !endDate && isSameDay(date, startDate)
          const inRange =
            !!startDate &&
            !!endDate &&
            date >= startDate &&
            date <= endDate &&
            !isStart &&
            !isEnd
          const holidayKey = `${date.getMonth()}-${date.getDate()}`
          const holidayData = holidayMap.get(holidayKey)
          const holidayName = holidayData?.name
          const holidayPurpose = holidayData?.purpose
          const isHoliday = !!holidayName

          return (
            <button
              key={date.toISOString()}
              type="button"
              className={[
                styles.dayCell,
                isCurrentMonth ? '' : styles.outsideMonth,
                isWeekend ? styles.weekendDay : '',
                isToday ? styles.today : '',
                isSingleSelection ? styles.selectedSingle : '',
                isStart ? styles.rangeStart : '',
                isEnd ? styles.rangeEnd : '',
                inRange ? styles.inRange : '',
                isHoliday ? styles.holiday : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => onSelectDate(date)}
              aria-label={date.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
              title={holidayName ? `${holidayName.replace(/^[^\s]*\s/, '')}\n${holidayPurpose}` : ''}
            >
              <span className={styles.dayNumber}>{dayLabel}</span>
              {isHoliday && (
                <span className={styles.holidayBadge} aria-label="Holiday">
                  {holidayName?.split(' ')[0]}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default CalendarGrid
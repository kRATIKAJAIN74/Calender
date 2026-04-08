import { useEffect, useMemo, useState } from 'react'
import CalendarGrid from './components/CalendarGrid'
import CalendarHeader from './components/CalendarHeader'
import HeroPanel from './components/HeroPanel'
import NotesPanel from './components/NotesPanel'
import ThemeToggle from './components/ThemeToggle'
import styles from './App.module.css'

const THEME_STORAGE_KEY = 'calendar_theme'
const NOTES_STORAGE_KEY = 'calendar_notes'
const REMINDERS_STORAGE_KEY = 'calendar_reminders'
const NOTIFIED_REMINDERS_STORAGE_KEY = 'calendar_notified_reminders'
const HOLIDAYS_VISIBILITY_KEY = 'calendar_holidays_visible'
const HOLIDAYS_DATA = [
  { month: 0, day: 1, name: '🎆 New Year Day', emoji: '🎆', purpose: 'Celebrates the start of a new year' },
  { month: 0, day: 26, name: '🇦🇺 Australia Day', emoji: '🇦🇺', purpose: 'National day of Australia, celebrates Australian culture' },
  { month: 1, day: 14, name: '💕 Valentine Day', emoji: '💕', purpose: 'Celebrates love and affection between couples' },
  { month: 2, day: 8, name: '👩 International Women Day', emoji: '👩', purpose: 'Celebrates womens achievements and advocates for gender equality' },
  { month: 2, day: 17, name: '🍀 St. Patrick Day', emoji: '🍀', purpose: 'Celebrates Irish culture and heritage' },
  { month: 3, day: 22, name: '🌍 Earth Day', emoji: '🌍', purpose: 'Promotes environmental awareness and protection' },
  { month: 4, day: 1, name: '🃏 May Day', emoji: '🃏', purpose: 'International labor day honoring workers rights' },
  { month: 4, day: 5, name: '👩 Motherhood Day', emoji: '👩', purpose: 'Honors mothers and celebrates motherhood' },
  { month: 5, day: 21, name: '👨 Fatherhood Day', emoji: '👨', purpose: 'Honors fathers and celebrates fatherhood' },
  { month: 6, day: 4, name: '🇺🇸 Independence Day', emoji: '🇺🇸', purpose: 'Celebrates American independence from British rule' },
  { month: 7, day: 15, name: '🙏 Assumption Day', emoji: '🙏', purpose: 'Catholic feast day celebrating Marys assumption into heaven' },
  { month: 8, day: 1, name: '🏢 Labour Day', emoji: '🏢', purpose: 'Honors workers contributions to economic growth' },
  { month: 9, day: 31, name: '🎃 Halloween', emoji: '🎃', purpose: 'Western celebration of costumes, candy, and spooky traditions' },
  { month: 10, day: 11, name: '🇮🇳 Diwali', emoji: '🇮🇳', purpose: 'Hindu festival of lights celebrating good over evil' },
  { month: 10, day: 28, name: '🦃 Thanksgiving', emoji: '🦃', purpose: 'Day to give thanks for blessings and family gatherings' },
  { month: 11, day: 25, name: '🎄 Christmas Day', emoji: '🎄', purpose: 'Celebrates the birth of Jesus Christ and winter holidays' },
  { month: 11, day: 26, name: '🎄 Boxing Day', emoji: '🎄', purpose: 'Day after Christmas for giving gifts to service workers' },
  { month: 11, day: 31, name: '🎉 New Year Eve', emoji: '🎉', purpose: 'Celebrates the last day of the year with festivities' },
]

const HERO_IMAGE_URLS = [
  'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1506784365847-bbad939e9335?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1200&q=80',
]

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function formatDateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getSelectionKey(startDate, endDate) {
  if (!startDate) {
    return ''
  }

  if (!endDate) {
    return `day:${formatDateKey(startDate)}`
  }

  const startKey = formatDateKey(startDate)
  const endKey = formatDateKey(endDate)
  return `range:${startKey}_${endKey}`
}

function App() {
  const today = useMemo(() => startOfDay(new Date()), [])
  const heroImageUrl = useMemo(() => {
    const randomIndex = Math.floor(Math.random() * HERO_IMAGE_URLS.length)
    return HERO_IMAGE_URLS[randomIndex]
  }, [])

  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  )
  const [selection, setSelection] = useState({ startDate: null, endDate: null })
  const [transitionDirection, setTransitionDirection] = useState('next')
  const [isPlannerOpen, setIsPlannerOpen] = useState(false)
  const [showHolidays, setShowHolidays] = useState(
    () => localStorage.getItem(HOLIDAYS_VISIBILITY_KEY) === 'true',
  )
  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_STORAGE_KEY) || 'light',
  )
  const [notesBySelection, setNotesBySelection] = useState(() => {
    try {
      const rawValue = localStorage.getItem(NOTES_STORAGE_KEY)
      return rawValue ? JSON.parse(rawValue) : {}
    } catch {
      return {}
    }
  })
  const [remindersBySelection, setRemindersBySelection] = useState(() => {
    try {
      const rawValue = localStorage.getItem(REMINDERS_STORAGE_KEY)
      return rawValue ? JSON.parse(rawValue) : {}
    } catch {
      return {}
    }
  })
  const [notifiedReminderIds, setNotifiedReminderIds] = useState(() => {
    try {
      const rawValue = localStorage.getItem(NOTIFIED_REMINDERS_STORAGE_KEY)
      const parsedValue = rawValue ? JSON.parse(rawValue) : []
      return Array.isArray(parsedValue) ? parsedValue : []
    } catch {
      return []
    }
  })
  const [notificationPermission, setNotificationPermission] = useState(() => {
    if (!('Notification' in window)) {
      return 'unsupported'
    }

    return Notification.permission
  })

  const selectionKey = useMemo(
    () => getSelectionKey(selection.startDate, selection.endDate),
    [selection.endDate, selection.startDate],
  )

  const activeNote = selectionKey ? notesBySelection[selectionKey] || '' : ''
  const activeReminders = selectionKey ? remindersBySelection[selectionKey] || [] : []

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  }, [theme])

  useEffect(() => {
    localStorage.setItem(HOLIDAYS_VISIBILITY_KEY, String(showHolidays))
  }, [showHolidays])

  useEffect(() => {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notesBySelection))
  }, [notesBySelection])

  useEffect(() => {
    localStorage.setItem(
      REMINDERS_STORAGE_KEY,
      JSON.stringify(remindersBySelection),
    )
  }, [remindersBySelection])

  useEffect(() => {
    localStorage.setItem(
      NOTIFIED_REMINDERS_STORAGE_KEY,
      JSON.stringify(notifiedReminderIds),
    )
  }, [notifiedReminderIds])

  useEffect(() => {
    if (notificationPermission !== 'granted') {
      return undefined
    }

    function checkDueReminders() {
      const now = Date.now()
      const notifiedSet = new Set(notifiedReminderIds)
      const nextTriggeredIds = []

      Object.values(remindersBySelection)
        .flat()
        .forEach((reminder) => {
          if (!reminder?.id || notifiedSet.has(reminder.id)) {
            return
          }

          const dueAt = new Date(reminder.dateTime).getTime()
          if (Number.isNaN(dueAt) || dueAt > now) {
            return
          }

          const formattedDate = new Date(reminder.dateTime).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          })

          new Notification('Calendar Reminder', {
            body: `${reminder.title} • ${formattedDate}`,
            tag: reminder.id,
          })

          nextTriggeredIds.push(reminder.id)
        })

      if (nextTriggeredIds.length > 0) {
        setNotifiedReminderIds((previousIds) => [
          ...new Set([...previousIds, ...nextTriggeredIds]),
        ])
      }
    }

    checkDueReminders()
    const intervalId = window.setInterval(checkDueReminders, 15000)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [notificationPermission, notifiedReminderIds, remindersBySelection])

  function goToPreviousMonth() {
    setTransitionDirection('prev')
    setCurrentMonth((prevMonth) =>
      new Date(prevMonth.getFullYear(), prevMonth.getMonth() - 1, 1),
    )
  }

  function goToNextMonth() {
    setTransitionDirection('next')
    setCurrentMonth((prevMonth) =>
      new Date(prevMonth.getFullYear(), prevMonth.getMonth() + 1, 1),
    )
  }

  function handleDateSelect(rawDate) {
    const selectedDate = startOfDay(rawDate)
    setCurrentMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1))

    setSelection((previousSelection) => {
      if (!previousSelection.startDate || previousSelection.endDate) {
        return { startDate: selectedDate, endDate: null }
      }

      const startDate = previousSelection.startDate
      if (selectedDate < startDate) {
        return { startDate: selectedDate, endDate: startDate }
      }

      return { startDate, endDate: selectedDate }
    })
  }

  function handleResetSelection() {
    setSelection({ startDate: null, endDate: null })
  }

  function handleThemeToggle() {
    setTheme((previousTheme) => (previousTheme === 'light' ? 'dark' : 'light'))
  }

  function handleToggleHolidays() {
    setShowHolidays((previousState) => !previousState)
  }

  function handleTogglePlanner() {
    setIsPlannerOpen((previousState) => !previousState)
  }

  function handleClosePlanner() {
    setIsPlannerOpen(false)
  }

  function handleNoteChange(nextValue) {
    if (!selectionKey) {
      return
    }

    setNotesBySelection((previousNotes) => ({
      ...previousNotes,
      [selectionKey]: nextValue,
    }))
  }

  function handleAddReminder(reminderInput) {
    if (!selectionKey) {
      return
    }

    const nextReminder = {
      id: `reminder-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: reminderInput.title,
      dateTime: reminderInput.dateTime,
      createdAt: new Date().toISOString(),
    }

    setRemindersBySelection((previousReminders) => {
      const existingForSelection = previousReminders[selectionKey] || []

      return {
        ...previousReminders,
        [selectionKey]: [...existingForSelection, nextReminder],
      }
    })
  }

  function handleDeleteReminder(reminderId) {
    if (!selectionKey) {
      return
    }

    setRemindersBySelection((previousReminders) => {
      const nextSelectionReminders = (previousReminders[selectionKey] || []).filter(
        (item) => item.id !== reminderId,
      )

      return {
        ...previousReminders,
        [selectionKey]: nextSelectionReminders,
      }
    })

    setNotifiedReminderIds((previousIds) =>
      previousIds.filter((id) => id !== reminderId),
    )
  }

  async function handleEnableNotifications() {
    if (!('Notification' in window)) {
      setNotificationPermission('unsupported')
      return
    }

    if (Notification.permission === 'granted') {
      setNotificationPermission('granted')
      return
    }

    const permission = await Notification.requestPermission()
    setNotificationPermission(permission)
  }

  return (
    <main className={styles.appShell}>
      <section className={styles.layout}>
        <HeroPanel
          currentMonth={currentMonth}
          selection={selection}
          onResetSelection={handleResetSelection}
          heroImageUrl={heroImageUrl}
        />

        <div className={styles.rightColumn}>
          <article className={styles.calendarCard}>
            <div className={styles.toolbarRow}>
              <CalendarHeader
                currentMonth={currentMonth}
                onPreviousMonth={goToPreviousMonth}
                onNextMonth={goToNextMonth}
              />
              <div className={styles.actionsRow}>
                <button
                  type="button"
                  className={styles.holidaysToggle}
                  onClick={handleToggleHolidays}
                  aria-label="Toggle holidays"
                  title={showHolidays ? 'Hide holidays' : 'Show holidays'}
                >
                  <span aria-hidden="true">🎉</span>
                </button>
                <ThemeToggle theme={theme} onToggleTheme={handleThemeToggle} />
                <button
                  type="button"
                  className={styles.inlinePlannerButton}
                  onClick={handleTogglePlanner}
                  aria-label="Open notes and reminder panel"
                >
                  <span aria-hidden="true">🗒</span>
                  <span>{isPlannerOpen ? 'Hide Planner' : 'Open Planner'}</span>
                </button>
              </div>
            </div>

            <CalendarGrid
              currentMonth={currentMonth}
              today={today}
              selection={selection}
              onSelectDate={handleDateSelect}
              transitionDirection={transitionDirection}
              holidays={showHolidays ? HOLIDAYS_DATA : []}
            />
          </article>
        </div>
      </section>

      <button
        type="button"
        className={styles.sidePlannerToggle}
        onClick={handleTogglePlanner}
        aria-label="Toggle notes and reminder panel"
      >
        <span aria-hidden="true">🗓</span>
      </button>

      <button
        type="button"
        className={`${styles.drawerBackdrop} ${isPlannerOpen ? styles.backdropOpen : ''}`}
        onClick={handleClosePlanner}
        aria-label="Close notes and reminder panel"
      />

      <aside
        className={`${styles.sideDrawer} ${isPlannerOpen ? styles.drawerOpen : ''}`}
        aria-hidden={!isPlannerOpen}
      >
        <div className={styles.drawerHeader}>
          <h3 className={styles.drawerTitle}>Notes & Reminders</h3>
          <button
            type="button"
            className={styles.drawerCloseButton}
            onClick={handleClosePlanner}
            aria-label="Close panel"
          >
            ✕
          </button>
        </div>

        <NotesPanel
          selection={selection}
          selectionKey={selectionKey}
          noteValue={activeNote}
          onChangeNote={handleNoteChange}
          reminders={activeReminders}
          onAddReminder={handleAddReminder}
          onDeleteReminder={handleDeleteReminder}
          notificationPermission={notificationPermission}
          onEnableNotifications={handleEnableNotifications}
        />
      </aside>
    </main>
  )
}

export default App

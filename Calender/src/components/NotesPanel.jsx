import { useMemo, useState } from 'react'
import styles from '../App.module.css'

function selectionTitle(selection) {
  if (!selection.startDate) {
    return 'No date selected'
  }

  if (!selection.endDate) {
    return selection.startDate.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  return `${selection.startDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })} - ${selection.endDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })}`
}

function NotesPanel({
  selection,
  selectionKey,
  noteValue,
  onChangeNote,
  reminders,
  onAddReminder,
  onDeleteReminder,
  notificationPermission,
  onEnableNotifications,
}) {
  const hasSelection = Boolean(selectionKey)
  const [reminderText, setReminderText] = useState('')
  const [reminderDateTime, setReminderDateTime] = useState('')

  const sortedReminders = useMemo(
    () => [...reminders].sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime)),
    [reminders],
  )

  function handleReminderSubmit(event) {
    event.preventDefault()
    if (!hasSelection || !reminderText.trim() || !reminderDateTime) {
      return
    }

    onAddReminder({
      title: reminderText.trim(),
      dateTime: reminderDateTime,
    })

    setReminderText('')
    setReminderDateTime('')
  }

  function getNotificationStatusLabel() {
    if (notificationPermission === 'granted') {
      return 'Browser alerts enabled'
    }

    if (notificationPermission === 'denied') {
      return 'Browser alerts blocked in settings'
    }

    if (notificationPermission === 'unsupported') {
      return 'Browser notifications are not supported'
    }

    return 'Enable browser alerts for on-time reminders'
  }

  return (
    <article className={styles.notesPanel}>
      <div className={styles.notesHeader}>
        <h3 className={styles.notesTitle}>Notes</h3>
        <p className={styles.notesMeta}>{selectionTitle(selection)}</p>
      </div>

      <textarea
        className={styles.notesInput}
        placeholder={
          hasSelection
            ? 'Write plans, reminders, or travel notes for this date selection...'
            : 'Select a date or range to start writing notes.'
        }
        value={noteValue}
        onChange={(event) => onChangeNote(event.target.value)}
        disabled={!hasSelection}
      />

      <p className={styles.notesHint}>
        Notes are auto-saved and restored for the same day or range.
      </p>

      <section className={styles.reminderSection}>
        <div className={styles.reminderTopRow}>
          <h4 className={styles.reminderTitle}>Date &amp; Time Reminder</h4>
          <button
            type="button"
            className={styles.enableAlertButton}
            onClick={onEnableNotifications}
            disabled={notificationPermission === 'granted'}
          >
            {notificationPermission === 'granted' ? 'Alerts On' : 'Enable Alerts'}
          </button>
        </div>
        <p className={styles.alertStatus}>{getNotificationStatusLabel()}</p>

        <form className={styles.reminderForm} onSubmit={handleReminderSubmit}>
          <input
            type="text"
            className={styles.reminderTextInput}
            placeholder="Reminder title (meeting, birthday, deadline...)"
            value={reminderText}
            onChange={(event) => setReminderText(event.target.value)}
            disabled={!hasSelection}
          />

          <input
            type="datetime-local"
            className={styles.reminderDateInput}
            value={reminderDateTime}
            onChange={(event) => setReminderDateTime(event.target.value)}
            disabled={!hasSelection}
          />

          <button
            type="submit"
            className={styles.reminderAddButton}
            disabled={!hasSelection || !reminderText.trim() || !reminderDateTime}
          >
            Add Reminder
          </button>
        </form>

        <ul className={styles.reminderList}>
          {sortedReminders.length === 0 ? (
            <li className={styles.reminderEmpty}>No reminders for this selection yet.</li>
          ) : (
            sortedReminders.map((item) => (
              <li key={item.id} className={styles.reminderItem}>
                <div>
                  <p className={styles.reminderItemTitle}>{item.title}</p>
                  <p className={styles.reminderItemTime}>
                    {new Date(item.dateTime).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })}
                  </p>
                </div>

                <button
                  type="button"
                  className={styles.reminderDeleteButton}
                  onClick={() => onDeleteReminder(item.id)}
                >
                  Delete
                </button>
              </li>
            ))
          )}
        </ul>
      </section>
    </article>
  )
}

export default NotesPanel
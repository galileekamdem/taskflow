import { isValidDateString } from '../utils/validators.js'

export function getTodayString(now = new Date()) {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function calculateDashboard(tasks, now = new Date()) {
  const total = tasks.length
  const completed = tasks.filter((task) => task.status === 'completed').length
  const pending = total - completed
  const today = getTodayString(now)
  const overdue = tasks.filter((task) => (
    task.status === 'pending'
    && isValidDateString(task.dueDate)
    && task.dueDate < today
  )).length

  return {
    total,
    completed,
    pending,
    overdue,
    progress: total === 0 ? 0 : Math.round((completed / total) * 100),
  }
}

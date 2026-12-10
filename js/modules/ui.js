import { calculateDashboard } from './dashboard.js'

const PRIORITY_LABELS = { low: 'Basse', normal: 'Normale', high: 'Haute' }

export function renderDashboard(tasks) {
  const stats = calculateDashboard(tasks)
  document.querySelector('#total-stat').textContent = String(stats.total)
  document.querySelector('#completed-stat').textContent = String(stats.completed)
  document.querySelector('#pending-stat').textContent = String(stats.pending)
  document.querySelector('#overdue-stat').textContent = String(stats.overdue)
  document.querySelector('#progress-caption').textContent = `${stats.progress}% accompli`
}

export function renderTasks(tasks, handlers) {
  const container = document.querySelector('#task-list')
  container.replaceChildren()

  document.querySelector('#result-count').textContent = `${tasks.length} tâche${tasks.length > 1 ? 's' : ''}`

  if (tasks.length === 0) {
    const empty = document.createElement('div')
    empty.className = 'empty-state'

    const icon = document.createElement('div')
    icon.className = 'empty-icon'
    icon.setAttribute('aria-hidden', 'true')
    icon.textContent = '✓'

    const title = document.createElement('h3')
    title.textContent = 'Aucune tâche à afficher'

    const copy = document.createElement('p')
    copy.textContent = 'Modifiez vos filtres ou créez une nouvelle tâche.'

    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'primary-button'
    button.dataset.openTaskDialog = ''
    button.textContent = 'Créer une tâche'
    button.addEventListener('click', () => document.querySelector('#task-dialog')?.showModal())

    empty.append(icon, title, copy, button)
    container.append(empty)
    return
  }

  tasks.forEach((task) => container.append(createTaskCard(task, handlers)))
}

function createTaskCard(task, handlers) {
  const article = document.createElement('article')
  article.className = `task-card${task.status === 'completed' ? ' is-completed' : ''}`
  article.dataset.taskId = task.id

  const toggle = document.createElement('button')
  toggle.type = 'button'
  toggle.className = 'task-toggle'
  toggle.setAttribute('aria-label', task.status === 'completed' ? 'Réactiver la tâche' : 'Marquer la tâche comme terminée')
  toggle.textContent = task.status === 'completed' ? '✓' : ''
  toggle.addEventListener('click', () => handlers.onToggle(task.id))

  const content = document.createElement('div')
  content.className = 'task-content'

  const title = document.createElement('h3')
  title.textContent = task.title

  const description = document.createElement('p')
  description.textContent = task.description || 'Aucune description'
  description.className = task.description ? 'task-description' : 'task-description is-muted'

  const meta = document.createElement('div')
  meta.className = 'task-meta'
  meta.append(createMetaBadge(task.category, 'category'))
  meta.append(createMetaBadge(PRIORITY_LABELS[task.priority], `priority-${task.priority}`))

  if (task.dueDate) {
    const due = document.createElement('span')
    due.className = 'task-due'
    due.textContent = `Échéance: ${task.dueDate}`
    meta.append(due)
  }

  content.append(title, description, meta)

  const actions = document.createElement('div')
  actions.className = 'task-actions'

  const edit = document.createElement('button')
  edit.type = 'button'
  edit.className = 'task-action'
  edit.textContent = 'Modifier'
  edit.addEventListener('click', () => handlers.onEdit(task))

  const remove = document.createElement('button')
  remove.type = 'button'
  remove.className = 'task-action danger'
  remove.textContent = 'Supprimer'
  remove.addEventListener('click', () => handlers.onDelete(task.id))

  actions.append(edit, remove)
  article.append(toggle, content, actions)
  return article
}

function createMetaBadge(text, className) {
  const badge = document.createElement('span')
  badge.className = `task-badge ${className}`
  badge.textContent = text
  return badge
}

export function showToast(message) {
  const region = document.querySelector('#toast-region')
  const toast = document.createElement('div')
  toast.className = 'toast'
  toast.setAttribute('role', 'status')
  toast.textContent = message
  region.append(toast)
  window.setTimeout(() => toast.remove(), 3200)
}

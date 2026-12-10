import { createTask, updateTask, deleteTask, toggleTaskStatus } from './modules/taskManager.js'
import { validateTaskInput } from './utils/validators.js'
import { filterTasks, sortTasks } from './modules/filters.js'
import { renderDashboard, renderTasks, showToast } from './modules/ui.js'
import {
  loadTasks,
  saveTasks,
  loadPreferences,
  savePreferences,
  exportTasksJson,
  parseTasksImport,
} from './modules/storage.js'

let tasks = []
let taskPendingDeletion = null

const filters = {
  search: '',
  category: 'all',
  status: 'all',
  priority: 'all',
  sort: 'created-desc',
}

function restoreTasks() {
  try {
    tasks = loadTasks()
  } catch (error) {
    tasks = []
    window.setTimeout(() => showToast(error.message), 0)
  }
}

function restorePreferences() {
  const preferences = loadPreferences()
  document.documentElement.dataset.theme = preferences.theme
  const themeButton = document.querySelector('#theme-button')
  if (themeButton) {
    themeButton.textContent = preferences.theme === 'dark' ? '☀' : '☾'
    themeButton.setAttribute('aria-label', preferences.theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre')
  }
}

export function initApp() {
  document.documentElement.dataset.app = 'taskflow'
  restorePreferences()
  restoreTasks()
  wireShellInteractions()
  wireTaskInteractions()
  refresh()
}

function wireShellInteractions() {
  const menuButton = document.querySelector('#menu-button')
  const taskDialog = document.querySelector('#task-dialog')

  menuButton?.addEventListener('click', () => {
    const isOpen = document.body.classList.toggle('menu-open')
    menuButton.setAttribute('aria-expanded', String(isOpen))
  })

  document.querySelectorAll('[data-open-task-dialog], #add-task-button').forEach((button) => {
    button.addEventListener('click', () => taskDialog?.showModal())
  })

  document.querySelectorAll('[data-close-task-dialog]').forEach((button) => {
    button.addEventListener('click', () => taskDialog?.close())
  })

  document.querySelector('#theme-button')?.addEventListener('click', (event) => {
    const isDark = document.documentElement.dataset.theme === 'dark'
    const theme = isDark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    try {
      savePreferences({ theme })
    } catch (error) {
      showToast(error.message)
    }
    event.currentTarget.setAttribute('aria-label', isDark ? 'Activer le mode sombre' : 'Activer le mode clair')
    event.currentTarget.textContent = isDark ? '☾' : '☀'
  })

  document.querySelectorAll('[data-view], [data-category]').forEach((button) => {
    button.addEventListener('click', () => {
      document.body.classList.remove('menu-open')
      menuButton?.setAttribute('aria-expanded', 'false')
    })
  })
}

function wireTaskInteractions() {
  const form = document.querySelector('#task-form')
  const dialog = document.querySelector('#task-dialog')
  const confirmDialog = document.querySelector('#confirm-dialog')

  form?.addEventListener('submit', (event) => {
    event.preventDefault()
    const input = getTaskFormInput()
    const validation = validateTaskInput(input)

    document.querySelector('#title-error').textContent = validation.errors.title ?? ''
    if (!validation.isValid) {
      document.querySelector('#task-title')?.focus()
      showToast('Vérifiez les informations de la tâche.')
      return
    }

    const taskId = document.querySelector('#task-id').value
    if (taskId) {
      tasks = tasks.map((task) => task.id === taskId ? updateTask(task, input) : task)
      showToast('Tâche modifiée.')
    } else {
      tasks = [createTask(input), ...tasks]
      showToast('Tâche créée.')
    }

    resetTaskForm()
    dialog.close()
    refresh()
  })

  document.querySelector('#search-input')?.addEventListener('input', (event) => {
    filters.search = event.target.value
    refresh()
  })
  document.querySelector('#category-filter')?.addEventListener('change', (event) => {
    filters.category = event.target.value
    refresh()
  })
  document.querySelector('#status-filter')?.addEventListener('change', (event) => {
    filters.status = event.target.value
    refresh()
  })
  document.querySelector('#priority-filter')?.addEventListener('change', (event) => {
    filters.priority = event.target.value
    refresh()
  })
  document.querySelector('#sort-select')?.addEventListener('change', (event) => {
    filters.sort = event.target.value
    refresh()
  })

  document.querySelectorAll('[data-view]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-view]').forEach((item) => {
        item.classList.toggle('active', item === button)
        item.removeAttribute('aria-current')
      })
      button.setAttribute('aria-current', 'page')
      filters.status = button.dataset.view === 'all' ? 'all' : button.dataset.view
      document.querySelector('#status-filter').value = filters.status
      refresh()
    })
  })

  document.querySelectorAll('[data-category]').forEach((button) => {
    button.addEventListener('click', () => {
      filters.category = button.dataset.category
      document.querySelector('#category-filter').value = filters.category
      refresh()
    })
  })

  confirmDialog?.addEventListener('close', () => {
    if (confirmDialog.returnValue !== 'confirm' || !taskPendingDeletion) return
    tasks = deleteTask(tasks, taskPendingDeletion)
    taskPendingDeletion = null
    showToast('Tâche supprimée.')
    refresh()
  })

  document.querySelector('#export-button')?.addEventListener('click', () => {
    try {
      exportTasksJson(tasks)
      showToast('Export JSON généré.')
    } catch (error) {
      showToast(`Export impossible: ${error.message}`)
    }
  })

  document.querySelector('#import-input')?.addEventListener('change', async (event) => {
    const input = event.target
    try {
      const importedTasks = await parseTasksImport(input.files?.[0])
      tasks = importedTasks
      persistTasks()
      showToast(`${tasks.length} tâche${tasks.length > 1 ? 's' : ''} importée${tasks.length > 1 ? 's' : ''}.`)
      refresh()
    } catch (error) {
      showToast(error.message)
    } finally {
      input.value = ''
    }
  })
}

function getTaskFormInput() {
  return {
    title: document.querySelector('#task-title').value,
    description: document.querySelector('#task-description').value,
    category: document.querySelector('#task-category').value,
    priority: document.querySelector('#task-priority').value,
    dueDate: document.querySelector('#task-due-date').value,
  }
}

function resetTaskForm() {
  document.querySelector('#task-form').reset()
  document.querySelector('#task-id').value = ''
  document.querySelector('#task-dialog-title').textContent = 'Nouvelle tâche'
  document.querySelector('#task-submit-button').textContent = 'Créer la tâche'
  document.querySelector('#title-error').textContent = ''
  document.querySelector('#task-priority').value = 'normal'
  document.querySelector('#task-category').value = 'Personnel'
}

function openTaskForEdit(task) {
  document.querySelector('#task-id').value = task.id
  document.querySelector('#task-title').value = task.title
  document.querySelector('#task-description').value = task.description
  document.querySelector('#task-category').value = task.category
  document.querySelector('#task-priority').value = task.priority
  document.querySelector('#task-due-date').value = task.dueDate ?? ''
  document.querySelector('#task-dialog-title').textContent = 'Modifier la tâche'
  document.querySelector('#task-submit-button').textContent = 'Enregistrer'
  document.querySelector('#task-dialog')?.showModal()
}

function requestTaskDeletion(taskId) {
  taskPendingDeletion = taskId
  document.querySelector('#confirm-dialog')?.showModal()
}

function persistTasks() {
  try {
    saveTasks(tasks)
  } catch (error) {
    showToast(error.message)
  }
}

function refresh() {
  persistTasks()
  renderDashboard(tasks)
  const filtered = filterTasks(tasks, filters)
  const sorted = sortTasks(filtered, filters.sort)
  renderTasks(sorted, {
    onToggle: (taskId) => {
      tasks = tasks.map((task) => task.id === taskId ? toggleTaskStatus(task) : task)
      showToast('Statut de la tâche mis à jour.')
      refresh()
    },
    onEdit: openTaskForEdit,
    onDelete: requestTaskDeletion,
  })
}

initApp()

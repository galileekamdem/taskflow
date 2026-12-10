export const CATEGORIES = ['Personnel', 'Travail', 'Études', 'Projets']
export const PRIORITIES = ['low', 'normal', 'high']

export function validateTaskInput(input) {
  const errors = {}
  const title = typeof input.title === 'string' ? input.title.trim() : ''
  const description = typeof input.description === 'string' ? input.description.trim() : ''

  if (!title) {
    errors.title = 'Le titre est obligatoire.'
  } else if (title.length > 120) {
    errors.title = 'Le titre ne doit pas dépasser 120 caractères.'
  }

  if (description.length > 1000) {
    errors.description = 'La description ne doit pas dépasser 1000 caractères.'
  }

  if (!CATEGORIES.includes(input.category)) {
    errors.category = 'Catégorie invalide.'
  }

  if (!PRIORITIES.includes(input.priority)) {
    errors.priority = 'Priorité invalide.'
  }

  if (input.dueDate && !isValidDateString(input.dueDate)) {
    errors.dueDate = 'Date limite invalide.'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function isValidDateString(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

export function validateTask(task) {
  if (!task || typeof task !== 'object') return false
  if (typeof task.id !== 'string' || !task.id) return false
  if (typeof task.title !== 'string' || !task.title.trim() || task.title.length > 120) return false
  if (typeof task.description !== 'string' || task.description.length > 1000) return false
  if (!CATEGORIES.includes(task.category) || !PRIORITIES.includes(task.priority)) return false
  if (!['pending', 'completed'].includes(task.status)) return false
  if (typeof task.createdAt !== 'string' || Number.isNaN(Date.parse(task.createdAt))) return false
  if (task.dueDate !== null && !isValidDateString(task.dueDate)) return false
  return true
}

export function validateImportPayload(payload) {
  if (!Array.isArray(payload)) return { isValid: false, reason: 'Le fichier doit contenir un tableau de tâches.' }
  if (payload.length > 10000) return { isValid: false, reason: 'Le fichier dépasse la limite de 10 000 tâches.' }
  if (!payload.every(validateTask)) {
    return { isValid: false, reason: 'Une ou plusieurs tâches ont un format invalide.' }
  }
  return { isValid: true, tasks: payload }
}

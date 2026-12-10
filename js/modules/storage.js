import { validateImportPayload, validateTask } from '../utils/validators.js'

export const TASKS_STORAGE_KEY = 'taskflow.tasks'
export const PREFERENCES_STORAGE_KEY = 'taskflow.preferences'

export function loadTasks(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(TASKS_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed) || !parsed.every(validateTask)) {
      throw new Error('Les données locales TaskFlow sont invalides.')
    }
    return parsed
  } catch (error) {
    throw new Error(`Impossible de restaurer les tâches: ${error.message}`)
  }
}

export function saveTasks(tasks, storage = globalThis.localStorage) {
  try {
    storage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks))
  } catch (error) {
    throw new Error(`Impossible d'enregistrer les tâches: ${error.message}`)
  }
}

export function loadPreferences(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(PREFERENCES_STORAGE_KEY)
    if (!raw) return { theme: 'light' }
    const parsed = JSON.parse(raw)
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
    }
  } catch {
    return { theme: 'light' }
  }
}

export function savePreferences(preferences, storage = globalThis.localStorage) {
  try {
    storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences))
  } catch (error) {
    throw new Error(`Impossible d'enregistrer les préférences: ${error.message}`)
  }
}

export function exportTasksJson(tasks) {
  const content = JSON.stringify(tasks, null, 2)
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `taskflow-${new Date().toISOString().slice(0, 10)}.json`
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export async function parseTasksImport(file) {
  if (!file) throw new Error('Aucun fichier sélectionné.')
  if (file.size > 5 * 1024 * 1024) throw new Error('Le fichier dépasse la taille maximale de 5 Mo.')

  let parsed
  try {
    parsed = JSON.parse(await file.text())
  } catch {
    throw new Error('Le fichier JSON est illisible.')
  }

  const validation = validateImportPayload(parsed)
  if (!validation.isValid) throw new Error(validation.reason)
  return validation.tasks
}

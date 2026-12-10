import { describe, expect, it } from 'vitest'
import {
  loadPreferences,
  loadTasks,
  PREFERENCES_STORAGE_KEY,
  savePreferences,
  saveTasks,
  TASKS_STORAGE_KEY,
} from '../js/modules/storage.js'

function createMemoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial))
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null
    },
    setItem(key, value) {
      values.set(key, String(value))
    },
  }
}

const validTask = {
  id: 'task-1',
  title: 'Sauvegarder',
  description: '',
  category: 'Projets',
  priority: 'high',
  createdAt: '2026-12-10T08:30:00.000Z',
  dueDate: null,
  status: 'pending',
}

describe('storage', () => {
  it('saves and restores tasks', () => {
    const storage = createMemoryStorage()
    saveTasks([validTask], storage)
    expect(loadTasks(storage)).toEqual([validTask])
  })

  it('returns an empty task list when no data exists', () => {
    expect(loadTasks(createMemoryStorage())).toEqual([])
  })

  it('rejects invalid stored JSON', () => {
    const storage = createMemoryStorage({ [TASKS_STORAGE_KEY]: '{invalid' })
    expect(() => loadTasks(storage)).toThrow(/restaurer les tâches/)
  })

  it('rejects stored tasks with invalid fields', () => {
    const storage = createMemoryStorage({
      [TASKS_STORAGE_KEY]: JSON.stringify([{ ...validTask, title: '' }]),
    })
    expect(() => loadTasks(storage)).toThrow(/invalides/)
  })

  it('saves and restores display preferences', () => {
    const storage = createMemoryStorage()
    savePreferences({ theme: 'dark' }, storage)
    expect(loadPreferences(storage)).toEqual({ theme: 'dark' })
    expect(storage.getItem(PREFERENCES_STORAGE_KEY)).toContain('dark')
  })
})

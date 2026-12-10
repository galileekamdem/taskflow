import { describe, expect, it } from 'vitest'
import {
  isValidDateString,
  validateImportPayload,
  validateTask,
  validateTaskInput,
} from '../js/utils/validators.js'

describe('validators', () => {
  it('rejects an empty title and invalid enums', () => {
    const result = validateTaskInput({
      title: ' ',
      description: '',
      category: 'Invalide',
      priority: 'urgent',
      dueDate: '',
    })
    expect(result.isValid).toBe(false)
    expect(result.errors.title).toBeDefined()
    expect(result.errors.category).toBeDefined()
    expect(result.errors.priority).toBeDefined()
  })

  it('validates real calendar dates', () => {
    expect(isValidDateString('2024-02-29')).toBe(true)
    expect(isValidDateString('2025-02-29')).toBe(false)
    expect(isValidDateString('10/12/2026')).toBe(false)
  })

  it('accepts a valid task and rejects malformed imports', () => {
    const task = {
      id: 'task-1',
      title: 'Test',
      description: '',
      category: 'Travail',
      priority: 'normal',
      createdAt: '2026-12-10T08:30:00.000Z',
      dueDate: null,
      status: 'pending',
    }

    expect(validateTask(task)).toBe(true)
    expect(validateImportPayload([task]).isValid).toBe(true)
    expect(validateImportPayload({ tasks: [task] }).isValid).toBe(false)
    expect(validateImportPayload([{ ...task, status: 'unknown' }]).isValid).toBe(false)
  })
})

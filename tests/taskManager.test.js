import { describe, expect, it } from 'vitest'
import {
  createTask,
  deleteTask,
  toggleTaskStatus,
  updateTask,
} from '../js/modules/taskManager.js'
import { filterTasks, sortTasks } from '../js/modules/filters.js'
import { calculateDashboard } from '../js/modules/dashboard.js'

const input = {
  title: '  Préparer le portfolio  ',
  description: '  Ajouter les captures  ',
  category: 'Projets',
  priority: 'high',
  dueDate: '2026-12-20',
}

describe('taskManager', () => {
  it('creates a task with normalized fields and pending status', () => {
    const now = new Date('2026-12-10T08:30:00.000Z')
    const task = createTask(input, now)

    expect(task.id).toBeTypeOf('string')
    expect(task.title).toBe('Préparer le portfolio')
    expect(task.description).toBe('Ajouter les captures')
    expect(task.status).toBe('pending')
    expect(task.createdAt).toBe(now.toISOString())
  })

  it('updates editable fields without changing identity or status', () => {
    const original = createTask(input)
    const updated = updateTask(original, {
      ...input,
      title: 'Réviser le portfolio',
      priority: 'low',
    })

    expect(updated.id).toBe(original.id)
    expect(updated.status).toBe(original.status)
    expect(updated.title).toBe('Réviser le portfolio')
    expect(updated.priority).toBe('low')
  })

  it('deletes only the selected task', () => {
    const first = createTask(input)
    const second = createTask({ ...input, title: 'Écrire le README' })
    expect(deleteTask([first, second], first.id)).toEqual([second])
  })

  it('toggles pending and completed statuses', () => {
    const task = createTask(input)
    expect(toggleTaskStatus(task).status).toBe('completed')
    expect(toggleTaskStatus(toggleTaskStatus(task)).status).toBe('pending')
  })
})

describe('filters and dashboard', () => {
  const tasks = [
    { ...createTask(input), dueDate: '2026-12-11', priority: 'high' },
    { ...createTask({ ...input, title: 'Acheter du café', category: 'Personnel', priority: 'low' }), status: 'completed', dueDate: null },
  ]

  it('combines search, category, status and priority filters', () => {
    const result = filterTasks(tasks, {
      search: 'café',
      category: 'Personnel',
      status: 'completed',
      priority: 'low',
    })
    expect(result).toHaveLength(1)
  })

  it('sorts tasks by priority and creation date', () => {
    expect(sortTasks(tasks, 'priority-desc')[0].priority).toBe('high')
    expect(sortTasks(tasks, 'priority-asc')[0].priority).toBe('low')
  })

  it('calculates totals, overdue tasks and progress', () => {
    const stats = calculateDashboard(tasks, new Date('2026-12-12T12:00:00.000Z'))
    expect(stats.total).toBe(2)
    expect(stats.completed).toBe(1)
    expect(stats.pending).toBe(1)
    expect(stats.overdue).toBe(1)
    expect(stats.progress).toBe(50)
  })
})

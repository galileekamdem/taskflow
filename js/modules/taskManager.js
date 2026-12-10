export function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID()
  }
  return `task-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function createTask(input, now = new Date()) {
  return {
    id: createId(),
    title: input.title.trim(),
    description: input.description?.trim() ?? '',
    category: input.category,
    priority: input.priority,
    createdAt: now.toISOString(),
    dueDate: input.dueDate || null,
    status: 'pending',
  }
}

export function updateTask(task, input) {
  return {
    ...task,
    title: input.title.trim(),
    description: input.description?.trim() ?? '',
    category: input.category,
    priority: input.priority,
    dueDate: input.dueDate || null,
  }
}

export function deleteTask(tasks, taskId) {
  return tasks.filter((task) => task.id !== taskId)
}

export function toggleTaskStatus(task) {
  return {
    ...task,
    status: task.status === 'completed' ? 'pending' : 'completed',
  }
}

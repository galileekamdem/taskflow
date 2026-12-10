const PRIORITY_RANK = { low: 1, normal: 2, high: 3 }

export function filterTasks(tasks, filters) {
  const search = filters.search.trim().toLowerCase()

  return tasks.filter((task) => {
    const matchesSearch = !search || task.title.toLowerCase().includes(search)
    const matchesCategory = filters.category === 'all' || task.category === filters.category
    const matchesStatus = filters.status === 'all' || task.status === filters.status
    const matchesPriority = filters.priority === 'all' || task.priority === filters.priority
    return matchesSearch && matchesCategory && matchesStatus && matchesPriority
  })
}

export function sortTasks(tasks, sortType) {
  const sorted = [...tasks]

  if (sortType === 'created-asc') {
    return sorted.sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt))
  }
  if (sortType === 'created-desc') {
    return sorted.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
  }
  if (sortType === 'due-date') {
    return sorted.sort((a, b) => {
      if (!a.dueDate) return 1
      if (!b.dueDate) return -1
      return a.dueDate.localeCompare(b.dueDate)
    })
  }
  if (sortType === 'priority-desc') {
    return sorted.sort((a, b) => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority])
  }
  if (sortType === 'priority-asc') {
    return sorted.sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
  }
  return sorted
}

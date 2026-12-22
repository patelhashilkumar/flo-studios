const COLUMNS = {
  Type: (item) => item.type,
  ID: (item) => item.id,
  Date: (item) => new Date(item.createdAt).toLocaleString(),
  Status: (item) => item.status,
  Starred: (item) => (item.starred ? 'Yes' : 'No'),
  Name: (item) => item.name,
  Email: (item) => item.email,
  Phone: (item) => item.phone,
  'Service / Role': (item) => item.service || item.role,
  Region: (item) => item.region,
  'Resume Attached': (item) => item.resumeName || 'No',
  'Portfolio / Profile': (item) => item.portfolioUrl,
  'Message / Pitch': (item) => item.message || item.coverNote,
}

// A cell starting with one of these would run as a formula in Excel, so it gets a leading quote mark
function csvCell(value) {
  const cell = String(value || '').replace(/"/g, '""').replace(/[\r\n]+/g, ' ')
  return `"${/^[=+\-@\t]/.test(cell) ? "'" : ''}${cell}"`
}

export function toCsv(items) {
  const rows = items.map((item) => Object.values(COLUMNS).map((read) => csvCell(read(item))).join(','))
  return [Object.keys(COLUMNS).join(','), ...rows].join('\n')
}

export function downloadSubmissions(items, format) {
  const content = format === 'csv' ? toCsv(items) : JSON.stringify(items, null, 2)
  const url = URL.createObjectURL(new Blob([content], { type: format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `flo_studios_submissions_${new Date().toISOString().slice(0, 10)}.${format}`
  link.click()
  URL.revokeObjectURL(url)
}

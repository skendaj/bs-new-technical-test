/** Format a date to YYYY-MM-DD.
 * @param {string} isoDateString - The ISO date string
 * @returns {string} - The formatted date
 * @example
 * formatDateToYYYYMMDD('2021-01-01T00:00:00.000Z') // '2021-01-01'
 */
export function formatDateToYYYYMMDD(isoDateString) {
  const date = new Date(isoDateString)
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  const formattedMonth = month < 10 ? `0${month}` : month
  const formattedDay = day < 10 ? `0${day}` : day
  return `${year}-${formattedMonth}-${formattedDay}`
}

/**
 * Format a number as a currency string prefixed with €.
 * @param {number|string} amount
 * @returns {string} e.g. "€1,250.00"
 */
export function formatCurrency(amount) {
  return `€${Number(amount || 0).toFixed(2)}`
}

/**
 * Determine the budget status label and CSS class for a project.
 * @param {number} spent - Total amount spent
 * @param {number} budget - Project budget
 * @returns {{ label: string, className: string }}
 */
export function getBudgetState(spent, budget) {
  if (budget <= 0) {
    return {
      label: "No budget",
      className: "inline-flex items-center rounded border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground",
    }
  }

  const ratio = spent / budget

  if (ratio > 1) {
    return {
      label: "Over budget",
      className: "inline-flex items-center rounded border border-lightred bg-lightred px-2 py-0.5 text-xs font-semibold text-white",
    }
  }

  if (ratio >= 0.8) {
    return {
      label: "Approaching limit",
      className: "inline-flex items-center rounded border border-lightyellow bg-lightyellow px-2 py-0.5 text-xs font-semibold text-white",
    }
  }

  return {
    label: "Under budget",
    className: "inline-flex items-center rounded border border-lightgreen bg-lightgreen px-2 py-0.5 text-xs font-semibold text-white",
  }
}

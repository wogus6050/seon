import { startOfWeek, format, subWeeks, addDays } from 'date-fns'

export function getWeekStart(date: Date = new Date()): string {
  return format(startOfWeek(date, { weekStartsOn: 1 }), 'yyyy-MM-dd')
}

export function getWeekLabel(startDate: string, endDate?: string): string {
  if (endDate) {
    const s = new Date(startDate)
    const e = new Date(endDate)
    return `${s.getFullYear()}.${s.getMonth() + 1}.${s.getDate()}. ~ ${e.getFullYear()}.${e.getMonth() + 1}.${e.getDate()}.`
  }
  const s = new Date(startDate)
  const e = addDays(s, 4)
  return `${s.getFullYear()}.${s.getMonth() + 1}.${s.getDate()}. ~ ${e.getFullYear()}.${e.getMonth() + 1}.${e.getDate()}.`
}

export function getPastWeekStarts(count: number = 12): string[] {
  const weeks: string[] = []
  const now = new Date()
  for (let i = 0; i < count; i++) {
    weeks.push(getWeekStart(subWeeks(now, i)))
  }
  return weeks
}

export function isThisWeek(dateStr: string | null, weekStartDate: string, weekEndDate: string): boolean {
  if (!dateStr || dateStr === '추후') return false
  const match = dateStr.match(/^(\d{1,2})\/(\d{1,2})$/)
  if (!match) return false
  const year = new Date(weekStartDate).getFullYear()
  const month = parseInt(match[1])
  const day = parseInt(match[2])
  const date = new Date(year, month - 1, day)
  const start = new Date(weekStartDate)
  const end = new Date(weekEndDate)
  end.setDate(end.getDate() + 1) // end는 포함
  return date >= start && date <= end
}

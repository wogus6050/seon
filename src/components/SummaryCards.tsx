'use client'

import { Card, CardContent } from '@/components/ui/card'
import type { Project, Week } from '@/lib/database.types'
import { isThisWeek } from '@/lib/week'
import { DollarSign, Building2, Clock, AlertCircle } from 'lucide-react'

interface Props {
  projects: Project[]
  week: Week | null
}

export default function SummaryCards({ projects, week }: Props) {
  const totalFee = projects.reduce((sum, p) => sum + (p.fee_billion ?? 0), 0)
  const openCount = projects.filter(p => p.status === '개찰').length
  const activeCount = projects.filter(p => p.status === '진행중').length
  const deadlineCount = week
    ? projects.filter(p =>
        isThisWeek(p.submitted_at, week.start_date, week.end_date) ||
        isThisWeek(p.bidding_at, week.start_date, week.end_date) ||
        isThisWeek(p.presentation_at, week.start_date, week.end_date)
      ).length
    : 0

  const cards = [
    {
      label: '총 용역비',
      value: `${totalFee.toFixed(2)}억`,
      icon: DollarSign,
      color: 'text-violet-600',
      bg: 'bg-violet-50',
    },
    {
      label: '개찰',
      value: `${openCount}건`,
      icon: Building2,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      label: '진행중',
      value: `${activeCount}건`,
      icon: Clock,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: '이번 주 마감',
      value: `${deadlineCount}건`,
      icon: AlertCircle,
      color: deadlineCount > 0 ? 'text-red-600' : 'text-slate-500',
      bg: deadlineCount > 0 ? 'bg-red-50' : 'bg-slate-50',
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => (
        <Card key={c.label} className="border border-slate-200 shadow-none">
          <CardContent className="p-5 flex items-center gap-4">
            <div className={`${c.bg} ${c.color} p-2.5 rounded-lg`}>
              <c.icon size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-medium">{c.label}</p>
              <p className={`text-xl font-semibold ${c.color}`}>{c.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

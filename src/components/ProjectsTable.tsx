'use client'

import { useState } from 'react'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import type { Project, Week } from '@/lib/database.types'
import { isThisWeek } from '@/lib/week'
import ProjectFormDialog from './ProjectFormDialog'
import { cn } from '@/lib/utils'

interface Props {
  projects: Project[]
  week: Week
  onAdd: (data: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => Promise<{ error: unknown }>
  onUpdate: (id: string, data: Partial<Project>) => Promise<{ error: unknown }>
  onDelete: (id: string) => Promise<{ error: unknown }>
}

export default function ProjectsTable({ projects, week, onAdd, onUpdate, onDelete }: Props) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Project | undefined>()

  const handleSave = async (data: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => {
    if (editing) return onUpdate(editing.id, data)
    return onAdd(data)
  }

  const handleEdit = (p: Project) => { setEditing(p); setDialogOpen(true) }
  const handleAdd = () => { setEditing(undefined); setDialogOpen(true) }

  const handleDelete = async (id: string) => {
    if (!confirm('삭제하시겠습니까?')) return
    await onDelete(id)
  }

  const isDeadline = (p: Project) =>
    isThisWeek(p.submitted_at, week.start_date, week.end_date) ||
    isThisWeek(p.bidding_at, week.start_date, week.end_date) ||
    isThisWeek(p.presentation_at, week.start_date, week.end_date)

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">1) 수행 Project (공동수행)</h2>
        <Button size="sm" variant="outline" onClick={handleAdd} className="h-8 gap-1.5">
          <Plus size={14} /> 추가
        </Button>
      </div>

      <div className="rounded-lg border border-slate-200 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead className="w-16 text-center">구분</TableHead>
              <TableHead className="w-8 text-center">#</TableHead>
              <TableHead>용역명</TableHead>
              <TableHead className="w-16 text-center">단장</TableHead>
              <TableHead className="w-14 text-center">제출일</TableHead>
              <TableHead className="w-14 text-center">발표/면접</TableHead>
              <TableHead className="w-14 text-center">개찰일</TableHead>
              <TableHead className="w-16 text-center">용역비(억)</TableHead>
              <TableHead>내용</TableHead>
              <TableHead className="w-16"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} className="text-center text-slate-400 py-8 text-sm">
                  프로젝트가 없습니다. 추가 버튼을 눌러 입력하세요.
                </TableCell>
              </TableRow>
            )}
            {projects.map((p) => (
              <TableRow
                key={p.id}
                className={cn(
                  'hover:bg-slate-50 transition-colors',
                  isDeadline(p) && 'bg-amber-50 hover:bg-amber-100'
                )}
              >
                <TableCell className="text-center">
                  <Badge
                    className={cn(
                      'text-xs font-medium',
                      p.status === '개찰'
                        ? 'bg-amber-100 text-amber-700 hover:bg-amber-100'
                        : 'bg-blue-100 text-blue-700 hover:bg-blue-100'
                    )}
                    variant="secondary"
                  >
                    {p.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-center text-slate-500 text-sm">{p.seq}</TableCell>
                <TableCell className="text-sm font-medium max-w-[200px]">{p.name}</TableCell>
                <TableCell className="text-center text-sm">{p.director}</TableCell>
                <TableCell className={cn('text-center text-sm', isThisWeek(p.submitted_at, week.start_date, week.end_date) && 'text-red-600 font-semibold')}>
                  {p.submitted_at}
                </TableCell>
                <TableCell className={cn('text-center text-sm', isThisWeek(p.presentation_at, week.start_date, week.end_date) && 'text-red-600 font-semibold')}>
                  {p.presentation_at}
                </TableCell>
                <TableCell className={cn('text-center text-sm', isThisWeek(p.bidding_at, week.start_date, week.end_date) && 'text-red-600 font-semibold')}>
                  {p.bidding_at}
                </TableCell>
                <TableCell className="text-center text-sm font-medium">
                  {p.fee_billion != null ? Number(p.fee_billion).toFixed(2) : '-'}
                </TableCell>
                <TableCell className="text-xs text-slate-500 max-w-[160px]">{p.note}</TableCell>
                <TableCell>
                  <div className="flex gap-1 justify-end">
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-slate-700" onClick={() => handleEdit(p)}>
                      <Pencil size={13} />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-400 hover:text-red-600" onClick={() => handleDelete(p.id)}>
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ProjectFormDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(undefined) }}
        onSave={handleSave}
        weekId={week.id}
        initial={editing}
      />
    </div>
  )
}

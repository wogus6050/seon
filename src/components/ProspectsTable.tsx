'use client'

import { useState } from 'react'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import type { ProspectProject } from '@/lib/database.types'
import ProspectFormDialog from './ProspectFormDialog'

interface Props {
  prospects: ProspectProject[]
  weekStart: string
  onAdd: (data: Omit<ProspectProject, 'id' | 'created_at' | 'updated_at'>) => Promise<{ error: unknown }>
  onUpdate: (id: string, data: Partial<ProspectProject>) => Promise<{ error: unknown }>
  onDelete: (id: string) => Promise<{ error: unknown }>
}

export default function ProspectsTable({ prospects, weekStart, onAdd, onUpdate, onDelete }: Props) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<ProspectProject | undefined>()

  const handleSave = async (data: Omit<ProspectProject, 'id' | 'created_at' | 'updated_at'>) => {
    if (editing) return onUpdate(editing.id, data)
    return onAdd(data)
  }

  const handleEdit = (p: ProspectProject) => {
    setEditing(p)
    setDialogOpen(true)
  }

  const handleAdd = () => {
    setEditing(undefined)
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('삭제하시겠습니까?')) return
    await onDelete(id)
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-700">2) 발주예상 Project (공동예정)</h2>
        <Button size="sm" variant="outline" onClick={handleAdd} className="h-8 gap-1.5">
          <Plus size={14} /> 추가
        </Button>
      </div>

      <div className="rounded-lg border border-slate-200 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead className="w-8 text-center">#</TableHead>
              <TableHead>Project명</TableHead>
              <TableHead className="w-24">발주청</TableHead>
              <TableHead className="w-16 text-center">단장</TableHead>
              <TableHead className="w-16 text-center">사업비(억)</TableHead>
              <TableHead className="w-14 text-center">발주(월)</TableHead>
              <TableHead className="w-16 text-center">용역비(억)</TableHead>
              <TableHead>내용</TableHead>
              <TableHead className="w-16"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {prospects.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-slate-400 py-8 text-sm">
                  발주예상 프로젝트가 없습니다.
                </TableCell>
              </TableRow>
            )}
            {prospects.map((p) => (
              <TableRow key={p.id} className="hover:bg-slate-50">
                <TableCell className="text-center text-slate-500 text-sm">{p.seq}</TableCell>
                <TableCell className="text-sm font-medium">{p.name}</TableCell>
                <TableCell className="text-sm">{p.client}</TableCell>
                <TableCell className="text-center text-sm">{p.director}</TableCell>
                <TableCell className="text-center text-sm">
                  {p.budget_billion != null ? p.budget_billion.toFixed(2) : '-'}
                </TableCell>
                <TableCell className="text-center text-sm">{p.expected_month}</TableCell>
                <TableCell className="text-center text-sm font-medium">
                  {p.fee_billion != null ? p.fee_billion.toFixed(2) : '-'}
                </TableCell>
                <TableCell className="text-xs text-slate-500">{p.notes}</TableCell>
                <TableCell>
                  <div className="flex gap-1 justify-end">
                    <Button
                      variant="ghost" size="icon"
                      className="h-7 w-7 text-slate-400 hover:text-slate-700"
                      onClick={() => handleEdit(p)}
                    >
                      <Pencil size={13} />
                    </Button>
                    <Button
                      variant="ghost" size="icon"
                      className="h-7 w-7 text-slate-400 hover:text-red-600"
                      onClick={() => handleDelete(p.id)}
                    >
                      <Trash2 size={13} />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ProspectFormDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditing(undefined) }}
        onSave={handleSave}
        weekStart={weekStart}
        initial={editing}
      />
    </div>
  )
}

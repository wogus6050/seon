'use client'

import { useEffect, useState } from 'react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { ProspectProject } from '@/lib/database.types'

type FormData = Omit<ProspectProject, 'id' | 'created_at' | 'updated_at'>

interface Props {
  open: boolean
  onClose: () => void
  onSave: (data: FormData) => Promise<{ error: unknown }>
  weekStart: string
  initial?: ProspectProject
}

const blank = (weekStart: string): FormData => ({
  week_start: weekStart,
  seq: null,
  name: null,
  client: null,
  director: null,
  budget_billion: null,
  expected_month: null,
  fee_billion: null,
  notes: null,
})

export default function ProspectFormDialog({ open, onClose, onSave, weekStart, initial }: Props) {
  const [form, setForm] = useState<FormData>(blank(weekStart))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setForm(initial ? { ...initial } : blank(weekStart))
  }, [open, initial, weekStart])

  const set = (key: keyof FormData, value: unknown) =>
    setForm(prev => ({ ...prev, [key]: value === '' ? null : value }))

  const handleSubmit = async () => {
    setSaving(true)
    const { error } = await onSave(form)
    setSaving(false)
    if (!error) onClose()
  }

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{initial ? '발주예상 프로젝트 수정' : '발주예상 프로젝트 추가'}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 py-1">
          <div className="space-y-1">
            <Label>순번</Label>
            <Input
              type="number"
              min={1}
              value={form.seq ?? ''}
              onChange={e => set('seq', e.target.value ? Number(e.target.value) : null)}
            />
          </div>

          <div className="space-y-1">
            <Label>발주청</Label>
            <Input
              value={form.client ?? ''}
              onChange={e => set('client', e.target.value)}
              placeholder="발주처 기관명"
            />
          </div>

          <div className="col-span-2 space-y-1">
            <Label>Project명</Label>
            <Input
              value={form.name ?? ''}
              onChange={e => set('name', e.target.value)}
              placeholder="프로젝트명을 입력하세요"
            />
          </div>

          <div className="space-y-1">
            <Label>단장</Label>
            <Input
              value={form.director ?? ''}
              onChange={e => set('director', e.target.value)}
              placeholder="담당자"
            />
          </div>

          <div className="space-y-1">
            <Label>발주(월)</Label>
            <Input
              value={form.expected_month ?? ''}
              onChange={e => set('expected_month', e.target.value)}
              placeholder="예: 2026-09"
            />
          </div>

          <div className="space-y-1">
            <Label>사업비 (억원)</Label>
            <Input
              type="number"
              step="0.01"
              value={form.budget_billion ?? ''}
              onChange={e => set('budget_billion', e.target.value ? Number(e.target.value) : null)}
              placeholder="0.00"
            />
          </div>

          <div className="space-y-1">
            <Label>용역비 (억원)</Label>
            <Input
              type="number"
              step="0.01"
              value={form.fee_billion ?? ''}
              onChange={e => set('fee_billion', e.target.value ? Number(e.target.value) : null)}
              placeholder="0.00"
            />
          </div>

          <div className="col-span-2 space-y-1">
            <Label>내용</Label>
            <Textarea
              rows={3}
              value={form.notes ?? ''}
              onChange={e => set('notes', e.target.value)}
              placeholder="비고 / 메모"
              className="resize-none"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>취소</Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? '저장 중...' : initial ? '수정' : '추가'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

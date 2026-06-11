'use client'

import { useEffect, useState } from 'react'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import type { Project, Category } from '@/lib/database.types'

type FormData = Omit<Project, 'id' | 'created_at' | 'updated_at'>

interface Props {
  open: boolean
  onClose: () => void
  onSave: (data: FormData) => Promise<{ error: unknown }>
  weekId: string
  initial?: Project
}

const blank = (weekId: string): FormData => ({
  week_id: weekId,
  status: '진행중',
  seq: 1,
  name: '',
  director: null,
  submitted_at: null,
  presentation_at: null,
  bidding_at: null,
  confirmed_bidding_at: null,
  fee_billion: null,
  note: null,
})

export default function ProjectFormDialog({ open, onClose, onSave, weekId, initial }: Props) {
  const [form, setForm] = useState<FormData>(blank(weekId))
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (open) setForm(initial ? { ...initial } : blank(weekId))
  }, [open, initial, weekId])

  const set = (key: keyof FormData, value: unknown) =>
    setForm(prev => ({ ...prev, [key]: value === '' ? null : value }))

  const handleSubmit = async () => {
    if (!form.name.trim()) return
    setSaving(true)
    const { error } = await onSave(form)
    setSaving(false)
    if (!error) onClose()
  }

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{initial ? '프로젝트 수정' : '프로젝트 추가'}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 py-1">
          <div className="space-y-1">
            <Label>구분 *</Label>
            <Select value={form.status} onValueChange={v => set('status', v as Category)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="진행중">진행중</SelectItem>
                <SelectItem value="개찰">개찰</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label>순번 *</Label>
            <Input
              type="number"
              min={1}
              value={form.seq ?? ''}
              onChange={e => set('seq', e.target.value ? Number(e.target.value) : null)}
            />
          </div>

          <div className="col-span-2 space-y-1">
            <Label>용역명 *</Label>
            <Input
              value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="용역명을 입력하세요"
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
            <Label>용역비 (억원)</Label>
            <Input
              type="number"
              step="0.01"
              value={form.fee_billion ?? ''}
              onChange={e => set('fee_billion', e.target.value ? Number(e.target.value) : null)}
              placeholder="0.00"
            />
          </div>

          <div className="space-y-1">
            <Label>제출일</Label>
            <Input
              type="date"
              value={form.submitted_at ?? ''}
              onChange={e => set('submitted_at', e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label>발표/면접일</Label>
            <Input
              type="date"
              value={form.presentation_at ?? ''}
              onChange={e => set('presentation_at', e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label>개찰일</Label>
            <Input
              type="date"
              value={form.bidding_at ?? ''}
              onChange={e => set('bidding_at', e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label>낙찰일</Label>
            <Input
              type="date"
              value={form.confirmed_bidding_at ?? ''}
              onChange={e => set('confirmed_bidding_at', e.target.value)}
            />
          </div>

          <div className="col-span-2 space-y-1">
            <Label>내용</Label>
            <Textarea
              rows={3}
              value={form.note ?? ''}
              onChange={e => set('note', e.target.value)}
              placeholder="비고 / 메모"
              className="resize-none"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>취소</Button>
          <Button onClick={handleSubmit} disabled={saving || !form.name.trim()}>
            {saving ? '저장 중...' : initial ? '수정' : '추가'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

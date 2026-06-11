'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Download, Loader2, Plus } from 'lucide-react'
import SummaryCards from './SummaryCards'
import Charts from './Charts'
import ProjectsTable from './ProjectsTable'
import ProspectsTable from './ProspectsTable'
import { useWeeks, useProjects } from '@/hooks/useProjects'
import { getWeekStart, getWeekLabel } from '@/lib/week'
import type { Week } from '@/lib/database.types'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function Dashboard() {
  const { weeks, loading: weeksLoading, addWeek } = useWeeks()
  const [selectedWeekId, setSelectedWeekId] = useState<string | null>(null)
  const [downloading, setDownloading] = useState(false)
  const [newWeekOpen, setNewWeekOpen] = useState(false)
  const [newWeekStart, setNewWeekStart] = useState('')

  // 로드 후 최신 주차 자동 선택
  useEffect(() => {
    if (weeks.length > 0 && !selectedWeekId) {
      setSelectedWeekId(weeks[0].id)
    }
  }, [weeks, selectedWeekId])

  const selectedWeek = weeks.find(w => w.id === selectedWeekId) ?? null

  const {
    projects, prospects, loading,
    addProject, updateProject, deleteProject,
    addProspect, updateProspect, deleteProspect,
  } = useProjects(selectedWeekId)

  const handleDownload = async () => {
    if (!selectedWeekId) return
    setDownloading(true)
    try {
      const res = await fetch(`/api/hwpx?weekId=${selectedWeekId}`)
      if (!res.ok) throw new Error('HWPX 생성 실패')
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      const label = selectedWeek?.label ?? 'report'
      const match = label.match(/(\d+\.\d+\.\d+)/)
      const datePart = match ? match[1].replace(/\./g, '.') : 'report'
      a.href = url
      a.download = `CM본부주간업무(${datePart}).hwpx`
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error(e)
      alert('HWPX 다운로드에 실패했습니다.')
    } finally {
      setDownloading(false)
    }
  }

  const handleAddWeek = async () => {
    if (!newWeekStart) return
    const start = new Date(newWeekStart)
    const end = new Date(newWeekStart)
    end.setDate(end.getDate() + 4)
    const label = getWeekLabel(newWeekStart)
    const { error, data } = await addWeek({
      label,
      start_date: newWeekStart,
      end_date: end.toISOString().slice(0, 10),
      memo_education: null,
      memo_other: null,
    })
    if (!error && data) {
      setSelectedWeekId(data.id)
      setNewWeekOpen(false)
      setNewWeekStart('')
    }
  }

  // 기본 주차 시작일 계산
  useEffect(() => {
    if (newWeekOpen) setNewWeekStart(getWeekStart())
  }, [newWeekOpen])

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 헤더 */}
      <header className="sticky top-0 z-10 bg-white border-b border-slate-200">
        <div className="max-w-screen-xl mx-auto px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-800">미래사업팀 주간업무</span>
            {weeksLoading ? (
              <Loader2 size={16} className="animate-spin text-slate-400" />
            ) : (
              <>
                <Select
                  value={selectedWeekId ?? ''}
                  onValueChange={(v) => v && setSelectedWeekId(v)}
                >
                  <SelectTrigger className="h-8 w-52 text-xs">
                    <SelectValue placeholder="주차 선택">
                      {selectedWeek?.label ?? '주차 선택'}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {weeks.map(w => (
                      <SelectItem key={w.id} value={w.id} className="text-xs">
                        {w.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700"
                  onClick={() => setNewWeekOpen(true)}
                  title="새 주차 추가"
                >
                  <Plus size={16} />
                </Button>
              </>
            )}
          </div>
          <Button
            size="sm"
            onClick={handleDownload}
            disabled={downloading || loading || !selectedWeekId}
            className="gap-2 h-8 text-xs"
          >
            {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
            HWPX 다운로드
          </Button>
        </div>
      </header>

      {/* 본문 */}
      <main className="max-w-screen-xl mx-auto px-6 py-6 space-y-6">
        {loading || !selectedWeek ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 size={28} className="animate-spin text-slate-400" />
          </div>
        ) : (
          <>
            <SummaryCards projects={projects} week={selectedWeek} />
            <Charts projects={projects} />
            <ProjectsTable
              projects={projects}
              week={selectedWeek}
              onAdd={addProject}
              onUpdate={updateProject}
              onDelete={deleteProject}
            />
            <ProspectsTable
              prospects={prospects}
              weekStart={selectedWeek.start_date}
              onAdd={addProspect}
              onUpdate={updateProspect}
              onDelete={deleteProspect}
            />
          </>
        )}
      </main>

      {/* 새 주차 추가 다이얼로그 */}
      <Dialog open={newWeekOpen} onOpenChange={v => !v && setNewWeekOpen(false)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>새 주차 추가</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label>주차 시작일 (월요일)</Label>
            <Input
              type="date"
              value={newWeekStart}
              onChange={e => setNewWeekStart(e.target.value)}
            />
            {newWeekStart && (
              <p className="text-xs text-slate-500">
                생성될 주차: {getWeekLabel(newWeekStart)}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewWeekOpen(false)}>취소</Button>
            <Button onClick={handleAddWeek} disabled={!newWeekStart}>추가</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

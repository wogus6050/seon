'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Project, ProspectProject, Week } from '@/lib/database.types'

export function useWeeks() {
  const [weeks, setWeeks] = useState<Week[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase
      .from('weeks')
      .select('*')
      .order('start_date', { ascending: false })
      .limit(16)
      .then(({ data }) => {
        setWeeks((data as Week[]) ?? [])
        setLoading(false)
      })
  }, [])

  const addWeek = async (data: Omit<Week, 'id' | 'created_at'>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: row, error } = await (supabase.from('weeks') as any).insert(data).select().single()
    if (!error && row) setWeeks(prev => [row as Week, ...prev])
    return { error, data: row as Week | null }
  }

  return { weeks, loading, addWeek }
}

export function useProjects(weekId: string | null) {
  const [projects, setProjects] = useState<Project[]>([])
  const [prospects, setProspects] = useState<ProspectProject[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    if (!weekId) { setLoading(false); return }
    setLoading(true)
    const [{ data: p }, { data: pp }] = await Promise.all([
      supabase.from('projects').select('*').eq('week_id', weekId).order('status').order('seq'),
      supabase.from('prospect_projects').select('*').order('seq'),
    ])
    setProjects((p as Project[]) ?? [])
    setProspects((pp as ProspectProject[]) ?? [])
    setLoading(false)
  }, [weekId])

  useEffect(() => { fetch() }, [fetch])

  const addProject = async (data: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: row, error } = await (supabase.from('projects') as any).insert(data).select().single()
    if (!error && row) setProjects(prev =>
      [...prev, row as Project].sort((a, b) => {
        if (a.status !== b.status) return a.status === '개찰' ? -1 : 1
        return (a.seq ?? 99) - (b.seq ?? 99)
      })
    )
    return { error }
  }

  const updateProject = async (id: string, data: Partial<Project>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('projects') as any).update(data).eq('id', id)
    if (!error) setProjects(prev => prev.map(p => p.id === id ? { ...p, ...data } : p))
    return { error }
  }

  const deleteProject = async (id: string) => {
    const { error } = await supabase.from('projects').delete().eq('id', id)
    if (!error) setProjects(prev => prev.filter(p => p.id !== id))
    return { error }
  }

  const addProspect = async (data: Omit<ProspectProject, 'id' | 'created_at' | 'updated_at'>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: row, error } = await (supabase.from('prospect_projects') as any).insert(data).select().single()
    if (!error && row) setProspects(prev => [...prev, row as ProspectProject])
    return { error }
  }

  const updateProspect = async (id: string, data: Partial<ProspectProject>) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase.from('prospect_projects') as any).update(data).eq('id', id)
    if (!error) setProspects(prev => prev.map(p => p.id === id ? { ...p, ...data } : p))
    return { error }
  }

  const deleteProspect = async (id: string) => {
    const { error } = await supabase.from('prospect_projects').delete().eq('id', id)
    if (!error) setProspects(prev => prev.filter(p => p.id !== id))
    return { error }
  }

  return {
    projects, prospects, loading, refetch: fetch,
    addProject, updateProject, deleteProject,
    addProspect, updateProspect, deleteProspect,
  }
}

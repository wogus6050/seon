export type Category = '개찰' | '진행중'

export interface Week {
  id: string
  label: string
  start_date: string
  end_date: string
  memo_education: string | null
  memo_other: string | null
  created_at: string
}

export interface Project {
  id: string
  week_id: string | null
  status: Category
  seq: number
  name: string
  director: string | null
  submitted_at: string | null
  presentation_at: string | null
  bidding_at: string | null
  confirmed_bidding_at: string | null
  fee_billion: number | null
  note: string | null
  created_at: string
  updated_at: string
}

export interface ProspectProject {
  id: string
  week_start: string
  seq: number | null
  name: string | null
  client: string | null
  director: string | null
  budget_billion: number | null
  expected_month: string | null
  fee_billion: number | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface Database {
  public: {
    Tables: {
      weeks: {
        Row: Week
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Insert: any
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Update: any
      }
      projects: {
        Row: Project
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Insert: any
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Update: any
      }
      prospect_projects: {
        Row: ProspectProject
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Insert: any
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        Update: any
      }
    }
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import AdmZip from 'adm-zip'
import path from 'path'
import fs from 'fs'
import type { Database, Project, ProspectProject, Week } from '@/lib/database.types'

// 셀 구조 (행별 데이터 필드 순서)
// 헤더(row0): 8셀 (건너뜀)
// 개찰 row1: 9셀 [개찰(skip), seq, name, director, submitted, pres, bid, fee, note]
// 개찰 row2: 8셀 [seq, name, director, submitted, pres, bid, fee, note]
// 진행중 row1: 9셀 [진행중(skip), seq, name, director, submitted, pres, bid, fee, note]
// 진행중 row2~9: 8셀 [seq, name, director, submitted, pres, bid, fee, note]

const GAECHAL_ROWS = 2
const JINHAENGCHUNG_ROWS = 9

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d.getTime())) return dateStr
  return `${d.getMonth() + 1}/${d.getDate()}`
}

function formatFee(fee: number | null | undefined): string {
  if (fee == null) return ''
  return Number(fee).toFixed(2)
}

// tc 블록 하나의 텍스트를 교체
function replaceTcText(tcXml: string, newText: string): string {
  // 기존 <hp:t>...</hp:t> 내용을 모두 공백으로 비우고 첫 번째에만 새 텍스트 삽입
  let result = tcXml.replace(/<hp:t>[^<]*<\/hp:t>/g, '<hp:t></hp:t>')
  if (newText) {
    result = result.replace('<hp:t></hp:t>', `<hp:t>${escapeXml(newText)}</hp:t>`)
  }
  // 남은 빈 hp:t 그대로 유지 (구조 보존)
  return result
}

// XML 내 n번째(0-indexed) <hp:tc>...</hp:tc> 의 텍스트를 교체
function setCellText(xml: string, cellIndex: number, newText: string): string {
  const TC_OPEN = '<hp:tc '
  const TC_CLOSE = '</hp:tc>'
  let pos = 0
  let count = 0

  while (pos < xml.length) {
    const start = xml.indexOf(TC_OPEN, pos)
    if (start === -1) break
    const end = xml.indexOf(TC_CLOSE, start)
    if (end === -1) break
    const realEnd = end + TC_CLOSE.length

    if (count === cellIndex) {
      const tcXml = xml.slice(start, realEnd)
      const newTcXml = replaceTcText(tcXml, newText)
      return xml.slice(0, start) + newTcXml + xml.slice(realEnd)
    }

    pos = realEnd
    count++
  }
  return xml
}

// 프로젝트 행 데이터를 셀에 채움
function fillProjectCells(
  xml: string,
  startCellIndex: number,
  project: Project | null,
): string {
  let result = xml
  const fields = project
    ? [
        String(project.seq ?? ''),
        project.name ?? '',
        project.director ?? '',
        formatDate(project.submitted_at),
        formatDate(project.presentation_at),
        formatDate(project.bidding_at),
        formatFee(project.fee_billion),
        project.note ?? '',
      ]
    : Array(8).fill('')

  for (let i = 0; i < fields.length; i++) {
    result = setCellText(result, startCellIndex + i, fields[i])
  }
  return result
}

export async function GET(req: NextRequest) {
  const weekId = req.nextUrl.searchParams.get('weekId')
  if (!weekId) return NextResponse.json({ error: 'weekId 파라미터가 필요합니다.' }, { status: 400 })

  const supabase = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [{ data: week }, { data: projects }, { data: _prospects }] = await Promise.all([
    (supabase.from('weeks') as any).select('*').eq('id', weekId).single(),
    supabase.from('projects').select('*').eq('week_id', weekId).order('status').order('seq'),
    supabase.from('prospect_projects').select('*').order('seq'),
  ])

  if (!week) return NextResponse.json({ error: '주차를 찾을 수 없습니다.' }, { status: 404 })

  const w = week as Week
  const allProjects = (projects as Project[]) ?? []

  const gaechalProjects = allProjects.filter(p => p.status === '개찰')
  const jinhaengProjects = allProjects.filter(p => p.status === '진행중')

  // 템플릿 파일 로드
  const templatePath = path.join(process.cwd(), 'src', 'templates', 'report_template.hwpx')
  if (!fs.existsSync(templatePath)) {
    return NextResponse.json({ error: '템플릿 파일을 찾을 수 없습니다.' }, { status: 500 })
  }

  const zip = new AdmZip(templatePath)
  let xml = zip.readAsText('Contents/section0.xml')

  // 주차 날짜 문자열 교체: (2026.6.8. ~ 2026.6.12.) → 실제 주차 label
  // label 형식: "2026.6.8. ~ 2026.6.12." 또는 "6.8. ~ 6.12." 등
  xml = xml.replace(/\(\d{4}\.\d+\.\d+\. ~ \d{4}\.\d+\.\d+\.\)|\(\d+\.\d+\. ~ \d+\.\d+\.\)/g, `(${w.label})`)

  // --- 셀 인덱스 기준 ---
  // Row 0 (헤더 8셀): 0-7 건너뜀
  // Row 1 (개찰 row1, 9셀): 8(skip) 9-16 데이터
  // Row 2 (개찰 row2, 8셀): 17-24 데이터
  // Row 3 (진행중 row1, 9셀): 25(skip) 26-33 데이터
  // Row 4~11 (진행중 row2~9, 8셀씩): 34+8*(i-1) 시작

  // 개찰 row1
  xml = fillProjectCells(xml, 9, gaechalProjects[0] ?? null)
  // 개찰 row2
  xml = fillProjectCells(xml, 17, gaechalProjects[1] ?? null)

  // 진행중 row1
  xml = fillProjectCells(xml, 26, jinhaengProjects[0] ?? null)
  // 진행중 row2~9
  for (let i = 1; i < JINHAENGCHUNG_ROWS; i++) {
    xml = fillProjectCells(xml, 34 + (i - 1) * 8, jinhaengProjects[i] ?? null)
  }

  // 수정된 XML을 ZIP에 덮어쓰기
  zip.updateFile('Contents/section0.xml', Buffer.from(xml, 'utf8'))

  const hwpxBuffer = zip.toBuffer()

  const dateMatch = w.label.match(/(\d+\.\d+\.\d+)/)
  const datePart = dateMatch ? dateMatch[1] : 'report'
  const filename = `CM본부주간업무(${datePart}).hwpx`

  return new NextResponse(hwpxBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/vnd.hancom.hwpx',
      'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
    },
  })
}

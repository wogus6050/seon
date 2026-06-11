'use client'

import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts'
import type { Project } from '@/lib/database.types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Props {
  projects: Project[]
}

const STATUS_COLORS: Record<string, string> = {
  '개찰': '#f59e0b',
  '진행중': '#3b82f6',
}

// 한국어 포함 문자열의 SVG 렌더 예상 너비(px) 계산
// 한글은 영문의 약 1.85배 너비
function estimateTextWidth(text: string, fontSize = 11): number {
  let w = 0
  for (const ch of text) {
    const code = ch.charCodeAt(0)
    w += code > 0x7f ? fontSize * 1.85 : fontSize * 0.65
  }
  return w
}

export default function Charts({ projects }: Props) {
  const donutData = [
    { name: '개찰', value: projects.filter(p => p.status === '개찰').length },
    { name: '진행중', value: projects.filter(p => p.status === '진행중').length },
  ].filter(d => d.value > 0)

  const barData = projects
    .filter(p => p.fee_billion != null)
    .map(p => ({
      name: p.name,
      fee: parseFloat(Number(p.fee_billion).toFixed(2)),
      status: p.status,
    }))
    .sort((a, b) => b.fee - a.fee)
    .slice(0, 10)

  // 가장 긴 라벨 기준으로 YAxis 너비 동적 계산 (최소 120, 최대 260)
  const maxLabelWidth = barData.reduce((max, d) => {
    // 한 줄에 들어갈 최대 글자를 기준으로 가장 긴 행의 예상 너비
    const lineWidth = estimateTextWidth(d.name.slice(0, 16))
    return Math.max(max, lineWidth)
  }, 0)
  const yAxisWidth = Math.min(260, Math.max(120, Math.ceil(maxLabelWidth) + 12))

  // 항목당 행 높이: 라벨이 2줄 이상인 경우를 고려해 여유있게 설정
  const hasLongLabel = barData.some(d => estimateTextWidth(d.name) > yAxisWidth - 12)
  const BAR_HEIGHT = hasLongLabel ? 54 : 44
  const barChartHeight = Math.max(280, barData.length * BAR_HEIGHT + 48)

  // Y축 커스텀 tick: yAxisWidth 기준으로 글자 수 계산해 줄바꿈
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const YAxisTick = ({ x, y, payload }: any) => {
    const text: string = payload.value
    const availableWidth = yAxisWidth - 8  // 여백 8px 제외

    // 글자 하나씩 누적해서 줄 초과 시 줄바꿈
    const lines: string[] = []
    let currentLine = ''
    for (const ch of text) {
      const testLine = currentLine + ch
      if (estimateTextWidth(testLine) > availableWidth && currentLine.length > 0) {
        lines.push(currentLine)
        currentLine = ch
      } else {
        currentLine = testLine
      }
    }
    if (currentLine) lines.push(currentLine)

    const lineHeight = 14
    const totalHeight = lines.length * lineHeight

    return (
      <g transform={`translate(${x},${y})`}>
        {lines.map((line, i) => (
          <text
            key={i}
            x={0}
            y={i * lineHeight - totalHeight / 2 + lineHeight * 0.8}
            textAnchor="end"
            fill="#64748b"
            fontSize={11}
          >
            {line}
          </text>
        ))}
      </g>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* 도넛 차트 */}
      <Card className="border border-slate-200 shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-slate-700">개찰 / 진행중 비율</CardTitle>
        </CardHeader>
        <CardContent>
          {/* 높이를 충분히 확보해 라벨이 잘리지 않도록 */}
          <ResponsiveContainer width="100%" height={260}>
            <PieChart margin={{ top: 16, right: 40, bottom: 16, left: 40 }}>
              <Pie
                data={donutData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={88}
                paddingAngle={3}
                dataKey="value"
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                label={({ name, value, cx, cy, midAngle }: any) => {
                  const RADIAN = Math.PI / 180
                  const radius = 110
                  const lx = (cx as number) + radius * Math.cos(-(midAngle as number) * RADIAN)
                  const ly = (cy as number) + radius * Math.sin(-(midAngle as number) * RADIAN)
                  return (
                    <text
                      x={lx}
                      y={ly}
                      fill="#475569"
                      textAnchor={lx > (cx as number) ? 'start' : 'end'}
                      dominantBaseline="central"
                      fontSize={12}
                    >
                      {`${name} ${value}건`}
                    </text>
                  )
                }}
                labelLine={false}
              >
                {donutData.map((entry, i) => (
                  <Cell key={i} fill={STATUS_COLORS[entry.name] ?? '#6366f1'} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => [`${v}건`]} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* 바 차트 */}
      <Card className="border border-slate-200 shadow-none">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-slate-700">용역별 용역비 (억원)</CardTitle>
        </CardHeader>
        <CardContent className="overflow-visible">
          <div style={{ overflowX: 'auto' }}>
            <div style={{ minWidth: 320 }}>
              <ResponsiveContainer width="100%" height={barChartHeight}>
                <BarChart
                  data={barData}
                  layout="vertical"
                  margin={{ left: 8, right: 32, top: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={yAxisWidth}
                    tick={(props) => <YAxisTick {...props} />}
                  />
                  <Tooltip formatter={(v) => [`${v}억`]} />
                  <Bar dataKey="fee" radius={[0, 4, 4, 0]}>
                    {barData.map((entry, i) => (
                      <Cell key={i} fill={STATUS_COLORS[entry.status] ?? '#6366f1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

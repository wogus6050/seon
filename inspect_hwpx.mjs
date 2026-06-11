import AdmZip from 'adm-zip'

const zip = new AdmZip('../CM본부주간업무(6.5).hwpx')
const xml = zip.readAsText('Contents/section0.xml')

const tblStart = xml.indexOf('<hp:tbl ')
const tblEnd = xml.indexOf('</hp:tbl>') + 9
const tbl = xml.slice(tblStart, tblEnd)

const rows = []
const trRe = /<hp:tr>([\s\S]*?)<\/hp:tr>/g
let trM
while ((trM = trRe.exec(tbl)) !== null) {
  const row = trM[1]
  const cells = []
  const tcRe = /<hp:tc ([^>]*)>([\s\S]*?)<\/hp:tc>/g
  let tcM
  while ((tcM = tcRe.exec(row)) !== null) {
    const attrs = tcM[1]
    const body = tcM[2]
    const texts = []
    const tRe = /<hp:t>([\s\S]*?)<\/hp:t>/g
    let tM
    while ((tM = tRe.exec(body)) !== null) texts.push(tM[1])
    const rsMatch = attrs.match(/rowSpan="(\d+)"/)
    const csMatch = attrs.match(/colSpan="(\d+)"/)
    const rs = rsMatch ? rsMatch[1] : '1'
    const cs = csMatch ? csMatch[1] : '1'
    cells.push({ text: texts.join('|'), rs, cs })
  }
  rows.push(cells)
}
rows.forEach((r, i) => console.log('Row', i, JSON.stringify(r)))

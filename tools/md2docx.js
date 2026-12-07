// Converte un business plan in Markdown semplice (titoli, paragrafi, elenchi, tabelle, grassetto, codice) in .docx.
// Uso: node tools/md2docx.js <input.md> <output.docx> "<Titolo>"
const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ShadingType, AlignmentType, LevelFormat, BorderStyle } = require("docx");
const [, , inp, out, title] = process.argv;
const lines = fs.readFileSync(inp, "utf8").split("\n");
const FONT = "Arial";
function runs(text, base = {}) {
  const parts = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(new TextRun({ text: text.slice(last, m.index), font: FONT, ...base }));
    const t = m[0];
    if (t.startsWith("**")) parts.push(new TextRun({ text: t.slice(2, -2), bold: true, font: FONT, ...base }));
    else if (t.startsWith("`")) parts.push(new TextRun({ text: t.slice(1, -1), font: "Courier New", ...base }));
    else parts.push(new TextRun({ text: t.slice(1, -1), italics: true, font: FONT, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) parts.push(new TextRun({ text: text.slice(last), font: FONT, ...base }));
  return parts;
}
const TABLE_W = 9638; // A4 con margini di 1 pollice circa
const children = [];
let i = 0;
while (i < lines.length) {
  const l = lines[i];
  if (l.startsWith("|")) {
    const rows = [];
    while (i < lines.length && lines[i].startsWith("|")) { rows.push(lines[i]); i++; }
    const cells = rows.filter((r) => !/^\|[\s|:-]+\|$/.test(r)).map((r) => r.slice(1, -1).split("|").map((c) => c.trim()));
    const align = (rows[1] || "").slice(1, -1).split("|").map((c) => (c.trim().endsWith(":") ? AlignmentType.RIGHT : AlignmentType.LEFT));
    const n = cells[0].length;
    const small = n > 6 ? 14 : 18;
    const widths = Array(n).fill(Math.floor(TABLE_W / n));
    widths[n - 1] = TABLE_W - widths.slice(0, -1).reduce((a, b) => a + b, 0);
    children.push(new Table({
      width: { size: TABLE_W, type: WidthType.DXA }, columnWidths: widths,
      rows: cells.map((row, ri) => new TableRow({ tableHeader: ri === 0, children: row.map((c, ci) => new TableCell({
        width: { size: widths[ci], type: WidthType.DXA },
        shading: ri === 0 ? { type: ShadingType.CLEAR, fill: "EFE8DC", color: "auto" } : undefined,
        margins: { top: 40, bottom: 40, left: 80, right: 80 },
        children: [new Paragraph({ alignment: align[ci] || AlignmentType.LEFT, children: runs(c, { size: small, bold: ri === 0 || undefined }) })],
      })) })),
    }));
    children.push(new Paragraph({ children: [] }));
    continue;
  }
  if (l.startsWith("# ")) children.push(new Paragraph({ heading: HeadingLevel.TITLE, children: runs(l.slice(2)) }));
  else if (l.startsWith("## ")) children.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: runs(l.slice(3)) }));
  else if (l.startsWith("### ")) children.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: runs(l.slice(4)) }));
  else if (/^- /.test(l)) children.push(new Paragraph({ numbering: { reference: "bul", level: 0 }, children: runs(l.slice(2)) }));
  else if (/^\d+\. /.test(l)) children.push(new Paragraph({ numbering: { reference: "num", level: 0 }, children: runs(l.replace(/^\d+\. /, "")) }));
  else if (l.trim()) children.push(new Paragraph({ spacing: { after: 120 }, children: runs(l) }));
  i++;
}
const doc = new Document({
  title,
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", run: { font: FONT, size: 40, bold: true, color: "211A14" }, paragraph: { spacing: { before: 0, after: 240 }, keepNext: true } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", run: { font: FONT, size: 30, bold: true, color: "7E3C16" }, paragraph: { spacing: { before: 360, after: 120 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", run: { font: FONT, size: 24, bold: true, color: "211A14" }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [
    { reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 240 } } } }] },
    { reference: "num", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 300 } } } }] },
  ] },
  sections: [{ properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children }],
});
Packer.toBuffer(doc).then((b) => fs.writeFileSync(out, b));

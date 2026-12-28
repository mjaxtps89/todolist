function escapeHtml(value: unknown): string {
  const str = value == null ? '' : String(value);
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface OverallExportData {
  generatedAt: string;
  summary: Array<{ label: string; value: string }>;
  tasks: Array<{ title: string; category: string; priority: string; status: string; dueDate: string; estimatedMin: string }>;
  notes: Array<{ title: string; folder: string; bookmarked: string; content: string }>;
  events: Array<{ title: string; type: string; date: string }>;
  sessions: Array<{ title: string; durationMin: number; date: string }>;
}

function buildSectionTable(title: string, headers: string[], rows: Array<Array<string | number>>): string {
  if (rows.length === 0) {
    return `
      <h2>${escapeHtml(title)}</h2>
      <p class="empty">No records yet.</p>
    `;
  }
  const thead = `<tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>`;
  const tbody = rows
    .map(
      (row, idx) =>
        `<tr class="${idx % 2 === 1 ? 'zebra' : ''}">${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`,
    )
    .join('');

  return `
    <h2>${escapeHtml(title)}</h2>
    <table>
      <thead>${thead}</thead>
      <tbody>${tbody}</tbody>
    </table>
  `;
}

/**
 * Exports rows to an Excel-compatible .xls file using SpreadsheetML HTML table format.
 */
export function exportToExcel(
  filename: string,
  sheetName: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>,
): void {
  const thead = `<tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>`;
  const tbody = rows
    .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
    .join('');

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:x="urn:schemas-microsoft-com:office:excel"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <xml>
    <x:ExcelWorkbook>
      <x:ExcelWorksheets>
        <x:ExcelWorksheet>
          <x:Name>${escapeHtml(sheetName)}</x:Name>
          <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
        </x:ExcelWorksheet>
      </x:ExcelWorksheets>
    </x:ExcelWorkbook>
  </xml>
  <style>
    th { font-weight: bold; background-color: #1e293b; color: #ffffff; border: 1px solid #cbd5e1; padding: 8px; }
    td { border: 1px solid #e2e8f0; padding: 6px 8px; vertical-align: top; }
  </style>
</head>
<body>
  <table>
    <thead>${thead}</thead>
    <tbody>${tbody}</tbody>
  </table>
</body>
</html>`;

  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Exports all StudyOS data into a single clean, styled Excel (.xls) report.
 */
export function exportOverallExcel(data: OverallExportData): void {
  const sections = [
    buildSectionTable(
      'Overview Summary',
      ['Metric', 'Value'],
      data.summary.map((s) => [s.label, s.value]),
    ),
    buildSectionTable(
      'Tasks',
      ['Title', 'Category', 'Priority', 'Status', 'Due Date', 'Est. (min)'],
      data.tasks.map((t) => [t.title, t.category, t.priority, t.status, t.dueDate, t.estimatedMin]),
    ),
    buildSectionTable(
      'Notes',
      ['Title', 'Folder', 'Bookmarked', 'Content'],
      data.notes.map((n) => [n.title, n.folder, n.bookmarked, n.content]),
    ),
    buildSectionTable(
      'Exams & Calendar Events',
      ['Title', 'Type', 'Date'],
      data.events.map((e) => [e.title, e.type, e.date]),
    ),
    buildSectionTable(
      'Focus Sessions',
      ['Title', 'Duration (min)', 'Date'],
      data.sessions.map((s) => [s.title, s.durationMin, s.date]),
    ),
  ].join('<br/>');

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:x="urn:schemas-microsoft-com:office:excel"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8" />
  <xml>
    <x:ExcelWorkbook>
      <x:ExcelWorksheets>
        <x:ExcelWorksheet>
          <x:Name>StudyOS Report</x:Name>
          <x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
        </x:ExcelWorksheet>
      </x:ExcelWorksheets>
    </x:ExcelWorkbook>
  </xml>
  <style>
    body { font-family: Calibri, Arial, sans-serif; color: #0f172a; }
    h1 { font-size: 20pt; color: #1d4ed8; margin-bottom: 4px; }
    .meta { color: #64748b; font-size: 10pt; margin-bottom: 16px; }
    h2 { font-size: 13pt; color: #0f172a; background-color: #eff6ff; padding: 6px 8px; border-left: 4px solid #3b82f6; margin-top: 18px; }
    table { border-collapse: collapse; width: 100%; margin-top: 4px; }
    th { font-weight: bold; background-color: #1e293b; color: #ffffff; border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; }
    td { border: 1px solid #e2e8f0; padding: 6px 10px; vertical-align: top; }
    tr.zebra td { background-color: #f8fafc; }
    .empty { color: #94a3b8; font-style: italic; }
  </style>
</head>
<body>
  <h1>StudyOS — Overall Study Report</h1>
  <p class="meta">Generated on ${escapeHtml(data.generatedAt)}</p>
  ${sections}
</body>
</html>`;

  const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `studyos-report-${new Date().toISOString().slice(0, 10)}.xls`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Opens a clean, print-ready PDF report matching StudyOS styling and invokes the Save as PDF dialog.
 */
export function exportOverallPdf(data: OverallExportData): void {
  const win = window.open('', '_blank', 'width=960,height=720');
  if (!win) return;

  const kpiCards = data.summary
    .map(
      (s) =>
        `<div class="kpi"><div class="kpi-label">${escapeHtml(s.label)}</div><div class="kpi-value">${escapeHtml(s.value)}</div></div>`,
    )
    .join('');

  const sections = [
    buildSectionTable(
      'Tasks',
      ['Title', 'Category', 'Priority', 'Status', 'Due Date', 'Est. (min)'],
      data.tasks.map((t) => [t.title, t.category, t.priority, t.status, t.dueDate, t.estimatedMin]),
    ),
    buildSectionTable(
      'Notes',
      ['Title', 'Folder', 'Bookmarked', 'Content'],
      data.notes.map((n) => [n.title, n.folder, n.bookmarked, n.content]),
    ),
    buildSectionTable(
      'Exams & Calendar Events',
      ['Title', 'Type', 'Date'],
      data.events.map((e) => [e.title, e.type, e.date]),
    ),
    buildSectionTable(
      'Focus Sessions',
      ['Title', 'Duration (min)', 'Date'],
      data.sessions.map((s) => [s.title, s.durationMin, s.date]),
    ),
  ].join('');

  win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>StudyOS Overall Report</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: Inter, system-ui, -apple-system, "Segoe UI", sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 32px;
      background: #ffffff;
      font-size: 12px;
      line-height: 1.5;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      border-bottom: 2px solid #3b82f6;
      padding-bottom: 12px;
      margin-bottom: 20px;
    }
    .brand { font-size: 22px; font-weight: 700; color: #0f172a; margin: 0; }
    .brand span { color: #3b82f6; }
    .meta { color: #64748b; font-size: 11px; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      margin-bottom: 24px;
    }
    .kpi {
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 12px;
      background: #f8fafc;
    }
    .kpi-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; color: #64748b; }
    .kpi-value { font-size: 18px; font-weight: 700; color: #0f172a; margin-top: 4px; }
    h2 {
      font-size: 13px;
      font-weight: 600;
      color: #1e293b;
      margin: 22px 0 8px;
      padding-left: 8px;
      border-left: 3px solid #3b82f6;
      page-break-after: avoid;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 8px;
      page-break-inside: auto;
    }
    thead { display: table-header-group; }
    tr { page-break-inside: avoid; }
    th {
      background: #f1f5f9;
      color: #334155;
      font-weight: 600;
      text-align: left;
      padding: 7px 10px;
      border: 1px solid #cbd5e1;
      font-size: 11px;
    }
    td {
      padding: 6px 10px;
      border: 1px solid #e2e8f0;
      vertical-align: top;
      color: #334155;
      white-space: pre-wrap;
    }
    tr.zebra td { background: #f8fafc; }
    .empty { color: #94a3b8; font-style: italic; margin: 4px 0 12px; }
    @media print {
      body { padding: 16px; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 class="brand">Study<span>OS</span> Report</h1>
      <div class="meta">Overall Student Productivity Summary</div>
    </div>
    <div class="meta">Generated: ${escapeHtml(data.generatedAt)}</div>
  </div>
  <div class="kpi-grid">${kpiCards}</div>
  ${sections}
  <script>
    window.onload = function () { window.print(); };
  </script>
</body>
</html>`);
  win.document.close();
}

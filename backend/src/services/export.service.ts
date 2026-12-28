import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

export async function generateParticipantsExcel(
  eventName: string,
  rows: Array<{
    participantCode: string;
    fullName: string;
    employeeId: string;
    email: string;
    phone: string;
    organization: string;
    category: string;
    registrationStatus: string;
    attendanceStatus: string;
    homeCity: string;
  }>
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'EventFlow ERP';
  const sheet = workbook.addWorksheet('Participants');

  sheet.columns = [
    { header: 'Code', key: 'participantCode', width: 14 },
    { header: 'Full Name', key: 'fullName', width: 24 },
    { header: 'Employee ID', key: 'employeeId', width: 14 },
    { header: 'Email', key: 'email', width: 26 },
    { header: 'Phone', key: 'phone', width: 18 },
    { header: 'Organization', key: 'organization', width: 22 },
    { header: 'Home City', key: 'homeCity', width: 16 },
    { header: 'Category', key: 'category', width: 14 },
    { header: 'Registration', key: 'registrationStatus', width: 14 },
    { header: 'Attendance', key: 'attendanceStatus', width: 14 },
  ];

  sheet.getRow(1).font = { bold: true };
  rows.forEach((r) => sheet.addRow(r));
  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

export async function parseParticipantsExcel(buffer: Buffer): Promise<
  Array<{
    fullName: string;
    email: string;
    phone: string;
    employeeId?: string;
    organization?: string;
    designation?: string;
    homeCity?: string;
    category?: string;
  }>
> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as unknown as ExcelJS.Buffer);
  const sheet = workbook.worksheets[0];
  if (!sheet) return [];

  const results: Array<{
    fullName: string;
    email: string;
    phone: string;
    employeeId?: string;
    organization?: string;
    designation?: string;
    homeCity?: string;
    category?: string;
  }> = [];

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const fullName = String(row.getCell(1).value ?? '').trim();
    const email = String(row.getCell(2).value ?? '').trim().toLowerCase();
    const phone = String(row.getCell(3).value ?? '').trim();
    if (!fullName || !email) return;
    results.push({
      fullName,
      email,
      phone: phone || 'N/A',
      employeeId: String(row.getCell(4).value ?? '').trim() || undefined,
      organization: String(row.getCell(5).value ?? '').trim() || undefined,
      designation: String(row.getCell(6).value ?? '').trim() || undefined,
      homeCity: String(row.getCell(7).value ?? '').trim() || undefined,
      category: String(row.getCell(8).value ?? 'GUEST').trim().toUpperCase(),
    });
  });

  return results;
}

export function generateSimplePdf(title: string, lines: string[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk) => chunks.push(chunk as Buffer));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(20).fillColor('#0f172a').text('EventFlow ERP', { align: 'left' });
    doc.moveDown(0.3);
    doc.fontSize(14).fillColor('#0d9488').text(title);
    doc.moveTo(50, doc.y + 4).lineTo(545, doc.y + 4).strokeColor('#cbd5e1').stroke();
    doc.moveDown(1);

    doc.fontSize(10.5).fillColor('#1e293b');
    for (const line of lines) {
      if (line === '---') {
        doc.moveDown(0.4);
        doc.moveTo(50, doc.y).lineTo(545, doc.y).strokeColor('#e2e8f0').stroke();
        doc.moveDown(0.4);
      } else {
        doc.text(line);
        doc.moveDown(0.35);
      }
    }

    doc.moveDown(2);
    doc.fontSize(8.5).fillColor('#64748b').text(`Generated on ${new Date().toISOString()}`, { align: 'right' });
    doc.end();
  });
}

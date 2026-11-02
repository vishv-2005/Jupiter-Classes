import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface FeeReceiptData {
  receiptNumber: string;
  paymentDate: string;
  studentName: string;
  rollNumber: string;
  standard: string;
  board: string;
  schoolName: string;
  parentName: string;
  parentPhone: string;
  batchName: string;
  monthYear: string;
  amountDue: number;
  amountPaid: number;
  balanceRemaining: number;
  paymentMode: 'cash' | 'upi' | 'cheque' | 'bank';
  referenceNote?: string;
  recordedBy: string;
}

export function generateFeeReceiptPdf(data: FeeReceiptData) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a5', // A5 is standard receipt size in India
  });

  const pageWidth = doc.internal.pageSize.getWidth();

  // Outer border & header banner
  doc.setDrawColor(27, 42, 74); // Royal Deep Navy #1B2A4A
  doc.setLineWidth(1);
  doc.rect(5, 5, pageWidth - 10, doc.internal.pageSize.getHeight() - 10);

  // Top header background
  doc.setFillColor(27, 42, 74);
  doc.rect(5, 5, pageWidth - 10, 28, 'F');

  // Title: Jupiter Classes
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('JUPITER CLASSES', pageWidth / 2, 13, { align: 'center' });

  // Subtitle: Padra, Vadodara + Motto
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(201, 169, 110); // Metallic Gold #C9A96E
  doc.text('LEARN  |  GROW  |  SUCCEED', pageWidth / 2, 18, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.setFontSize(7.5);
  doc.text('Padra, Vadodara, Gujarat • Standards 5th to 10th (GSEB & English Medium)', pageWidth / 2, 23, { align: 'center' });

  // Receipt meta bar
  doc.setTextColor(27, 42, 74);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('FEES PAYMENT RECEIPT', pageWidth / 2, 40, { align: 'center' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Receipt No: ${data.receiptNumber}`, 10, 48);
  doc.text(`Date: ${data.paymentDate}`, pageWidth - 10, 48, { align: 'right' });

  // Horizontal line
  doc.setDrawColor(226, 232, 240);
  doc.line(10, 51, pageWidth - 10, 51);

  // Student & Parent details box
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Student Details:', 10, 56);
  doc.text('Parent Details:', pageWidth / 2 + 5, 56);

  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${data.studentName}`, 10, 61);
  doc.text(`Roll No: ${data.rollNumber}`, 10, 66);
  doc.text(`Class: Std ${data.standard} (${data.board})`, 10, 71);
  doc.text(`School: ${data.schoolName}`, 10, 76);

  doc.text(`Parent: ${data.parentName}`, pageWidth / 2 + 5, 61);
  doc.text(`Mobile: ${data.parentPhone}`, pageWidth / 2 + 5, 66);
  doc.text(`Batch: ${data.batchName}`, pageWidth / 2 + 5, 71);
  doc.text(`Month: ${data.monthYear}`, pageWidth / 2 + 5, 76);

  // Fee table
  autoTable(doc, {
    startY: 82,
    head: [['Particulars', 'Total Due', 'Amount Paid', 'Balance']],
    body: [
      [
        `Tuition Fees - ${data.monthYear} (${data.batchName})`,
        `Rs. ${data.amountDue.toLocaleString('en-IN')}`,
        `Rs. ${data.amountPaid.toLocaleString('en-IN')}`,
        `Rs. ${data.balanceRemaining.toLocaleString('en-IN')}`,
      ],
    ],
    theme: 'grid',
    headStyles: {
      fillColor: [30, 27, 75],
      textColor: [255, 255, 255],
      fontSize: 8.5,
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 8.5,
      halign: 'center',
    },
    columnStyles: {
      0: { halign: 'left', cellWidth: 55 },
    },
    margin: { left: 10, right: 10 },
  });

  // Payment method info
  const finalY = (doc as any).lastAutoTable.finalY + 8;
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Payment Information:', 10, finalY);

  doc.setFont('helvetica', 'normal');
  const modeLabel =
    data.paymentMode === 'cash'
      ? 'Cash Payment'
      : data.paymentMode === 'upi'
        ? 'UPI (Google Pay / PhonePe / Paytm)'
        : data.paymentMode === 'cheque'
          ? 'Cheque'
          : 'Bank Transfer / NEFT';

  doc.text(`Payment Mode: ${modeLabel}`, 10, finalY + 5);
  if (data.referenceNote) {
    doc.text(`Reference / Note: ${data.referenceNote}`, 10, finalY + 10);
  }

  // Stamp & signature
  doc.setFontSize(8);
  doc.text('Received with thanks by:', pageWidth - 12, finalY + 22, { align: 'right' });
  doc.setFont('helvetica', 'bold');
  doc.text('For JUPITER CLASSES (PADRA)', pageWidth - 12, finalY + 27, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.text('[Authorized Signatory / Cashier]', pageWidth - 12, finalY + 36, { align: 'right' });

  // Note footer
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text(
    '* Note: Fees once paid are non-refundable and non-transferable. Computer generated official receipt.',
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 10,
    { align: 'center' }
  );

  // Trigger browser download
  doc.save(`Jupiter_Classes_Receipt_${data.receiptNumber}.pdf`);
}

export interface ReportCardData {
  studentName: string;
  rollNumber: string;
  standard: string;
  board: string;
  schoolName: string;
  parentName: string;
  batchName: string;
  month: string;
  attendancePct: number;
  totalClasses: number;
  attendedClasses: number;
  tests: Array<{
    subject: string;
    testTitle: string;
    maxMarks: number;
    marksObtained: number | string;
    percentage: number;
    rank: number | null;
    remarks: string;
  }>;
  overallPercentage: number;
  batchRank: number | string;
  plainLanguageSummary: string;
  feeStatus: string;
}

export function generateStudentReportCardPdf(data: ReportCardData) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Outer border
  doc.setDrawColor(27, 42, 74);
  doc.setLineWidth(1.2);
  doc.rect(8, 8, pageWidth - 16, pageHeight - 16);

  // Header Banner
  doc.setFillColor(27, 42, 74);
  doc.rect(8, 8, pageWidth - 16, 32, 'F');

  // Title: Jupiter Classes
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('JUPITER CLASSES', pageWidth / 2, 18, { align: 'center' });

  doc.setFontSize(9);
  doc.setTextColor(201, 169, 110); // Metallic Gold #C9A96E
  doc.text('LEARN  |  GROW  |  SUCCEED', pageWidth / 2, 24, { align: 'center' });

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225);
  doc.text('Padra, Vadodara, Gujarat • Standards 5th to 10th (GSEB & English Medium)', pageWidth / 2, 30, { align: 'center' });

  // Title: Report Card
  doc.setTextColor(27, 42, 74);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`MONTHLY PROGRESS REPORT CARD - ${data.month.toUpperCase()}`, pageWidth / 2, 48, { align: 'center' });

  // Student Details Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(12, 54, pageWidth - 24, 28, 2, 2, 'FD');

  doc.setFontSize(9);
  doc.setTextColor(30, 27, 75);
  doc.setFont('helvetica', 'bold');
  doc.text(`Student Name: ${data.studentName}`, 16, 62);
  doc.text(`Roll Number: ${data.rollNumber}`, 16, 69);
  doc.text(`Standard & Board: Class ${data.standard} (${data.board})`, 16, 76);

  doc.text(`Parent Name: ${data.parentName}`, pageWidth / 2 + 5, 62);
  doc.text(`Batch: ${data.batchName}`, pageWidth / 2 + 5, 69);
  doc.text(`School: ${data.schoolName}`, pageWidth / 2 + 5, 76);

  // Attendance & Rank Summary Badges
  const badgeY = 88;
  doc.setFillColor(240, 253, 244); // light green
  doc.setDrawColor(187, 247, 208);
  doc.roundedRect(12, badgeY, 58, 20, 2, 2, 'FD');
  doc.setFontSize(8);
  doc.setTextColor(22, 101, 52);
  doc.text('ATTENDANCE RATE', 41, badgeY + 6, { align: 'center' });
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(`${data.attendancePct}% (${data.attendedClasses}/${data.totalClasses} Days)`, 41, badgeY + 14, { align: 'center' });

  // Score Badge
  doc.setFillColor(238, 242, 255); // light indigo
  doc.setDrawColor(199, 210, 254);
  doc.roundedRect(76, badgeY, 58, 20, 2, 2, 'FD');
  doc.setFontSize(8);
  doc.setTextColor(55, 48, 163);
  doc.text('OVERALL AVERAGE', 105, badgeY + 6, { align: 'center' });
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(`${data.overallPercentage}%`, 105, badgeY + 14, { align: 'center' });

  // Rank Badge
  doc.setFillColor(255, 247, 237); // light orange
  doc.setDrawColor(254, 215, 170);
  doc.roundedRect(140, badgeY, 58, 20, 2, 2, 'FD');
  doc.setFontSize(8);
  doc.setTextColor(154, 52, 18);
  doc.text('BATCH RANK', 169, badgeY + 6, { align: 'center' });
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(typeof data.batchRank === 'number' ? `#${data.batchRank}` : `${data.batchRank}`, 169, badgeY + 14, { align: 'center' });

  // Academic Test Marks Table
  const tableData = data.tests.map((t) => [
    t.subject,
    t.testTitle,
    `${t.marksObtained} / ${t.maxMarks}`,
    typeof t.marksObtained === 'number' ? `${t.percentage}%` : 'ABSENT',
    t.rank ? `#${t.rank}` : 'ABS',
    t.remarks || 'Satisfactory preparation',
  ]);

  autoTable(doc, {
    startY: 114,
    head: [['Subject', 'Test Title', 'Score', 'Percentage', 'Rank', 'Teacher Remark']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [30, 27, 75],
      textColor: [255, 255, 255],
      fontSize: 8.5,
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 8,
      halign: 'center',
    },
    columnStyles: {
      0: { halign: 'left', cellWidth: 26 },
      1: { halign: 'left', cellWidth: 50 },
      5: { halign: 'left', cellWidth: 48 },
    },
    margin: { left: 12, right: 12 },
  });

  // Plain-Language Teacher Assessment Box
  const tableFinalY = (doc as any).lastAutoTable.finalY + 8;
  doc.setFillColor(254, 243, 199); // amber soft
  doc.setDrawColor(251, 191, 36);
  doc.roundedRect(12, tableFinalY, pageWidth - 24, 22, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setTextColor(146, 64, 14);
  doc.setFont('helvetica', 'bold');
  doc.text('Faculty Performance Assessment & Correlation Insight:', 16, tableFinalY + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(69, 26, 3);
  const splitText = doc.splitTextToSize(data.plainLanguageSummary, pageWidth - 32);
  doc.text(splitText, 16, tableFinalY + 12);

  // Fee Status Box
  const feeY = tableFinalY + 27;
  doc.setFontSize(8);
  doc.setTextColor(30, 27, 75);
  doc.setFont('helvetica', 'bold');
  doc.text(`Fee Status (${data.month}): `, 14, feeY);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(22, 101, 52);
  doc.text(data.feeStatus, 45, feeY);

  // Signatures
  const signY = pageHeight - 28;
  doc.setDrawColor(148, 163, 184);
  doc.line(16, signY, 70, signY);
  doc.line(pageWidth - 70, signY, pageWidth - 16, signY);

  doc.setFontSize(8);
  doc.setTextColor(30, 27, 75);
  doc.setFont('helvetica', 'bold');
  doc.text('Subject Faculty Signature', 43, signY + 5, { align: 'center' });
  doc.text('Center Director Signature', pageWidth - 43, signY + 5, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('Jupiter Classes, Padra (Vadodara) • Official Evaluation Document', pageWidth / 2, pageHeight - 10, { align: 'center' });

  // Save PDF
  doc.save(`Jupiter_Classes_ReportCard_${data.studentName.replace(/\s+/g, '_')}_${data.month}.pdf`);
}

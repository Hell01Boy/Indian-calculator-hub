import jsPDF from 'jspdf';

export interface PdfReportData {
  title: string;
  subtitle?: string;
  timestamp?: string;
  inputs: Array<{ label: string; value: string }>;
  keyResults: Array<{ label: string; value: string; highlight?: boolean }>;
  tableData?: {
    headers: string[];
    rows: string[][];
  };
  footerNote?: string;
}

/**
 * Replaces Rupee symbol with 'Rs. ' to avoid core font encoding glitches in jsPDF standard fonts.
 */
const cleanCurrencyText = (str: string): string => {
  return str.replace(/₹/g, 'Rs. ');
};

export const generatePdfReport = (data: PdfReportData) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  let y = margin;

  // Header Banner Background
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 32, 'F');

  // App Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('INDIAN CALCULATOR HUB', margin, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(203, 213, 225); // slate-300
  doc.text('Official Financial & Tax Calculation Statement', margin, y + 13);

  const timestamp = data.timestamp || new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  doc.setFontSize(8);
  doc.text(`Generated: ${timestamp}`, pageWidth - margin, y + 13, { align: 'right' });

  y = 40;

  // Report Title Box
  doc.setFillColor(241, 245, 249); // slate-100
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 16, 2, 2, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(cleanCurrencyText(data.title.toUpperCase()), margin + 5, y + 10);

  if (data.subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(cleanCurrencyText(data.subtitle), pageWidth - margin - 5, y + 10, { align: 'right' });
  }

  y += 24;

  // Input Parameters Section
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('INPUT PARAMETERS', margin, y);
  y += 4;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  const colWidth = (pageWidth - margin * 2) / 2;
  data.inputs.forEach((input, index) => {
    const isEven = index % 2 === 0;
    const x = isEven ? margin : margin + colWidth;
    
    doc.setTextColor(100, 116, 139); // label
    doc.text(`${cleanCurrencyText(input.label)}:`, x, y);
    
    doc.setTextColor(15, 23, 42); // value
    doc.setFont('helvetica', 'bold');
    doc.text(cleanCurrencyText(input.value), x + 55, y);
    doc.setFont('helvetica', 'normal');

    if (!isEven || index === data.inputs.length - 1) {
      y += 7;
    }
  });

  if (data.inputs.length % 2 !== 0) {
    y += 7;
  }

  y += 4;

  // Key Results Summary Section
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('CALCULATION SUMMARY & OUTPUTS', margin, y);
  y += 4;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 6;

  data.keyResults.forEach((res) => {
    if (res.highlight) {
      doc.setFillColor(238, 242, 255); // indigo-50
      doc.setDrawColor(99, 102, 241);
      doc.roundedRect(margin, y - 4, pageWidth - margin * 2, 14, 2, 2, 'FD');

      doc.setTextColor(30, 27, 75);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text(cleanCurrencyText(res.label), margin + 5, y + 4);

      doc.setFontSize(13);
      doc.setTextColor(67, 56, 202);
      doc.text(cleanCurrencyText(res.value), pageWidth - margin - 5, y + 4, { align: 'right' });
      y += 18;
    } else {
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, y - 3, pageWidth - margin * 2, 10, 1, 1, 'FD');

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);
      doc.text(cleanCurrencyText(res.label), margin + 4, y + 3);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(cleanCurrencyText(res.value), pageWidth - margin - 4, y + 3, { align: 'right' });
      y += 13;
    }
  });

  y += 4;

  // Table Data (if present, e.g., yearly milestones or amortization)
  if (data.tableData && data.tableData.rows.length > 0) {
    if (y + 40 > pageHeight - margin) {
      doc.addPage();
      y = margin + 10;
    }

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('PROGRESSION & BREAKDOWN TABLE', margin, y);
    y += 4;

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;

    const numCols = data.tableData.headers.length;
    const tableColWidth = (pageWidth - margin * 2) / numCols;

    // Table Header
    doc.setFillColor(30, 41, 59); // slate-800
    doc.rect(margin, y, pageWidth - margin * 2, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);

    data.tableData.headers.forEach((header, idx) => {
      const align = idx === 0 ? 'left' : 'right';
      const xPos = idx === 0 ? margin + 3 : margin + tableColWidth * (idx + 1) - 3;
      doc.text(cleanCurrencyText(header), xPos, y + 5.5, { align });
    });

    y += 8;

    // Table Rows
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);

    data.tableData.rows.forEach((row, rowIdx) => {
      if (y + 8 > pageHeight - margin - 15) {
        doc.addPage();
        y = margin + 10;
      }

      if (rowIdx % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y, pageWidth - margin * 2, 7, 'F');
      }

      doc.setTextColor(30, 41, 59);
      row.forEach((cell, cellIdx) => {
        const align = cellIdx === 0 ? 'left' : 'right';
        const xPos = cellIdx === 0 ? margin + 3 : margin + tableColWidth * (cellIdx + 1) - 3;
        doc.text(cleanCurrencyText(cell), xPos, y + 5, { align });
      });

      y += 7;
    });
  }

  // Footer / Disclaimer
  const footerY = pageHeight - 12;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, footerY - 4, pageWidth - margin, footerY - 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    data.footerNote || 'This financial summary is generated for indicative planning purposes. Indian Calculator Hub.',
    margin,
    footerY
  );

  doc.text('Page 1 of 1', pageWidth - margin, footerY, { align: 'right' });

  // Save the PDF
  const filename = `${data.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_statement.pdf`;
  doc.save(filename);
};

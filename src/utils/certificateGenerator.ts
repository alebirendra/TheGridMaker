import jsPDF from 'jspdf';

export function generateCertificatePDF(artistName: string, completionDate: string): void {
  // Landscape Letter: 11 x 8.5 inches
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'in',
    format: [11, 8.5],
  });

  const name = artistName.trim() || 'Distinguished Artist';

  // Ornate decorative double borders
  doc.setDrawColor(30, 41, 59);
  doc.setLineWidth(0.04);
  doc.rect(0.5, 0.5, 10, 7.5);

  doc.setDrawColor(217, 119, 6); // amber/gold inner border
  doc.setLineWidth(0.015);
  doc.rect(0.65, 0.65, 9.7, 7.2);

  // Subtle corner decorative accents
  doc.setDrawColor(217, 119, 6);
  doc.rect(0.8, 0.8, 0.4, 0.4);
  doc.rect(9.8, 0.8, 0.4, 0.4);
  doc.rect(0.8, 7.3, 0.4, 0.4);
  doc.rect(9.8, 7.3, 0.4, 0.4);

  // Header
  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(217, 119, 6);
  doc.text('T H E   G R I D   M A K E R   A C A D E M Y', 5.5, 1.6, { align: 'center' });

  doc.setFont('times', 'bold');
  doc.setFontSize(28);
  doc.setTextColor(15, 23, 42);
  doc.text('CERTIFICATE OF MASTERY', 5.5, 2.3, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(12);
  doc.setTextColor(100, 116, 139);
  doc.text('This is officially awarded to celebrate the dedication and achievement of', 5.5, 3.0, { align: 'center' });

  // Artist Name
  doc.setFont('times', 'bold');
  doc.setFontSize(32);
  doc.setTextColor(15, 23, 42);
  doc.text(name, 5.5, 3.8, { align: 'center' });

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.015);
  doc.line(3.0, 4.0, 8.0, 4.0);

  // Description
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(51, 65, 85);
  doc.text(
    'For successfully completing the comprehensive 30-Day Grid Drawing Challenge,\nmastering proportions, perspective alignment, negative space observation,\nand classical precision scaling with 100% on-device discipline.',
    5.5,
    4.5,
    { align: 'center', lineHeightFactor: 1.4 }
  );

  // Seal / Badge
  doc.setDrawColor(217, 119, 6);
  doc.setFillColor(254, 243, 199);
  doc.circle(5.5, 5.9, 0.65, 'FD');
  doc.setFont('times', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(180, 83, 9);
  doc.text('30-DAY\nCHALLENGE\nVERIFIED', 5.5, 5.75, { align: 'center' });

  // Signature lines
  const sigY = 6.8;
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.01);
  doc.line(1.8, sigY, 4.2, sigY);
  doc.line(6.8, sigY, 9.2, sigY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text('Elena Rostova • Master Instructor', 3.0, sigY + 0.25, { align: 'center' });
  doc.text(`Date of Completion: ${completionDate || new Date().toLocaleDateString()}`, 8.0, sigY + 0.25, { align: 'center' });

  doc.save(`TheGridMaker_Certificate_${name.replace(/\s+/g, '_')}.pdf`);
}

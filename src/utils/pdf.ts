import { jsPDF } from 'jspdf';
import {
  isSafeExternalUrl,
  toMailtoHref,
  toTelHref,
  type CourseItem,
} from './courses';
import { formatReadableDate, type RegistrationRecord } from './validation';

/**
 * Replace characters outside WinAnsi / basic Latin-1 so jsPDF's built-in
 * Helvetica font renders cleanly without garbled glyphs.
 */
export function pdfSafeText(value: string): string {
  return value
    .replace(/\u2014|\u2013/g, '-')
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u00B7/g, '|')
    .replace(/\u2026/g, '...')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getImageFormat(dataUrl: string): 'PNG' | 'JPEG' | 'WEBP' | null {
  const match = /^data:image\/(png|jpeg|jpg|webp);base64,/i.exec(dataUrl);
  if (!match) return null;
  const raw = match[1].toUpperCase();
  if (raw === 'JPG' || raw === 'JPEG') return 'JPEG';
  if (raw === 'WEBP') return 'WEBP';
  return 'PNG';
}

function getInitials(fullName: string): string {
  return (
    fullName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'SR'
  );
}

/**
 * Build a vector-sharp A4 PDF confirmation receipt for a registration record.
 */
export function buildRegistrationPdf(
  record: RegistrationRecord,
  course?: CourseItem
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 16;
  const contentWidth = pageWidth - margin * 2; // 178mm

  // Subtle page frame
  doc.setDrawColor(224, 231, 255);
  doc.setLineWidth(0.4);
  doc.roundedRect(margin - 3, 12, contentWidth + 6, pageHeight - 24, 4, 4, 'S');

  // Header band (blue -> indigo -> violet simulated gradient strips)
  const headerX = margin - 3;
  const headerY = 12;
  const headerW = contentWidth + 6;
  const headerH = 34;
  const strips = 24;
  const stripW = headerW / strips;
  for (let i = 0; i < strips; i++) {
    const t = i / (strips - 1);
    // Interpolate #1d4ed8 (29,78,216) -> #4f46e5 (79,70,229) -> #6d28d9 (109,40,217)
    const r = Math.round(t < 0.5 ? 29 + (79 - 29) * (t * 2) : 79 + (109 - 79) * ((t - 0.5) * 2));
    const g = Math.round(t < 0.5 ? 78 + (70 - 78) * (t * 2) : 70 + (40 - 70) * ((t - 0.5) * 2));
    const b = Math.round(t < 0.5 ? 216 + (229 - 216) * (t * 2) : 229 + (217 - 229) * ((t - 0.5) * 2));
    doc.setFillColor(r, g, b);
    doc.rect(headerX + i * stripW, headerY, stripW + 0.3, headerH, 'F');
  }

  // Header text
  doc.setTextColor(219, 234, 254);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('Smart Registration Portal  |  Official Confirmation Receipt', margin + 2, headerY + 11);

  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'bold');
  doc.setFontSize(17);
  doc.text(pdfSafeText(record.registrationId), margin + 2, headerY + 21);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(224, 231, 255);
  doc.text('Registration Completed Successfully!', margin + 2, headerY + 28.5);

  doc.setTextColor(219, 234, 254);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text('Submitted On', pageWidth - margin - 2, headerY + 12, { align: 'right' });
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text(pdfSafeText(formatReadableDate(record.submittedAt)), pageWidth - margin - 2, headerY + 19, {
    align: 'right',
  });

  // Profile section
  let y = headerY + headerH + 10;
  const avatarSize = 22;
  const format = record.photoDataUrl ? getImageFormat(record.photoDataUrl) : null;
  let renderedPhoto = false;

  if (format && record.photoDataUrl) {
    try {
      doc.addImage(record.photoDataUrl, format, margin + 2, y, avatarSize, avatarSize, undefined, 'FAST');
      doc.setDrawColor(224, 231, 255);
      doc.setLineWidth(0.5);
      doc.rect(margin + 2, y, avatarSize, avatarSize, 'S');
      renderedPhoto = true;
    } catch {
      renderedPhoto = false;
    }
  }

  if (!renderedPhoto) {
    doc.setFillColor(79, 70, 229);
    doc.roundedRect(margin + 2, y, avatarSize, avatarSize, 3, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text(pdfSafeText(getInitials(record.fullName)), margin + 2 + avatarSize / 2, y + 13.5, {
      align: 'center',
    });
  }

  const profileTextX = margin + 2 + avatarSize + 6;
  const profileMaxW = pageWidth - margin - 2 - profileTextX;

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(doc.splitTextToSize(pdfSafeText(record.fullName), profileMaxW)[0] || '', profileTextX, y + 6.5);

  doc.setTextColor(67, 56, 202);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  const courseLines = doc.splitTextToSize(pdfSafeText(record.course), profileMaxW);
  doc.text(courseLines.slice(0, 2), profileTextX, y + 12.5);

  const subMetaY = y + 12.5 + (courseLines.length > 1 ? 8.5 : 5);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    doc.splitTextToSize(
      pdfSafeText(`${record.city}, ${record.state}  |  ${record.email}`),
      profileMaxW
    ),
    profileTextX,
    subMetaY
  );

  y = Math.max(y + avatarSize, subMetaY + 2) + 6;

  // Divider line
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.35);
  doc.line(margin + 2, y, pageWidth - margin - 2, y);
  y += 7;

  // Applicant details 2-column grid
  doc.setTextColor(67, 56, 202);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('APPLICANT & ENROLLMENT DETAILS', margin + 2, y);
  y += 6;

  const details: Array<{ label: string; value: string; mono?: boolean }> = [
    { label: 'Full Name', value: record.fullName },
    { label: 'Date of Birth', value: formatReadableDate(record.dob) },
    { label: 'Gender', value: record.gender },
    { label: 'Email Address', value: record.email },
    { label: 'Mobile Number', value: record.mobile, mono: true },
    { label: 'PIN Code', value: record.pinCode, mono: true },
    { label: 'City & State', value: `${record.city}, ${record.state}` },
    { label: 'Street Address', value: record.address },
    { label: 'Educational Qualification', value: record.qualification },
    { label: 'Selected Course', value: record.course },
    {
      label: 'Course Fee',
      value: course
        ? course.isFree
          ? 'Free (No tuition fee)'
          : course.feeLabel
        : 'Refer to course catalog',
    },
    { label: 'Account Security', value: 'Password securely hashed on server' },
  ];

  const colGap = 10;
  const innerWidth = contentWidth - 4;
  const colWidth = (innerWidth - colGap) / 2;

  for (let i = 0; i < details.length; i += 2) {
    const left = details[i];
    const right = details[i + 1];

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    const leftLines = doc.splitTextToSize(pdfSafeText(left.value), colWidth);
    const rightLines = right ? doc.splitTextToSize(pdfSafeText(right.value), colWidth) : [];
    const maxLines = Math.max(leftLines.length, rightLines.length, 1);
    const rowHeight = 5.5 + maxLines * 4.5 + 4;

    if (y + rowHeight > pageHeight - 28) {
      doc.addPage();
      y = 20;
    }

    // Left cell
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(left.label, margin + 2, y + 3);
    doc.setTextColor(15, 23, 42);
    doc.setFont(left.mono ? 'courier' : 'helvetica', 'bold');
    doc.setFontSize(left.mono ? 9 : 9.5);
    doc.text(leftLines, margin + 2, y + 8);

    // Right cell
    if (right) {
      const rightX = margin + 2 + colWidth + colGap;
      doc.setTextColor(100, 116, 139);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text(right.label, rightX, y + 3);
      doc.setTextColor(15, 23, 42);
      doc.setFont(right.mono ? 'courier' : 'helvetica', 'bold');
      doc.setFontSize(right.mono ? 9 : 9.5);
      doc.text(rightLines, rightX, y + 8);
    }

    doc.setDrawColor(241, 245, 249);
    doc.setLineWidth(0.3);
    doc.line(margin + 2, y + rowHeight - 1.5, pageWidth - margin - 2, y + rowHeight - 1.5);
    y += rowHeight;
  }

  // Course Support & Reference Video Box
  if (course) {
    y += 4;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    const feeNoteLines = doc.splitTextToSize(pdfSafeText(course.feeNote), innerWidth - 10);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    const officeLines = doc.splitTextToSize(pdfSafeText(course.contactOffice), colWidth - 4);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    const videoTitleLines = doc.splitTextToSize(pdfSafeText(course.video.title), colWidth - 4);

    const supportHeight = 14.5 + officeLines.length * 3.8;
    const videoHeight = 5 + videoTitleLines.length * 4 + 5;
    const boxHeight = Math.max(46, 18 + feeNoteLines.length * 4 + Math.max(supportHeight, videoHeight) + 6);

    if (y + boxHeight > pageHeight - 28) {
      doc.addPage();
      y = 20;
    }

    doc.setFillColor(245, 247, 255);
    doc.setDrawColor(199, 210, 254);
    doc.setLineWidth(0.4);
    doc.roundedRect(margin + 2, y, innerWidth, boxHeight, 3, 3, 'FD');

    let by = y + 7;
    doc.setTextColor(67, 56, 202);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(pdfSafeText(`${course.code}  |  ${course.level}  |  ${course.duration}`), margin + 7, by);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text(pdfSafeText(course.isFree ? 'Free' : course.feeLabel), pageWidth - margin - 7, by, {
      align: 'right',
    });

    by += 5.5;
    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(feeNoteLines, margin + 7, by);
    by += feeNoteLines.length * 4 + 3;

    doc.setDrawColor(224, 231, 255);
    doc.line(margin + 7, by, pageWidth - margin - 7, by);
    by += 5.5;

    // Left: Direct Support
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('DIRECT COURSE SUPPORT', margin + 7, by);

    doc.setTextColor(30, 41, 59);
    doc.setFont('courier', 'bold');
    doc.setFontSize(8.5);
    doc.textWithLink(pdfSafeText(course.contactPhone), margin + 7, by + 5, {
      url: toTelHref(course.contactPhone),
    });

    doc.setTextColor(67, 56, 202);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.textWithLink(pdfSafeText(course.contactEmail), margin + 7, by + 10, {
      url: toMailtoHref(course.contactEmail, `Inquiry: ${course.code}`),
    });

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(officeLines, margin + 7, by + 14.5);

    // Right: Video Reference
    const rightX = margin + 7 + colWidth;
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('REFERENCE COURSE VIDEO', rightX, by);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.text(videoTitleLines, rightX, by + 5);

    const afterTitleY = by + 5 + videoTitleLines.length * 4;
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(pdfSafeText(`${course.video.channel} | ${course.video.duration}`), rightX, afterTitleY);

    if (isSafeExternalUrl(course.video.url)) {
      doc.setTextColor(109, 40, 217);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.textWithLink('Watch Reference Video', rightX, afterTitleY + 5, {
        url: course.video.url,
      });
    }
  }

  // Footer
  const footerY = pageHeight - 17;
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.line(margin + 2, footerY - 5, pageWidth - margin - 2, footerY - 5);

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(
    pdfSafeText(`Smart Registration Portal  |  Ref: ${record.registrationId}`),
    margin + 2,
    footerY
  );
  doc.text(
    pdfSafeText(`Generated on ${formatReadableDate(new Date().toISOString())}`),
    pageWidth - margin - 2,
    footerY,
    { align: 'right' }
  );

  return doc;
}

export function downloadRegistrationPdf(
  record: RegistrationRecord,
  course?: CourseItem
): void {
  const doc = buildRegistrationPdf(record, course);
  const safeId = record.registrationId.replace(/[^A-Za-z0-9_-]/g, '');
  doc.save(`registration-${safeId || 'confirmation'}.pdf`);
}

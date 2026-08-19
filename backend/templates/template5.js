const { PAGE, takeForOnePage, truncateToHeight } = require('../pdfUtils');

function formatDate(dateString) {
    if (!dateString) return '';
    try {
        const d = String(dateString).trim();
        if (!d) return '';
        const date = new Date(d + '-01');
        return isNaN(date.getTime()) ? d : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    } catch (e) { return String(dateString || ''); }
}

/** Single page: Brown abstract layout with circular photo (matches UI preview). No addPage(). */
module.exports = async function generateTemplate5(doc, data, colorScheme, profilePhoto) {
    const margin = 40;
    const maxY = PAGE.height - margin;
    const pageW = doc.page.width;
    const pageH = doc.page.height;

    // Background
    doc.rect(0, 0, pageW, pageH).fill('#ffffff');

    // Large abstract circles (top-left and bottom-right)
    const brown = '#8d6e63';
    doc.fillColor(brown);
    // Top-left big circle
    doc.circle(-120, -120, 260).fill();
    // Bottom-right big circle
    doc.circle(pageW + 80, pageH + 40, 200).fill();

    // Main content area
    let y = margin + 10;

    // Header: name + title (centered)
    doc.fillColor('#333333')
        .font('Helvetica-Bold')
        .fontSize(28)
        .text((data.personal.fullName || 'Your Name').toUpperCase(), 0, y, { align: 'center' });
    y += 32;

    doc.font('Helvetica-Bold')
        .fontSize(12)
        .fillColor('#555555')
        .text((data.personal.jobTitle || 'BACKEND DEVELOPER').toUpperCase(), 0, y, { align: 'center' });
    y += 40;

    // Photo on left overlapping circle
    const photoSize = 110;
    if (profilePhoto && profilePhoto.buffer) {
        try {
            const photoX = margin - 10;
            const photoY = margin + 30;
            doc.save();
            doc.circle(photoX + photoSize / 2, photoY + photoSize / 2, photoSize / 2).clip();
            doc.image(profilePhoto.buffer, photoX, photoY, { width: photoSize, height: photoSize });
            doc.restore();
        } catch (e) {
            // ignore image errors
        }
    }

    // Two columns: left (contact + skills), right (work experience + summary)
    const contentTop = margin + 120;
    const gutter = 30;
    const colW = (pageW - margin * 2 - gutter) / 2;
    const leftX = margin;
    const rightX = margin + colW + gutter;

    let leftY = contentTop;
    let rightY = contentTop;

    // Left column - CONTACT box
    doc.fillColor(brown)
        .rect(leftX, leftY, colW, 24)
        .fill();
    doc.fillColor('#ffffff')
        .font('Helvetica-Bold')
        .fontSize(11)
        .text('CONTACT', leftX + 10, leftY + 6);
    leftY += 28;

    doc.font('Helvetica')
        .fontSize(9)
        .fillColor('#333333');
    if (data.personal.phone) {
        doc.text(String(data.personal.phone), leftX, leftY, { width: colW });
        leftY += 12;
    }
    if (data.personal.email) {
        doc.text(String(data.personal.email), leftX, leftY, { width: colW });
        leftY += 12;
    }
    if (data.personal.location) {
        doc.text(String(data.personal.location), leftX, leftY, { width: colW });
        leftY += 16;
    }

    // Left column - EXPERTISE box (skills)
    if ((data.skills.technical || []).length) {
        doc.fillColor(brown)
            .rect(leftX, leftY + 6, colW, 24)
            .fill();
        doc.fillColor('#ffffff')
            .font('Helvetica-Bold')
            .fontSize(11)
            .text('EXPERTISE', leftX + 10, leftY + 12);
        leftY += 38;

        doc.font('Helvetica')
            .fontSize(9)
            .fillColor('#333333');
        takeForOnePage(data.skills.technical, 6).forEach(skill => {
            if (leftY > maxY - 20) return;
            doc.text('• ' + String(skill), leftX, leftY, { width: colW });
            leftY += 11;
        });
    }

    // Right column - WORK EXPERIENCE header bar
    doc.fillColor(brown)
        .rect(rightX, rightY, colW, 24)
        .fill();
    doc.fillColor('#ffffff')
        .font('Helvetica-Bold')
        .fontSize(11)
        .text('WORK EXPERIENCE', rightX + 10, rightY + 6);
    rightY += 30;

    const experiences = takeForOnePage(data.experience, 2);
    doc.font('Helvetica-Bold')
        .fontSize(10)
        .fillColor('#333333');

    experiences.forEach(exp => {
        if (rightY > maxY - 40) return;
        const title = (exp.title || '').trim();
        const company = (exp.company || '').trim();
        const dateStr = exp.isCurrent
            ? `${formatDate(exp.startDate)} – Present`
            : `${formatDate(exp.startDate)} – ${formatDate(exp.endDate)}`;

        if (title) {
            doc.text(title, rightX, rightY, { width: colW });
            rightY += 12;
        }
        doc.font('Helvetica')
            .fontSize(9)
            .fillColor('#555555')
            .text(company, rightX, rightY, { width: colW });
        rightY += 11;

        if (dateStr.trim()) {
            doc.fillColor('#777777')
                .fontSize(8)
                .text(dateStr, rightX, rightY, { width: colW });
            rightY += 10;
        }

        const desc = (exp.description || '').trim();
        if (desc) {
            doc.fillColor('#333333')
                .font('Helvetica')
                .fontSize(9);
            const maxDescH = 40;
            const { text: dText, height: dH } = truncateToHeight(doc, desc, colW, maxDescH, { fontSize: 9 });
            doc.text(dText, rightX, rightY, { width: colW, align: 'justify' });
            rightY += dH + 10;
        }
        rightY += 6;
        doc.font('Helvetica-Bold').fontSize(10).fillColor('#333333');
    });

    // Right column - SUMMARY below experience (if space)
    const summary = (data.summary || '').trim();
    if (summary && rightY < maxY - 40) {
        rightY += 6;
        doc.fillColor(brown)
            .rect(rightX, rightY, colW, 20)
            .fill();
        doc.fillColor('#ffffff')
            .font('Helvetica-Bold')
            .fontSize(10)
            .text('PROFILE', rightX + 10, rightY + 4);
        rightY += 26;

        doc.font('Helvetica')
            .fontSize(9)
            .fillColor('#333333');
        const maxSumH = maxY - rightY - 10;
        const { text: sText, height: sH } = truncateToHeight(doc, summary, colW, maxSumH, { fontSize: 9 });
        doc.text(sText, rightX, rightY, { width: colW, align: 'justify' });
    }
};

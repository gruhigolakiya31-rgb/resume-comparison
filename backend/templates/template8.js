const { PAGE, takeForOnePage, truncateToHeight, rgbString } = require('../pdfUtils');

function formatDate(dateString) {
    if (!dateString) return '';
    try {
        const d = String(dateString).trim();
        if (!d) return '';
        const date = new Date(d + '-01');
        return isNaN(date.getTime()) ? d : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    } catch (e) { return String(dateString || ''); }
}

/** Single page: left border accent, experience left column, contact/skills right. No addPage(). */
module.exports = async function generateTemplate8(doc, data, colorScheme, profilePhoto) {
    const margin = 45;
    const maxY = PAGE.height - margin;
    const rightColW = doc.page.width * 0.32;
    const leftColW = doc.page.width - rightColW - margin * 2;
    const rightColX = doc.page.width - rightColW - margin;
    const accent = colorScheme.primary;

    if (profilePhoto && profilePhoto.buffer) {
        try {
            const r = 40;
            const cx = doc.page.width - margin - r;
            const cy = margin + r;
            doc.save();
            doc.strokeColor(rgbString(accent)).lineWidth(2).circle(cx, cy, r).stroke();
            doc.circle(cx, cy, r).clip();
            doc.image(profilePhoto.buffer, cx - r, cy - r, { width: r * 2, height: r * 2 });
            doc.restore();
        } catch (e) { }
    }

    let yPos = 52;
    doc.fillColor(rgbString(accent)).rect(margin, yPos, 4, 72).fill();
    const textX = margin + 22;
    doc.fillColor(rgbString(accent)).fontSize(24).font('Helvetica-Bold').text(data.personal.fullName, textX, yPos, { width: doc.page.width - textX - 120 });
    yPos += 38;
    doc.fillColor('#555').fontSize(13).font('Helvetica').text(data.personal.jobTitle, textX, yPos);
    yPos += 70;

    const startY = yPos;
    doc.fillColor(rgbString(accent)).fontSize(11).font('Helvetica-Bold').text('WORK EXPERIENCE', margin, yPos);
    yPos += 24;
    takeForOnePage(data.experience, 2).forEach(exp => {
        if (yPos > maxY - 30) return;
        doc.fillColor('black').fontSize(11).font('Helvetica-Bold').text(exp.title || '', margin, yPos);
        yPos += 14;
        doc.fillColor('#666').fontSize(9).text(`${formatDate(exp.startDate)} – ${exp.isCurrent ? 'Present' : formatDate(exp.endDate)}`, margin, yPos);
        yPos += 12;
        doc.fillColor('black').fontSize(10).text(exp.company || '', margin, yPos);
        yPos += 12;
        const desc = (exp.description || '').trim();
        if (desc) {
            const { text: dt, height: dh } = truncateToHeight(doc, desc, leftColW, 38, { fontSize: 9 });
            doc.fontSize(9).text(dt, margin, yPos, { width: leftColW, align: 'justify' });
            yPos += dh + 16;
        }
        yPos += 6;
    });

    let rightY = startY;
    doc.fillColor(rgbString(accent)).fontSize(11).font('Helvetica-Bold').text('CONTACT', rightColX, rightY);
    rightY += 22;
    doc.fillColor('black').fontSize(9).font('Helvetica');
    if (data.personal.email) { doc.text(data.personal.email, rightColX, rightY); rightY += 12; }
    if (data.personal.phone) { doc.text(data.personal.phone, rightColX, rightY); rightY += 22; }
    else rightY += 10;
    doc.fillColor(rgbString(accent)).fontSize(11).font('Helvetica-Bold').text('SKILLS', rightColX, rightY);
    rightY += 22;
    doc.fillColor('black').fontSize(9);
    (data.skills.technical || []).slice(0, 6).forEach(s => {
        if (rightY > maxY - 12) return;
        doc.text(`• ${String(s).trim()}`, rightColX, rightY);
        rightY += 12;
    });
};

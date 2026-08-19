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

/** Single page: centered header, contact left / about right, experience + skills. No addPage(). */
module.exports = async function generateTemplate3(doc, data, colorScheme, profilePhoto) {
    const margin = 45;
    const maxY = PAGE.height - margin;
    doc.rect(0, 0, doc.page.width, doc.page.height).fill('#faf9f7');

    let yPos = 55;
    const centerX = doc.page.width / 2;
    const colW = doc.page.width / 2 - 55;
    const leftX = 50;
    const rightX = centerX + 15;

    doc.fillColor('#333').fontSize(20).font('Helvetica-Bold')
        .text((data.personal.fullName || '').toUpperCase(), 0, yPos, { align: 'center' });
    yPos += 32;
    doc.fontSize(12).font('Helvetica').text((data.personal.jobTitle || '').toUpperCase(), 0, yPos, { align: 'center' });
    yPos += 10;

    // Small circular profile photo under name (centered)
    if (profilePhoto && profilePhoto.buffer) {
        try {
            const photoSize = 52;
            const photoX = centerX - photoSize / 2;
            const photoY = yPos;
            doc.circle(centerX, photoY + photoSize / 2, photoSize / 2 + 3)
                .lineWidth(1)
                .strokeColor('#bbb')
                .stroke();
            doc.image(profilePhoto.buffer, photoX, photoY, { width: photoSize, height: photoSize });
            yPos = photoY + photoSize + 20;
        } catch (e) {
            yPos += 28;
        }
    } else {
        yPos += 28;
    }

    const sectionStart = yPos;
    doc.fontSize(10).font('Helvetica-Bold').fillColor('#333').text('CONTACT', leftX, yPos, { width: colW, align: 'right' });
    yPos += 16;
    doc.fontSize(9).font('Helvetica');
    if (data.personal.email) { doc.text(data.personal.email, leftX, yPos, { align: 'right', width: colW }); yPos += 12; }
    if (data.personal.phone) { doc.text(data.personal.phone, leftX, yPos, { align: 'right', width: colW }); yPos += 12; }
    if (data.personal.location) { doc.text(data.personal.location, leftX, yPos, { align: 'right', width: colW }); yPos += 18; }
    else yPos += 6;

    let rightY = sectionStart;
    doc.fontSize(10).font('Helvetica-Bold').text('ABOUT', rightX, rightY);
    rightY += 16;
    doc.fontSize(9).font('Helvetica');
    const { text: aboutT, height: aboutH } = truncateToHeight(doc, data.summary || '', colW, 50, { fontSize: 9 });
    doc.text(aboutT, rightX, rightY, { width: colW });
    rightY += aboutH + 20;
    yPos = Math.max(yPos, rightY) + 18;

    doc.strokeColor('#ccc').lineWidth(0.5).moveTo(centerX - 80, yPos).lineTo(centerX + 80, yPos).stroke();
    yPos += 28;

    doc.fontSize(11).font('Helvetica-Bold').text('EXPERIENCE', 0, yPos, { align: 'center' });
    yPos += 24;
    takeForOnePage(data.experience, 2).forEach(exp => {
        if (yPos > maxY - 30) return;
        doc.fontSize(10).font('Helvetica-Bold').text(exp.title || '', 50, yPos);
        yPos += 14;
        doc.fontSize(9).font('Helvetica').fillColor('#555').text(exp.company || '', 50, yPos);
        yPos += 12;
        const desc = (exp.description || '').trim();
        if (desc) {
            doc.fillColor('black');
            const { text: dt, height: dh } = truncateToHeight(doc, desc, doc.page.width - 100, 32, { fontSize: 9 });
            doc.text(dt, 50, yPos, { width: doc.page.width - 100 });
            yPos += dh + 14;
        }
        yPos += 6;
    });

    if (yPos < maxY - 35) {
        yPos += 8;
        doc.fontSize(11).font('Helvetica-Bold').text('SKILLS', 0, yPos, { align: 'center' });
        yPos += 18;
        doc.fontSize(9).font('Helvetica').text((data.skills.technical || []).slice(0, 10).join(' • '), 50, yPos, { width: doc.page.width - 100 });
    }
};

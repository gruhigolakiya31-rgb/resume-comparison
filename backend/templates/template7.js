const { PAGE, takeForOnePage, truncateToHeight, rgbString } = require('../pdfUtils');

/** Single page: purple header, two columns (contact/skills left, experience right). No addPage(). */
module.exports = async function generateTemplate7(doc, data, colorScheme, profilePhoto) {
    const margin = 45;
    const maxY = PAGE.height - margin;
    const leftColW = doc.page.width * 0.32;
    const rightColX = leftColW + margin;
    const rightColW = doc.page.width - rightColX - margin;
    const primary = colorScheme.primary;

    doc.fillColor(rgbString(primary)).rect(0, 0, doc.page.width, 115).fill();
    if (profilePhoto && profilePhoto.buffer) {
        try {
            doc.save();
            doc.strokeColor('white').lineWidth(2).circle(90, 58, 42).stroke();
            doc.circle(90, 58, 42).clip();
            doc.image(profilePhoto.buffer, 48, 16, { width: 84, height: 84 });
            doc.restore();
        } catch (e) { }
    }
    doc.fillColor('white').fontSize(26).font('Helvetica-Bold').text(data.personal.fullName, 175, 42);
    doc.fontSize(13).font('Helvetica').text(data.personal.jobTitle, 175, 78);

    let yPos = 138;
    doc.fillColor(rgbString(primary)).fontSize(11).font('Helvetica-Bold').text('CONTACT', margin, yPos);
    yPos += 18;
    doc.fillColor('black').fontSize(9).font('Helvetica');
    if (data.personal.email) { doc.text(data.personal.email, margin, yPos, { width: leftColW - margin }); yPos += 12; }
    if (data.personal.phone) { doc.text(data.personal.phone, margin, yPos, { width: leftColW - margin }); yPos += 22; }
    else yPos += 10;

    doc.fillColor(rgbString(primary)).fontSize(11).font('Helvetica-Bold').text('SKILLS', margin, yPos);
    yPos += 18;
    doc.fillColor('black').fontSize(9);
    (data.skills.technical || []).slice(0, 6).forEach(s => {
        if (yPos > maxY - 12) return;
        doc.text(`• ${String(s).trim()}`, margin, yPos, { width: leftColW - margin });
        yPos += 12;
    });

    let rightY = 138;
    doc.fillColor(rgbString(primary)).fontSize(11).font('Helvetica-Bold').text('WORK EXPERIENCE', rightColX, rightY);
    rightY += 22;
    takeForOnePage(data.experience, 2).forEach(exp => {
        if (rightY > maxY - 28) return;
        doc.fillColor(rgbString(primary)).fontSize(10).font('Helvetica-Bold').text(exp.title || '', rightColX, rightY);
        rightY += 14;
        doc.fillColor('black').fontSize(9).font('Helvetica').text(exp.company || '', rightColX, rightY);
        rightY += 12;
        const desc = (exp.description || '').trim();
        if (desc) {
            const { text: dt, height: dh } = truncateToHeight(doc, desc, rightColW, 40, { fontSize: 9 });
            doc.fontSize(9).text(dt, rightColX, rightY, { width: rightColW, align: 'justify' });
            rightY += dh + 16;
        }
        rightY += 6;
    });
};

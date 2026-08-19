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

/** Single page: main left, sidebar right (contact + skills). No addPage(). */
module.exports = async function generateTemplate4(doc, data, colorScheme, profilePhoto) {
    const margin = 40;
    const maxY = PAGE.height - margin;
    const sidebarWidth = doc.page.width * 0.32;
    const contentWidth = doc.page.width - sidebarWidth;
    const mainX = 40;
    const mainW = contentWidth - 80;
    const sidebarX = contentWidth + 25;
    const sidebarW = sidebarWidth - 50;

    doc.fillColor(require('../pdfUtils').rgbString(colorScheme.primary)).rect(contentWidth, 0, sidebarWidth, doc.page.height).fill();

    let sidebarY = 48;
    if (profilePhoto && profilePhoto.buffer) {
        try {
            doc.save();
            doc.circle(sidebarX + sidebarW / 2, sidebarY + 42, 38).clip();
            doc.image(profilePhoto.buffer, sidebarX + sidebarW / 2 - 38, sidebarY, { width: 76, height: 76 });
            doc.restore();
            sidebarY += 95;
        } catch (e) { sidebarY += 50; }
    } else { sidebarY += 50; }

    doc.fillColor('white').fontSize(11).font('Helvetica-Bold').text('CONTACT', sidebarX, sidebarY);
    sidebarY += 18;
    doc.fontSize(9).font('Helvetica');
    if (data.personal.email) { doc.text(data.personal.email, sidebarX, sidebarY, { width: sidebarW }); sidebarY += 12; }
    if (data.personal.phone) { doc.text(data.personal.phone, sidebarX, sidebarY, { width: sidebarW }); sidebarY += 12; }
    if (data.personal.location) { doc.text(data.personal.location, sidebarX, sidebarY, { width: sidebarW }); sidebarY += 22; }
    else sidebarY += 10;

    doc.fontSize(11).font('Helvetica-Bold').text('SKILLS', sidebarX, sidebarY);
    sidebarY += 18;
    doc.fontSize(9);
    (data.skills.technical || []).slice(0, 8).forEach(s => {
        if (sidebarY > maxY - 15) return;
        doc.text(`• ${String(s).trim()}`, sidebarX, sidebarY, { width: sidebarW });
        sidebarY += 12;
    });

    let mainY = 52;
    doc.fillColor(require('../pdfUtils').rgbString(colorScheme.primary)).fontSize(22).font('Helvetica-Bold')
        .text((data.personal.fullName || '').toUpperCase(), mainX, mainY);
    mainY += 28;
    doc.fillColor('#555').fontSize(11).font('Helvetica').text((data.personal.jobTitle || '').toUpperCase(), mainX, mainY);
    mainY += 24;
    doc.strokeColor('#ddd').lineWidth(0.5).moveTo(mainX, mainY).lineTo(contentWidth - 40, mainY).stroke();
    mainY += 20;

    if (data.summary && mainY < maxY - 50) {
        doc.fillColor('black').fontSize(11).font('Helvetica-Bold').text('PROFILE', mainX, mainY);
        mainY += 16;
        doc.fontSize(9).font('Helvetica');
        const { text: st, height: sh } = truncateToHeight(doc, data.summary, mainW, 48, { fontSize: 9 });
        doc.text(st, mainX, mainY, { width: mainW, align: 'justify' });
        mainY += sh + 16;
    }

    doc.fillColor('black').fontSize(11).font('Helvetica-Bold').text('EXPERIENCE', mainX, mainY);
    mainY += 18;
    takeForOnePage(data.experience, 2).forEach(exp => {
        if (mainY > maxY - 30) return;
        doc.fontSize(10).font('Helvetica-Bold').text(exp.title || '', mainX, mainY);
        mainY += 13;
        doc.fontSize(9).font('Helvetica').fillColor('#555')
            .text(`${exp.company || ''}  |  ${exp.isCurrent ? formatDate(exp.startDate) + ' – Present' : formatDate(exp.startDate) + ' – ' + formatDate(exp.endDate)}`, mainX, mainY);
        mainY += 12;
        const desc = (exp.description || '').trim();
        if (desc) {
            doc.fillColor('black');
            const { text: dt, height: dh } = truncateToHeight(doc, desc, mainW, 36, { fontSize: 9 });
            doc.text(dt, mainX, mainY, { width: mainW, align: 'justify' });
            mainY += dh + 12;
        }
        mainY += 6;
    });
};

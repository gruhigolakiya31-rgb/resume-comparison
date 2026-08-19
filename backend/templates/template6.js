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

/** Single page: left sidebar (skills + contact), right main (name, title, experience). No addPage(). */
module.exports = async function generateTemplate6(doc, data, colorScheme, profilePhoto) {
    const margin = 35;
    const maxY = PAGE.height - margin;
    const sidebarWidth = Math.min(165, doc.page.width * 0.3);
    const mainX = sidebarWidth + 30;
    const mainW = doc.page.width - mainX - margin;

    doc.rect(0, 0, sidebarWidth, doc.page.height).fill('#f0f5eb');
    doc.strokeColor(require('../pdfUtils').rgbString(colorScheme.primary)).lineWidth(3).moveTo(sidebarWidth, 0).lineTo(sidebarWidth, doc.page.height).stroke();

    let sideY = 45;
    if (profilePhoto && profilePhoto.buffer) {
        try {
            doc.save();
            doc.circle(sidebarWidth / 2, sideY + 45, 40).clip();
            doc.image(profilePhoto.buffer, sidebarWidth / 2 - 40, sideY, { width: 80, height: 80 });
            doc.restore();
            sideY += 100;
        } catch (e) { sideY += 55; }
    } else { sideY += 55; }

    doc.fillColor(colorScheme.primary).fontSize(12).font('Helvetica-Bold').text('Skills', 22, sideY);
    sideY += 20;
    doc.fontSize(9).font('Helvetica').fillColor('black');
    (data.skills.technical || []).slice(0, 8).forEach(s => {
        if (sideY > maxY - 15) return;
        doc.text(`• ${String(s).trim()}`, 22, sideY, { width: sidebarWidth - 44 });
        sideY += 13;
    });
    sideY += 22;
    doc.fillColor(colorScheme.primary).fontSize(12).font('Helvetica-Bold').text('Contact', 22, sideY);
    sideY += 20;
    doc.fontSize(9).font('Helvetica').fillColor('black');
    if (data.personal.email) { doc.text(data.personal.email, 22, sideY, { width: sidebarWidth - 44 }); sideY += 13; }
    if (data.personal.phone) { doc.text(data.personal.phone, 22, sideY, { width: sidebarWidth - 44 }); sideY += 13; }

    let mainY = 50;
    doc.fillColor(require('../pdfUtils').rgbString(colorScheme.primary)).rect(sidebarWidth, 50, doc.page.width - sidebarWidth, 95).fill();
    doc.fillColor('white').fontSize(24).font('Helvetica-Bold').text(data.personal.fullName, mainX, 68);
    doc.fontSize(13).font('Helvetica').text(data.personal.jobTitle, mainX, 105);
    mainY = 168;

    doc.fillColor(colorScheme.primary).fontSize(12).font('Helvetica-Bold').text('Work History', mainX, mainY);
    mainY += 24;
    takeForOnePage(data.experience, 2).forEach(exp => {
        if (mainY > maxY - 30) return;
        doc.fillColor('black').fontSize(11).font('Helvetica-Bold').text(exp.title || '', mainX, mainY);
        mainY += 16;
        doc.fontSize(10).font('Helvetica').text(exp.company || '', mainX, mainY);
        mainY += 14;
        const desc = (exp.description || '').trim();
        if (desc) {
            const { text: dt, height: dh } = truncateToHeight(doc, desc, mainW, 40, { fontSize: 9 });
            doc.fontSize(9).font('Helvetica').text(dt, mainX, mainY, { width: mainW, align: 'justify' });
            mainY += dh + 16;
        }
        mainY += 6;
    });
};

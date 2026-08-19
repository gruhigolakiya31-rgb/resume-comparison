
const { PAGE, takeForOnePage, truncateToHeight } = require('../pdfUtils');

/** Single page: top header bar, left sidebar (contact, education, skills), main (about, experience). No addPage(). */
module.exports = async function generateTemplate10(doc, data, colorScheme, profilePhoto) {
    const margin = 38;
    const maxY = PAGE.height - margin;
    const sidebarWidth = doc.page.width * 0.32;
    const mainX = sidebarWidth + 45;
    const mainW = doc.page.width - mainX - margin;

    doc.rect(0, 45, doc.page.width, 95).fill('#d7ccc8');
    doc.fillColor('#2c1810').fontSize(24).font('Helvetica-Bold').text((data.personal.fullName || '').toUpperCase(), mainX - 5, 62);
    doc.fontSize(13).text((data.personal.jobTitle || '').toUpperCase(), mainX - 5, 98);
    doc.rect(0, 140, sidebarWidth, doc.page.height - 140).fill('#5d4037');

    if (profilePhoto && profilePhoto.buffer) {
        try {
            const r = 52;
            const px = sidebarWidth - 52;
            const py = 95;
            doc.save();
            doc.circle(px, py, r).lineWidth(4).stroke('white');
            doc.circle(px, py, r).clip();
            doc.image(profilePhoto.buffer, px - r, py - r, { width: r * 2, height: r * 2 });
            doc.restore();
        } catch (e) { }
    }

    let sideY = 200;
    doc.fillColor('white').fontSize(9).font('Helvetica');
    if (data.personal.email) { doc.text(data.personal.email, 28, sideY, { width: sidebarWidth - 56 }); sideY += 16; }
    if (data.personal.phone) { doc.text(data.personal.phone, 28, sideY, { width: sidebarWidth - 56 }); sideY += 16; }
    if (data.personal.location) { doc.text(data.personal.location, 28, sideY, { width: sidebarWidth - 56 }); sideY += 32; }
    else sideY += 16;

    doc.fontSize(11).font('Helvetica-Bold').text('EDUCATION', 28, sideY);
    sideY += 20;
    doc.strokeColor('#cccccc').lineWidth(0.5).moveTo(28, sideY).lineTo(sidebarWidth - 28, sideY).stroke();
    sideY += 18;
    (data.education || []).slice(0, 1).forEach(edu => {
        doc.fontSize(10).font('Helvetica-Bold').text(edu.degree || '', 28, sideY);
        sideY += 13;
        doc.fontSize(9).font('Helvetica').text(edu.institution || '', 28, sideY);
        sideY += 20;
    });
    sideY += 12;
    doc.fontSize(11).font('Helvetica-Bold').text('SKILLS', 28, sideY);
    sideY += 20;
    doc.fontSize(9).font('Helvetica');
    (data.skills.technical || []).slice(0, 6).forEach(s => {
        if (sideY > maxY - 15) return;
        doc.text(`• ${String(s).trim()}`, 28, sideY);
        sideY += 13;
    });

    let mainY = 158;
    function sectionHead(text, y) {
        doc.fillColor('#2c1810').fontSize(12).font('Helvetica-Bold').text(text, mainX, y);
        doc.strokeColor('#a1887f').lineWidth(1).moveTo(mainX, y + 16).lineTo(mainX + mainW, y + 16).stroke();
        return y + 26;
    }
    mainY = sectionHead('ABOUT ME', mainY);
    doc.fillColor('#444').fontSize(9).font('Helvetica');
    const { text: st, height: sh } = truncateToHeight(doc, data.summary || '', mainW, 42, { fontSize: 9 });
    doc.text(st, mainX, mainY, { width: mainW, align: 'justify' });
    mainY += sh + 22;
    mainY = sectionHead('WORK EXPERIENCE', mainY);
    takeForOnePage(data.experience, 2).forEach(exp => {
        if (mainY > maxY - 30) return;
        doc.fillColor('#5d4037').fontSize(11).font('Helvetica-Bold').text(exp.title || '', mainX, mainY);
        mainY += 14;
        doc.fillColor('#6d4c41').fontSize(10).font('Helvetica-Bold').text(exp.company || '', mainX, mainY);
        mainY += 13;
        const desc = (exp.description || '').trim();
        if (desc) {
            doc.fillColor('#444').fontSize(9).font('Helvetica');
            const { text: dt, height: dh } = truncateToHeight(doc, desc, mainW, 36, { fontSize: 9 });
            doc.text(dt, mainX, mainY, { width: mainW, align: 'justify' });
            mainY += dh + 16;
        }
        mainY += 6;
    });
};

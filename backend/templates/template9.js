const { PAGE, takeForOnePage, truncateToHeight, rgbString } = require('../pdfUtils');

/** Single page: sidebar (name, job, contact, languages), main (summary, education, skills, experience). No addPage(). */
module.exports = async function generateTemplate9(doc, data, colorScheme, profilePhoto) {
    const margin = 28;
    const maxY = PAGE.height - margin;
    const sidebarWidth = doc.page.width * 0.32;
    const mainX = sidebarWidth + 28;
    const mainW = doc.page.width - mainX - margin;
    const accent = colorScheme.primary;

    doc.fillColor(rgbString(accent)).rect(0, 0, sidebarWidth, doc.page.height).fill();
    let sideY = 42;
    if (profilePhoto && profilePhoto.buffer) {
        try {
            doc.save();
            doc.strokeColor('white').lineWidth(2).circle(sidebarWidth / 2, sideY + 52, 52).stroke();
            doc.circle(sidebarWidth / 2, sideY + 52, 52).clip();
            doc.image(profilePhoto.buffer, sidebarWidth / 2 - 52, sideY, { width: 104, height: 104 });
            doc.restore();
            sideY += 118;
        } catch (e) { sideY += 60; }
    } else { sideY += 60; }

    doc.fillColor('white').fontSize(16).font('Helvetica-Bold').text(data.personal.fullName, margin, sideY, { width: sidebarWidth - margin * 2, align: 'center' });
    sideY += 24;
    doc.fontSize(11).font('Helvetica').text(data.personal.jobTitle, margin, sideY, { width: sidebarWidth - margin * 2, align: 'center' });
    sideY += 38;
    doc.fontSize(11).font('Helvetica-Bold').text('Contact', margin, sideY);
    sideY += 18;
    doc.strokeColor('#cccccc').lineWidth(0.5).moveTo(margin, sideY).lineTo(sidebarWidth - margin, sideY).stroke();
    sideY += 14;
    doc.fontSize(9).font('Helvetica');
    if (data.personal.phone) { doc.text(data.personal.phone, margin, sideY); sideY += 12; }
    if (data.personal.email) { doc.text(data.personal.email, margin, sideY); sideY += 12; }
    if (data.personal.location) { doc.text(data.personal.location, margin, sideY); sideY += 22; }
    else sideY += 10;
    if ((data.languages || []).length > 0 && sideY < maxY - 40) {
        doc.fontSize(11).font('Helvetica-Bold').text('Languages', margin, sideY);
        sideY += 18;
        doc.fontSize(9).font('Helvetica');
        data.languages.slice(0, 3).forEach(l => {
            doc.text(`${(l.language || '').trim()} – ${(l.proficiency || '').trim()}`, margin, sideY);
            sideY += 12;
        });
    }

    function ribbon(y, text) {
        const tw = doc.widthOfString(text) + 24;
        doc.fillColor('#f8bbd0').rect(mainX, y, tw, 26).fill();
        doc.fillColor(rgbString(accent)).rect(mainX, y, 4, 26).fill();
        doc.fillColor('#5a0a2a').fontSize(12).font('Helvetica-Bold').text(text, mainX + 12, y + 6);
        return y + 26 + 12;
    }

    let mainY = 48;
    mainY = ribbon(mainY, 'Career Objective');
    doc.fillColor('black').fontSize(9).font('Helvetica');
    const { text: sumT, height: sumH } = truncateToHeight(doc, data.summary || '', mainW, 44, { fontSize: 9 });
    doc.text(sumT, mainX, mainY, { width: mainW, align: 'justify' });
    mainY += sumH + 16;

    if ((data.education || []).length > 0 && mainY < maxY - 50) {
        mainY = ribbon(mainY, 'Education');
        data.education.slice(0, 1).forEach(edu => {
            doc.fillColor('black').fontSize(10).font('Helvetica-Bold').text(edu.degree || '', mainX, mainY);
            mainY += 13;
            doc.fontSize(9).fillColor('#555').text(edu.institution || '', mainX, mainY);
            mainY += 18;
        });
        mainY += 6;
    }

    if (mainY < maxY - 45) {
        mainY = ribbon(mainY, 'Technical Skills');
        doc.fillColor('black').fontSize(9);
        (data.skills.technical || []).slice(0, 5).forEach(s => {
            doc.text(`• ${String(s).trim()}`, mainX + 8, mainY);
            mainY += 12;
        });
        mainY += 14;
    }

    if (mainY < maxY - 60) {
        mainY = ribbon(mainY, 'Work Experience');
        takeForOnePage(data.experience, 2).forEach(exp => {
            if (mainY > maxY - 30) return;
            doc.fillColor('black').fontSize(10).font('Helvetica-Bold').text(exp.title || '', mainX, mainY);
            mainY += 13;
            doc.fontSize(9).font('Helvetica').text(exp.company || '', mainX, mainY);
            mainY += 12;
            const desc = (exp.description || '').trim();
            if (desc) {
                const { text: dt, height: dh } = truncateToHeight(doc, desc, mainW, 34, { fontSize: 9 });
                doc.text(dt, mainX, mainY, { width: mainW, align: 'justify' });
                mainY += dh + 12;
            }
            mainY += 6;
        });
    }
};

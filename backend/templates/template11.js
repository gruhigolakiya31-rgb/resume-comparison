const { PAGE, takeForOnePage, truncateToHeight } = require('../pdfUtils');

/** Single page: dark sidebar, main (name, title, education, experience, skills). No addPage(). */
module.exports = async function generateTemplate11(doc, data, colorScheme, profilePhoto) {
    const margin = 42;
    const maxY = PAGE.height - margin;
    const sidebarWidth = doc.page.width * 0.28;
    const mainX = sidebarWidth + 45;
    const mainW = doc.page.width - mainX - margin;

    doc.rect(0, 0, sidebarWidth, doc.page.height).fill('#424242');
    doc.rect(sidebarWidth, 0, doc.page.width - sidebarWidth, doc.page.height).fill('white');

    let sideY = 45;
    if (profilePhoto && profilePhoto.buffer) {
        try {
            doc.save();
            doc.strokeColor('#757575').lineWidth(3).circle(sidebarWidth / 2, sideY + 50, 50).stroke();
            doc.circle(sidebarWidth / 2, sideY + 50, 50).clip();
            doc.image(profilePhoto.buffer, sidebarWidth / 2 - 50, sideY, { width: 100, height: 100 });
            doc.restore();
            sideY += 115;
        } catch (e) { sideY += 60; }
    } else { sideY += 60; }

    const contactY = doc.page.height - 95;
    doc.fillColor('white').fontSize(9).font('Helvetica');
    if (data.personal.phone) doc.text(data.personal.phone, 22, contactY, { width: sidebarWidth - 44, align: 'center' });
    if (data.personal.email) doc.text(data.personal.email, 22, contactY + 16, { width: sidebarWidth - 44, align: 'center' });

    let mainY = 48;
    doc.fillColor('#212121').fontSize(28).font('Helvetica-Bold').text(data.personal.fullName, mainX, mainY);
    mainY += 34;
    doc.fillColor('#757575').fontSize(15).font('Helvetica').text(data.personal.jobTitle, mainX, mainY);
    mainY += 50;

    function tabHeader(text, y) {
        const tw = doc.widthOfString(text) + 20;
        doc.rect(mainX - 8, y, tw, 26).fill('#424242');
        doc.fillColor('white').fontSize(12).font('Helvetica-Bold').text(text, mainX, y + 6);
        return y + 38;
    }

    mainY = tabHeader('Education', mainY);
    (data.education || []).slice(0, 1).forEach(edu => {
        doc.fillColor('#212121').fontSize(11).font('Helvetica-Bold').text(edu.degree || '', mainX, mainY);
        doc.fillColor('#757575').fontSize(10).text(`${(edu.institution || '').trim()}${edu.year ? ` | ${edu.year}` : ''}`, mainX, mainY + 14);
        mainY += 36;
    });
    mainY += 14;
    mainY = tabHeader('Work Experience', mainY);
    takeForOnePage(data.experience, 2).forEach(exp => {
        if (mainY > maxY - 32) return;
        doc.rect(mainX, mainY, 2, 28).fill('#e0e0e0');
        doc.fillColor('#212121').fontSize(11).font('Helvetica-Bold').text(exp.title || '', mainX + 12, mainY);
        mainY += 14;
        doc.fillColor('#666').fontSize(10).font('Helvetica').text(exp.company || '', mainX + 12, mainY);
        mainY += 12;
        const desc = (exp.description || '').trim();
        if (desc) {
            doc.fillColor('#444').fontSize(9).font('Helvetica');
            const { text: dt, height: dh } = truncateToHeight(doc, desc, mainW - 12, 32, { fontSize: 9 });
            doc.text(dt, mainX + 12, mainY, { width: mainW - 12, align: 'justify' });
            mainY += dh + 14;
        }
        mainY += 8;
    });
    mainY += 14;
    if (mainY < maxY - 35) {
        mainY = tabHeader('Skills', mainY);
        doc.fillColor('#212121').fontSize(10).font('Helvetica');
        doc.text((data.skills.technical || []).slice(0, 12).join(' • '), mainX, mainY, { width: mainW });
    }
};

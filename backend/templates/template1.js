const { PAGE, truncateToHeight, rgbString } = require('../pdfUtils');

function formatDate(dateString) {
    if (!dateString) return '';
    try {
        const d = String(dateString).trim();
        if (!d) return '';
        const date = new Date(d + '-01');
        return isNaN(date.getTime()) ? d : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    } catch (e) { return String(dateString || ''); }
}

function sectionHeader(doc, label, x, y, w, color) {
    doc.fillColor(color || 'black').fontSize(11).font('Helvetica-Bold').text(label, x, y);
    y += 16;
    doc.strokeColor('#ddd').lineWidth(0.5).moveTo(x, y - 3).lineTo(x + w, y - 3).stroke();
    return y + 5;
}

/** Multi-page resume: sidebar (contact+skills+languages) + main (name,title,summary,experience,education,certs,hobbies). */
module.exports = async function generateTemplate1(doc, data, colorScheme, profilePhoto) {
    const margin = 40;
    const sidebarWidth = Math.min(180, doc.page.width * 0.32);
    const mainX = sidebarWidth + margin;
    const mainW = doc.page.width - mainX - margin;
    const pageH = PAGE.height;
    const bottomMargin = 40;

    function newPage() {
        doc.addPage();
        doc.fillColor(rgbString(colorScheme.primary)).rect(0, 0, sidebarWidth, doc.page.height).fill();
        return { sideY: bottomMargin, mainY: bottomMargin };
    }

    // ---- SIDEBAR ----
    doc.fillColor(rgbString(colorScheme.primary)).rect(0, 0, sidebarWidth, doc.page.height).fill();
    let sidebarY = 40;

    // Profile photo
    if (profilePhoto && profilePhoto.buffer) {
        try {
            doc.save();
            doc.circle(sidebarWidth / 2, sidebarY + 40, 38).clip();
            doc.image(profilePhoto.buffer, sidebarWidth / 2 - 38, sidebarY, { width: 76, height: 76 });
            doc.restore();
            sidebarY += 95;
        } catch (e) { sidebarY += 50; }
    } else {
        sidebarY += 30;
    }

    const sbW = sidebarWidth - 40;

    // Contact
    doc.fillColor('white').fontSize(10).font('Helvetica-Bold').text('CONTACT', 20, sidebarY);
    sidebarY += 14;
    doc.strokeColor('rgba(255,255,255,0.3)').lineWidth(0.5).moveTo(20, sidebarY).lineTo(sidebarWidth - 20, sidebarY).stroke();
    sidebarY += 8;
    doc.fontSize(8.5).font('Helvetica').fillColor('white');
    if (data.personal.email) { doc.text(data.personal.email, 20, sidebarY, { width: sbW }); sidebarY += 12; }
    if (data.personal.phone) { doc.text(data.personal.phone, 20, sidebarY, { width: sbW }); sidebarY += 12; }
    if (data.personal.location) { doc.text(data.personal.location, 20, sidebarY, { width: sbW }); sidebarY += 12; }
    if (data.personal.website) { doc.text(data.personal.website, 20, sidebarY, { width: sbW }); sidebarY += 12; }
    sidebarY += 8;

    // Technical Skills
    const tech = (data.skills.technical || []).filter(Boolean);
    if (tech.length > 0) {
        doc.fontSize(10).font('Helvetica-Bold').fillColor('white').text('SKILLS', 20, sidebarY);
        sidebarY += 14;
        doc.strokeColor('rgba(255,255,255,0.3)').lineWidth(0.5).moveTo(20, sidebarY).lineTo(sidebarWidth - 20, sidebarY).stroke();
        sidebarY += 8;
        doc.fontSize(8.5).font('Helvetica');
        tech.forEach(s => {
            if (sidebarY > pageH - bottomMargin - 20) return;
            doc.text(`• ${s}`, 20, sidebarY, { width: sbW });
            sidebarY += 12;
        });
        sidebarY += 6;
    }

    // Soft Skills
    const soft = (data.skills.soft || []).filter(Boolean);
    if (soft.length > 0 && sidebarY < pageH - bottomMargin - 30) {
        doc.fontSize(10).font('Helvetica-Bold').fillColor('white').text('SOFT SKILLS', 20, sidebarY);
        sidebarY += 14;
        doc.strokeColor('rgba(255,255,255,0.3)').lineWidth(0.5).moveTo(20, sidebarY).lineTo(sidebarWidth - 20, sidebarY).stroke();
        sidebarY += 8;
        doc.fontSize(8.5).font('Helvetica');
        soft.forEach(s => {
            if (sidebarY > pageH - bottomMargin - 20) return;
            doc.text(`• ${s}`, 20, sidebarY, { width: sbW });
            sidebarY += 12;
        });
        sidebarY += 6;
    }

    // Languages
    const langs = data.languages || [];
    if (langs.length > 0 && sidebarY < pageH - bottomMargin - 30) {
        doc.fontSize(10).font('Helvetica-Bold').fillColor('white').text('LANGUAGES', 20, sidebarY);
        sidebarY += 14;
        doc.strokeColor('rgba(255,255,255,0.3)').lineWidth(0.5).moveTo(20, sidebarY).lineTo(sidebarWidth - 20, sidebarY).stroke();
        sidebarY += 8;
        doc.fontSize(8.5).font('Helvetica');
        langs.forEach(l => {
            if (sidebarY > pageH - bottomMargin - 15) return;
            doc.text(`${l.language || ''}${l.proficiency ? ' — ' + l.proficiency : ''}`, 20, sidebarY, { width: sbW });
            sidebarY += 12;
        });
        sidebarY += 6;
    }

    // Hobbies in sidebar
    const hobbies = data.hobbies || [];
    if (hobbies.length > 0 && sidebarY < pageH - bottomMargin - 30) {
        doc.fontSize(10).font('Helvetica-Bold').fillColor('white').text('INTERESTS', 20, sidebarY);
        sidebarY += 14;
        doc.strokeColor('rgba(255,255,255,0.3)').lineWidth(0.5).moveTo(20, sidebarY).lineTo(sidebarWidth - 20, sidebarY).stroke();
        sidebarY += 8;
        doc.fontSize(8.5).font('Helvetica').text(hobbies.join(' • '), 20, sidebarY, { width: sbW });
    }

    // ---- MAIN CONTENT ----
    let mainY = 40;

    // Name & Title
    doc.fillColor(rgbString(colorScheme.primary)).fontSize(20).font('Helvetica-Bold')
        .text((data.personal.fullName || 'Your Name').toUpperCase(), mainX, mainY);
    mainY += 26;
    doc.fillColor('#555').fontSize(11).font('Helvetica')
        .text((data.personal.jobTitle || 'Professional').toUpperCase(), mainX, mainY);
    mainY += 20;
    doc.strokeColor('#ddd').lineWidth(0.5).moveTo(mainX, mainY).lineTo(doc.page.width - margin, mainY).stroke();
    mainY += 14;

    // Summary
    if (data.summary) {
        mainY = sectionHeader(doc, 'PROFILE', mainX, mainY, mainW, 'black');
        doc.fontSize(9).font('Helvetica').fillColor('black');
        const sumH = doc.heightOfString(data.summary, { width: mainW });
        doc.text(data.summary, mainX, mainY, { width: mainW, align: 'justify' });
        mainY += sumH + 14;
    }

    // Experience
    const experiences = data.experience || [];
    if (experiences.length > 0) {
        mainY = sectionHeader(doc, 'EXPERIENCE', mainX, mainY, mainW, 'black');
        experiences.forEach(exp => {
            if (mainY > pageH - bottomMargin - 30) {
                const res = newPage(); mainY = res.mainY; doc.page; 
                // redraw sidebar color block done by newPage
                mainY = sectionHeader(doc, 'EXPERIENCE (continued)', mainX, mainY, mainW, 'black');
            }
            const title = (exp.title || '').trim();
            const company = (exp.company || '').trim();
            const dateStr = exp.isCurrent ? `${formatDate(exp.startDate)} – Present` : `${formatDate(exp.startDate)}${exp.endDate ? ' – ' + formatDate(exp.endDate) : ''}`;
            doc.fontSize(10).font('Helvetica-Bold').fillColor('black').text(title, mainX, mainY);
            mainY += 13;
            doc.fontSize(8.5).font('Helvetica').fillColor('#555').text(`${company}  |  ${dateStr}`, mainX, mainY);
            mainY += 11;
            if (exp.description) {
                doc.fillColor('black').fontSize(9).font('Helvetica');
                const dh = doc.heightOfString(exp.description, { width: mainW });
                doc.text(exp.description, mainX, mainY, { width: mainW, align: 'justify' });
                mainY += dh + 10;
            }
            mainY += 6;
        });
    }

    // Education
    const education = data.education || [];
    if (education.length > 0) {
        if (mainY > pageH - bottomMargin - 60) { const r = newPage(); mainY = r.mainY; }
        mainY = sectionHeader(doc, 'EDUCATION', mainX, mainY, mainW, 'black');
        education.forEach(edu => {
            if (mainY > pageH - bottomMargin - 20) return;
            doc.fontSize(10).font('Helvetica-Bold').fillColor('black').text(edu.degree || '', mainX, mainY);
            mainY += 13;
            doc.fontSize(9).font('Helvetica').fillColor('#555');
            const line2 = [edu.institution, edu.year].filter(Boolean).join('  |  ');
            if (line2) { doc.text(line2, mainX, mainY); mainY += 12; }
            mainY += 5;
        });
    }

    // Certifications
    const certs = data.certifications || [];
    if (certs.length > 0) {
        if (mainY > pageH - bottomMargin - 60) { const r = newPage(); mainY = r.mainY; }
        mainY = sectionHeader(doc, 'CERTIFICATIONS', mainX, mainY, mainW, 'black');
        certs.forEach(c => {
            if (mainY > pageH - bottomMargin - 20) return;
            doc.fontSize(10).font('Helvetica-Bold').fillColor('black').text(c.name || '', mainX, mainY);
            mainY += 12;
            const sub = [c.issuer, c.date ? formatDate(c.date) : ''].filter(Boolean).join('  |  ');
            if (sub) {
                doc.fontSize(9).font('Helvetica').fillColor('#555').text(sub, mainX, mainY);
                mainY += 12;
            }
            mainY += 4;
        });
    }
};

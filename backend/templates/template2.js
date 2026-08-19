const { PAGE, rgbString } = require('../pdfUtils');

function formatDate(dateString) {
    if (!dateString) return '';
    try {
        const d = String(dateString).trim();
        if (!d) return '';
        const date = new Date(d + '-01');
        return isNaN(date.getTime()) ? d : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' });
    } catch (e) { return String(dateString || ''); }
}

/** Multi-page resume: bold header bar, then two-column layout (left: contact/skills/langs/hobbies, right: experience).
 *  Education and Certifications span full width below.
 *  All content flows across multiple pages as needed. */
module.exports = async function generateTemplate2(doc, data, colorScheme, profilePhoto) {
    const margin = 45;
    const pageW = doc.page.width;
    const pageH = PAGE.height;
    const bottomMargin = 50;
    const contentW = pageW - margin * 2;
    const primaryColor = rgbString(colorScheme.primary);

    // Column layout
    const col1W = pageW * 0.33 - margin * 0.5;
    const col1X = margin;
    const col2X = col1X + col1W + 20;
    const col2W = pageW - col2X - margin;

    // Draw header bar on current page
    function drawHeader() {
        doc.fillColor(primaryColor).rect(0, 0, pageW, 100).fill();
        doc.fillColor('white').fontSize(24).font('Helvetica-Bold').text(data.personal.fullName || '', margin, 38);
        doc.fontSize(12).font('Helvetica').text(data.personal.jobTitle || '', margin, 68);
        if (profilePhoto && profilePhoto.buffer) {
            try {
                const photoSize = 60;
                const photoX = pageW - margin - photoSize;
                doc.rect(photoX - 2, 20 - 2, photoSize + 4, photoSize + 4).lineWidth(1).strokeColor('white').stroke();
                doc.image(profilePhoto.buffer, photoX, 20, { width: photoSize, height: photoSize });
            } catch (e) { }
        }
    }

    function sectionHdr(label, x, y, w) {
        doc.fillColor('black').fontSize(11).font('Helvetica-Bold').text(label, x, y);
        y += 16;
        doc.strokeColor('#ddd').lineWidth(0.5).moveTo(x, y - 3).lineTo(x + w, y - 3).stroke();
        return y + 5;
    }

    // Ensure there is room; add new page if not
    function ensureSpace(y, neededHeight) {
        if (y + neededHeight > pageH - bottomMargin) {
            doc.addPage();
            drawHeader();
            return 118; // top of content after header
        }
        return y;
    }

    // ---------- Page 1 header ----------
    drawHeader();
    let yPos = 118;

    // ---------- Summary (full width) ----------
    if (data.summary) {
        yPos = sectionHdr('Summary', margin, yPos, contentW);
        doc.fontSize(9).font('Helvetica').fillColor('black');
        const sumH = doc.heightOfString(data.summary, { width: contentW });
        yPos = ensureSpace(yPos, sumH);
        doc.text(data.summary, margin, yPos, { width: contentW, align: 'justify' });
        yPos += sumH + 18;
    }

    // ---------- Build left column content list ----------
    // We'll render left and right columns in sync, page-breaking together when needed.

    // Collect all left-column items as an array of render functions
    const leftItems = [];

    // Contact
    leftItems.push((x, y, w, checkOnly) => {
        let h = 18; // section header height
        if (data.personal.email) h += 12;
        if (data.personal.phone) h += 12;
        if (data.personal.location) h += 12;
        if (data.personal.website) h += 12;
        h += 10;
        if (checkOnly) return h;
        y = sectionHdr('Contact', x, y, w);
        doc.fontSize(9).font('Helvetica').fillColor('black');
        if (data.personal.email) { doc.text(data.personal.email, x, y, { width: w }); y += 12; }
        if (data.personal.phone) { doc.text(data.personal.phone, x, y, { width: w }); y += 12; }
        if (data.personal.location) { doc.text(data.personal.location, x, y, { width: w }); y += 12; }
        if (data.personal.website) { doc.text(data.personal.website, x, y, { width: w }); y += 12; }
        return y + 10;
    });

    // Technical Skills
    const tech = (data.skills && data.skills.technical || []).filter(Boolean);
    if (tech.length > 0) {
        leftItems.push((x, y, w, checkOnly) => {
            const h = 23 + tech.length * 12 + 10;
            if (checkOnly) return h;
            y = sectionHdr('Technical Skills', x, y, w);
            doc.fontSize(9).font('Helvetica').fillColor('black');
            tech.forEach(s => { doc.text(`• ${s}`, x, y, { width: w }); y += 12; });
            return y + 10;
        });
    }

    // Soft Skills
    const soft = (data.skills && data.skills.soft || []).filter(Boolean);
    if (soft.length > 0) {
        leftItems.push((x, y, w, checkOnly) => {
            const h = 23 + soft.length * 12 + 10;
            if (checkOnly) return h;
            y = sectionHdr('Soft Skills', x, y, w);
            doc.fontSize(9).font('Helvetica').fillColor('black');
            soft.forEach(s => { doc.text(`• ${s}`, x, y, { width: w }); y += 12; });
            return y + 10;
        });
    }

    // Languages
    const langs = data.languages || [];
    if (langs.length > 0) {
        leftItems.push((x, y, w, checkOnly) => {
            const h = 23 + langs.length * 12 + 10;
            if (checkOnly) return h;
            y = sectionHdr('Languages', x, y, w);
            doc.fontSize(9).font('Helvetica').fillColor('black');
            langs.forEach(l => {
                doc.text(`${l.language || ''}${l.proficiency ? '  —  ' + l.proficiency : ''}`, x, y, { width: w });
                y += 12;
            });
            return y + 10;
        });
    }

    // Hobbies
    const hobbies = data.hobbies || [];
    if (hobbies.length > 0) {
        leftItems.push((x, y, w, checkOnly) => {
            const hobbyText = hobbies.join(' • ');
            const h = 23 + doc.heightOfString(hobbyText, { width: w }) + 10;
            if (checkOnly) return h;
            y = sectionHdr('Interests', x, y, w);
            doc.fontSize(9).font('Helvetica').fillColor('black');
            doc.text(hobbyText, x, y, { width: w });
            return y + doc.heightOfString(hobbyText, { width: w }) + 10;
        });
    }

    // ---------- Build right column content list ----------
    const rightItems = [];
    const experiences = data.experience || [];

    rightItems.push((x, y, w, checkOnly) => {
        if (checkOnly) return 23; // just section header
        return sectionHdr('Experience', x, y, w);
    });

    experiences.forEach(exp => {
        rightItems.push((x, y, w, checkOnly) => {
            let h = 13; // title
            h += 11; // company/date
            if (exp.description) {
                h += doc.heightOfString(exp.description, { width: w, fontSize: 9 }) + 10;
            }
            h += 6;
            if (checkOnly) return h;

            doc.fontSize(10).font('Helvetica-Bold').fillColor('black').text(exp.title || '', x, y);
            y += 13;
            const dateStr = exp.isCurrent
                ? `${formatDate(exp.startDate)} – Present`
                : `${formatDate(exp.startDate)}${exp.endDate ? ' – ' + formatDate(exp.endDate) : ''}`;
            doc.fontSize(8.5).font('Helvetica').fillColor('#555').text(`${exp.company || ''}  |  ${dateStr}`, x, y, { width: w });
            y += 11;
            if (exp.description) {
                doc.fillColor('black').fontSize(9).font('Helvetica');
                const dh = doc.heightOfString(exp.description, { width: w });
                doc.text(exp.description, x, y, { width: w, align: 'justify' });
                y += dh + 10;
            }
            return y + 6;
        });
    });

    // ---------- Render two columns with page-break sync ----------
    let leftY = yPos;
    let rightY = yPos;
    let leftIdx = 0;
    let rightIdx = 0;

    while (leftIdx < leftItems.length || rightIdx < rightItems.length) {
        // Determine needed height for next item in each column
        const leftNeeded = leftIdx < leftItems.length ? leftItems[leftIdx](col1X, leftY, col1W, true) : 0;
        const rightNeeded = rightIdx < rightItems.length ? rightItems[rightIdx](col2X, rightY, col2W, true) : 0;

        const leftOverflow = leftIdx < leftItems.length && leftY + leftNeeded > pageH - bottomMargin;
        const rightOverflow = rightIdx < rightItems.length && rightY + rightNeeded > pageH - bottomMargin;

        if (leftOverflow || rightOverflow) {
            // Add new page, both columns reset
            doc.addPage();
            drawHeader();
            leftY = 118;
            rightY = 118;
        }

        // Render left item
        if (leftIdx < leftItems.length) {
            leftY = leftItems[leftIdx](col1X, leftY, col1W, false);
            leftIdx++;
        }

        // Render right item
        if (rightIdx < rightItems.length) {
            rightY = rightItems[rightIdx](col2X, rightY, col2W, false);
            rightIdx++;
        }
    }

    // ---------- Full-width sections below columns ----------
    yPos = Math.max(leftY, rightY) + 16;

    // Education
    const education = data.education || [];
    if (education.length > 0) {
        yPos = ensureSpace(yPos, 60);
        yPos = sectionHdr('Education', margin, yPos, contentW);
        education.forEach(edu => {
            const neededH = 13 + (edu.institution || edu.year ? 13 : 0) + 5;
            yPos = ensureSpace(yPos, neededH);
            doc.fontSize(10).font('Helvetica-Bold').fillColor('black').text(edu.degree || '', margin, yPos);
            yPos += 13;
            const line2 = [edu.institution, edu.year].filter(Boolean).join('  |  ');
            if (line2) {
                doc.fontSize(9).font('Helvetica').fillColor('#555').text(line2, margin, yPos);
                yPos += 13;
            }
            yPos += 5;
        });
        yPos += 6;
    }

    // Certifications
    const certs = data.certifications || [];
    if (certs.length > 0) {
        yPos = ensureSpace(yPos, 60);
        yPos = sectionHdr('Certifications', margin, yPos, contentW);
        certs.forEach(c => {
            const neededH = 13 + (c.issuer || c.date ? 13 : 0) + 5;
            yPos = ensureSpace(yPos, neededH);
            doc.fontSize(10).font('Helvetica-Bold').fillColor('black').text(c.name || '', margin, yPos);
            yPos += 13;
            const sub = [c.issuer, c.date ? formatDate(c.date) : ''].filter(Boolean).join('  |  ');
            if (sub) {
                doc.fontSize(9).font('Helvetica').fillColor('#555').text(sub, margin, yPos);
                yPos += 13;
            }
            yPos += 5;
        });
    }
};

/**
 * PDF utilities: normalize form data for templates and enforce single-page layout.
 * All templates must fit within one A4 page — no addPage().
 */

// A4: 595.28 x 841.89 pt. Usable with margins 50: width 495.28, height 741.89
const PAGE = {
    width: 595.28,
    height: 841.89,
    margin: 50,
    contentHeight: 841.89 - 100,
    contentWidth: 595.28 - 100
};

/**
 * Normalize form data so templates never receive undefined.
 * Prevents "all or nothing" / blank PDF when fields are missing.
 */
function normalizeFormData(data) {
    if (!data) data = {};
    const p = data.personal || {};
    return {
        personal: {
            fullName: String(p.fullName || '').trim() || 'Your Name',
            jobTitle: String(p.jobTitle || '').trim() || 'Professional',
            email: String(p.email || '').trim() || '',
            phone: String(p.phone || '').trim() || '',
            location: String(p.location || '').trim() || '',
            website: String(p.website || '').trim() || ''
        },
        summary: String(data.summary || '').trim() || 'Professional summary.',
        skills: {
            technical: Array.isArray(data.skills?.technical) ? data.skills.technical.filter(Boolean).map(String) : [],
            soft: Array.isArray(data.skills?.soft) ? data.skills.soft.filter(Boolean).map(String) : []
        },
        experience: Array.isArray(data.experience) ? data.experience : [],
        education: Array.isArray(data.education) ? data.education : [],
        projects: Array.isArray(data.projects) ? data.projects : [],
        certifications: Array.isArray(data.certifications) ? data.certifications : [],
        languages: Array.isArray(data.languages) ? data.languages : [],
        hobbies: Array.isArray(data.hobbies) ? data.hobbies : []
    };
}

/**
 * Truncate text to roughly maxLines lines (by character count heuristic).
 * Returns truncated string with "…" if cut.
 */
function truncateLines(text, maxLines = 4, charsPerLine = 50) {
    const max = maxLines * charsPerLine;
    const t = String(text || '').trim();
    if (t.length <= max) return t;
    return t.slice(0, max).trim() + '…';
}

/**
 * Truncate text to fit within a maximum height. Returns { text, height }.
 */
function truncateToHeight(doc, text, width, maxHeight, options = {}) {
    const fontSize = options.fontSize || 10;
    const lineHeight = options.lineHeight || fontSize * 1.25;
    doc.fontSize(fontSize);
    const t = String(text || '').trim();
    const fullHeight = doc.heightOfString(t, { width });
    if (fullHeight <= maxHeight) return { text: t, height: fullHeight };
    const maxLines = Math.max(1, Math.floor(maxHeight / lineHeight));
    const charsPerLine = Math.floor((width / fontSize) * 0.6);
    const truncated = truncateLines(t, maxLines, charsPerLine);
    const height = doc.heightOfString(truncated, { width });
    return { text: truncated, height };
}

/**
 * Limit number of items (e.g. experience entries) to fit one page.
 */
function takeForOnePage(arr, maxItems = 2) {
    return Array.isArray(arr) ? arr.slice(0, maxItems) : [];
}

/** Convert [r,g,b] array to hex color string that PDFKit supports. */
function rgbString(color) {
    if (Array.isArray(color) && color.length >= 3) {
        const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
        return `#${toHex(color[0])}${toHex(color[1])}${toHex(color[2])}`;
    }
    return color;
}

module.exports = {
    PAGE,
    normalizeFormData,
    truncateToHeight,
    takeForOnePage,
    rgbString
};

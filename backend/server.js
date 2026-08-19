const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const PDFDocument = require('pdfkit');
let PDFParse;
try { PDFParse = require('pdf-parse').PDFParse; } catch (e) { PDFParse = null; }
const app = express();
const PORT = process.env.PORT || 5000;

// File upload config
const upload = multer({ dest: path.join(__dirname, '../uploads/') });

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.static(path.join(__dirname, '..')));
app.use(express.static(path.join(__dirname, '../public')));

// ===== Page Routes =====
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../index.html'));
});

app.get('/create', (req, res) => {
    res.sendFile(path.join(__dirname, '../create.html'));
});

app.get('/templates', (req, res) => {
    res.sendFile(path.join(__dirname, '../templates.html'));
});

app.get('/signup', (req, res) => {
    res.sendFile(path.join(__dirname, '../signup.html'));
});

app.get('/signin', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/signin.html'));
});

app.get('/compare', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/compare.html'));
});

// ===== Color Schemes for Templates =====
const COLOR_SCHEMES = {
    1: { primary: [0, 51, 102], secondary: [255, 255, 255], accent: [0, 102, 204] },       // Blue
    2: { primary: [230, 81, 0], secondary: [255, 255, 255], accent: [255, 138, 0] },        // Orange
    3: { primary: [93, 64, 55], secondary: [253, 251, 247], accent: [141, 110, 99] },       // Brown
    4: { primary: [46, 125, 50], secondary: [255, 255, 255], accent: [67, 160, 71] },       // Green
    5: { primary: [141, 110, 99], secondary: [255, 255, 255], accent: [161, 136, 127] },    // Brown Abstract
    6: { primary: [51, 105, 30], secondary: [241, 248, 233], accent: [85, 139, 47] },       // Dark Green
    7: { primary: [94, 53, 177], secondary: [255, 255, 255], accent: [124, 77, 255] },      // Purple
    8: { primary: [216, 27, 96], secondary: [255, 255, 255], accent: [240, 98, 146] },      // Pink
    9: { primary: [216, 27, 96], secondary: [248, 187, 208], accent: [136, 14, 79] },       // Pink Ribbon
    10: { primary: [93, 64, 55], secondary: [215, 204, 200], accent: [62, 39, 35] },        // Block Brown
    11: { primary: [66, 66, 66], secondary: [224, 224, 224], accent: [97, 97, 97] },        // Dark Tab
    12: { primary: [0, 0, 0], secondary: [255, 255, 255], accent: [80, 80, 80] }           // Clean Minimal B&W
};

// ===== API Routes =====

// PDF Generation using PDFKit + backend templates
app.post('/api/generate-pdf', upload.single('profilePhoto'), async (req, res) => {
    try {
        const { normalizeFormData } = require('./pdfUtils');

        console.log('\n========== PDF GENERATION DEBUG ==========');
        console.log('req.body keys:', Object.keys(req.body));
        console.log('req.body.formData type:', typeof req.body.formData);
        console.log('req.body.formData (first 200 chars):', String(req.body.formData).substring(0, 200));

        const rawData = JSON.parse(req.body.formData || '{}');

        console.log('rawData.personal:', JSON.stringify(rawData.personal));
        console.log('rawData.summary:', rawData.summary ? rawData.summary.substring(0, 50) : '(empty)');
        console.log('rawData.skills:', JSON.stringify(rawData.skills));
        console.log('rawData.experience length:', rawData.experience ? rawData.experience.length : 0);
        console.log('rawData.education length:', rawData.education ? rawData.education.length : 0);
        console.log('rawData.template:', rawData.template);

        const data = normalizeFormData(rawData);

        console.log('NORMALIZED data.personal.fullName:', data.personal.fullName);
        console.log('NORMALIZED data.summary:', data.summary ? data.summary.substring(0, 50) : '(empty)');
        console.log('NORMALIZED data.skills.technical:', data.skills.technical);
        console.log('NORMALIZED data.experience:', JSON.stringify(data.experience));
        console.log('NORMALIZED data.education:', JSON.stringify(data.education));

        const templateId = parseInt(rawData.template) || 1;
        const colorScheme = COLOR_SCHEMES[templateId] || COLOR_SCHEMES[1];

        console.log('Template ID:', templateId);
        console.log('Color scheme:', JSON.stringify(colorScheme));

        // Load template
        let templateFn;
        try {
            templateFn = require(`./templates/template${templateId}`);
        } catch (e) {
            console.warn(`Template ${templateId} not found, falling back to template 1`);
            templateFn = require('./templates/template1');
        }

        console.log('Template function type:', typeof templateFn);

        // Handle profile photo
        let profilePhoto = null;
        if (req.file) {
            try {
                const photoBuffer = fs.readFileSync(req.file.path);
                profilePhoto = { buffer: photoBuffer };
                console.log('Profile photo loaded:', photoBuffer.length, 'bytes');
            } catch (e) {
                console.warn('Failed to read profile photo:', e.message);
            }
        } else {
            console.log('No profile photo uploaded');
        }

        // Create PDF document
        const doc = new PDFDocument({
            size: 'A4',
            margin: 0,
            bufferPages: false
        });

        const filename = `resume_template${templateId}_${Date.now()}.pdf`;
        const outputPath = path.join(uploadsDir, filename);
        const writeStream = fs.createWriteStream(outputPath);

        doc.pipe(writeStream);

        // Generate PDF using the template function
        console.log('Calling template function...');
        await templateFn(doc, data, colorScheme, profilePhoto);
        console.log('Template function completed successfully');

        doc.end();

        // Wait for the write stream to finish
        await new Promise((resolve, reject) => {
            writeStream.on('finish', resolve);
            writeStream.on('error', reject);
        });

        // Clean up uploaded photo temp file
        if (req.file) {
            try { fs.unlinkSync(req.file.path); } catch (e) { }
        }

        console.log(`PDF generated: ${filename}`);

        res.json({
            success: true,
            downloadUrl: `/uploads/${filename}`,
            filename: filename
        });

    } catch (error) {
        console.error('PDF Generation Error:', error);
        // Clean up uploaded photo temp file on error
        if (req.file) {
            try { fs.unlinkSync(req.file.path); } catch (e) { }
        }
        res.json({ success: false, error: error.message });
    }
});

// Portfolio HTML Generation
app.post('/api/generate-html', upload.single('profilePhoto'), async (req, res) => {
    try {
        const rawData = JSON.parse(req.body.formData || '{}');
        const { normalizeFormData } = require('./pdfUtils');
        const data = normalizeFormData(rawData);

        // Read the portfolio template ID (1=Classic, 2=Modern, 3=Creative)
        const portfolioTemplateId = parseInt(rawData.template) || 1;
        console.log('Portfolio Template ID:', portfolioTemplateId);

        // Read profile photo if uploaded
        let photoBase64 = '';
        if (req.file) {
            try {
                const photoBuffer = fs.readFileSync(req.file.path);
                const ext = req.file.originalname ? req.file.originalname.split('.').pop() : 'png';
                photoBase64 = `data:image/${ext};base64,${photoBuffer.toString('base64')}`;
                fs.unlinkSync(req.file.path);
            } catch (e) {
                console.warn('Photo read failed:', e.message);
            }
        }

        const html = generatePortfolioHTML(data, photoBase64, portfolioTemplateId);
        const filename = `portfolio_${Date.now()}.html`;
        const outputPath = path.join(uploadsDir, filename);
        fs.writeFileSync(outputPath, html, 'utf8');

        res.json({
            success: true,
            downloadUrl: `/uploads/${filename}`,
            filename: filename
        });
    } catch (error) {
        console.error('Portfolio Generation Error:', error);
        if (req.file) { try { fs.unlinkSync(req.file.path); } catch (e) { } }
        res.json({ success: false, error: error.message });
    }
});

// AI endpoints (placeholder — connect to your AI service)
app.post('/api/ai/generate-summary', (req, res) => {
    const { jobTitle } = req.body;
    const summary = `Dedicated ${jobTitle || 'professional'} with a strong background in delivering high-quality solutions. Passionate about leveraging technical expertise and creative problem-solving to drive results. Seeking to contribute to a dynamic team where I can grow professionally and make a meaningful impact.`;
    res.json({ success: true, summary });
});

app.post('/api/ai/generate-description', (req, res) => {
    const { title, context } = req.body;
    const description = `As a ${title || 'professional'}${context ? ' at ' + context : ''}, responsible for developing and maintaining high-quality solutions, collaborating with cross-functional teams, and delivering projects on schedule. Improved workflow efficiency by 25% and maintained 98% system uptime.`;
    res.json({ success: true, description });
});

app.post('/api/ai/spell-check', (req, res) => {
    res.json({
        success: true,
        corrections: { errors: [], original: req.body.text || '' }
    });
});

// AI Job Description Generator (calls Python script)
app.post('/api/ai/generate-job-description', (req, res) => {
    const { jobTitle, company, industry } = req.body || {};
    const title = (jobTitle || 'Software Developer').trim();
    const comp = (company || '').trim();
    const ind = (industry || '').trim();

    const scriptPath = path.join(__dirname, '../python-ai/generate_job_description.py');

    // Check if Python script exists
    if (!fs.existsSync(scriptPath)) {
        return res.json({ success: false, error: 'AI script not found.' });
    }

    const { execFile } = require('child_process');
    const args = [scriptPath, title];
    if (comp) args.push(comp);
    if (ind) args.push(ind);

    // Try python3 first, then python
    const tryPython = (cmd) => {
        execFile(cmd, args, { timeout: 15000, maxBuffer: 1024 * 1024 }, (err, stdout, stderr) => {
            if (err) {
                if (cmd === 'python3') {
                    return tryPython('python');
                }
                console.error('Python AI error:', err.message);
                return res.json({ success: false, error: 'Could not run AI script. Make sure Python is installed.' });
            }
            const text = (stdout || '').trim();
            if (text) {
                res.json({ success: true, description: text });
            } else {
                res.json({ success: false, error: 'AI returned empty result.' });
            }
        });
    };
    tryPython('python3');
});

// ===== Portfolio HTML Generator =====
function generatePortfolioHTML(data, photoBase64, templateId) {
    const personal = data.personal || {};
    const projects = data.projects || [];
    const skills = data.skills || { technical: [], soft: [] };
    const allSkills = [...(skills.technical || []), ...(skills.soft || [])];
    const experience = data.experience || [];
    const education = data.education || [];
    const certifications = data.certifications || [];
    templateId = parseInt(templateId) || 1;

    // ============================================================
    // TEMPLATE 1 — Classic Portfolio (Dark Navy + Gold)
    // ============================================================
    if (templateId === 1) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${personal.fullName || 'My Portfolio'} - Portfolio</title>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Inter', sans-serif; background: #f5f7fa; color: #333; }
        .hero { background: linear-gradient(135deg, #0a2540, #1a3a5c); color: white; padding: 100px 20px; text-align: center; position: relative; overflow: hidden; }
        .hero::before { content: ''; position: absolute; top: -50%; right: -30%; width: 80%; height: 180%; background: radial-gradient(circle, rgba(212,175,55,0.15) 0%, transparent 70%); }
        .hero-inner { position: relative; z-index: 1; }
        .hero img { width: 140px; height: 140px; border-radius: 50%; object-fit: cover; border: 4px solid rgba(212,175,55,0.6); margin-bottom: 20px; box-shadow: 0 8px 30px rgba(0,0,0,0.3); }
        .hero h1 { font-family: 'Outfit', sans-serif; font-size: 3rem; margin-bottom: 10px; }
        .hero .title { font-size: 1.3rem; opacity: 0.85; margin-bottom: 15px; color: #d4af37; }
        .hero .contact { font-size: 0.95rem; opacity: 0.7; }
        .hero .contact span { margin: 0 10px; }
        .section { padding: 70px 20px; max-width: 1000px; margin: 0 auto; }
        .section h2 { font-family: 'Outfit', sans-serif; font-size: 2rem; color: #0a2540; margin-bottom: 35px; text-align: center; position: relative; padding-bottom: 15px; }
        .section h2::after { content: ''; position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 60px; height: 3px; background: #d4af37; }
        .about-section { background: white; }
        .about-section p { max-width: 700px; margin: 0 auto; line-height: 1.8; text-align: center; color: #555; font-size: 1.05rem; }
        .skills-grid { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; }
        .skill-tag { background: #0a2540; color: white; padding: 10px 22px; border-radius: 25px; font-size: 0.9rem; font-weight: 500; }
        .projects-section { background: white; padding: 70px 5%; }
        .projects-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 25px; max-width: 1000px; margin: 0 auto; }
        .project-card { background: #f5f7fa; border-radius: 16px; padding: 30px; transition: all 0.3s; border: 1px solid #e5e7eb; }
        .project-card:hover { transform: translateY(-5px); box-shadow: 0 12px 30px rgba(0,0,0,0.1); }
        .project-card h3 { color: #0a2540; margin-bottom: 10px; font-family: 'Outfit', sans-serif; font-size: 1.2rem; }
        .project-card p { color: #666; line-height: 1.7; margin-bottom: 12px; font-size: 0.95rem; }
        .project-card .tech { color: #d4af37; font-weight: 600; font-size: 0.85rem; }
        .project-card a { color: #0a2540; font-weight: 600; text-decoration: none; display: inline-flex; align-items: center; gap: 5px; margin-top: 10px; }
        .exp-section { padding: 70px 5%; max-width: 1000px; margin: 0 auto; }
        .exp-item { background: white; border-radius: 12px; padding: 25px; margin-bottom: 20px; border-left: 4px solid #d4af37; }
        .exp-item h3 { color: #0a2540; font-size: 1.1rem; margin-bottom: 5px; }
        .exp-item .company { color: #d4af37; font-weight: 600; margin-bottom: 8px; }
        .exp-item p { color: #555; line-height: 1.6; font-size: 0.95rem; }
        footer { background: #0a2540; color: white; text-align: center; padding: 40px; font-size: 0.9rem; opacity: 0.8; }
        @media (max-width: 768px) { .hero h1 { font-size: 2rem; } .projects-grid { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
    <div class="hero">
        <div class="hero-inner">
            ${photoBase64 ? `<img src="${photoBase64}" alt="Profile">` : ''}
            <h1>${personal.fullName || 'Your Name'}</h1>
            <p class="title">${personal.jobTitle || 'Professional Title'}</p>
            <div class="contact">
                ${personal.email ? `<span><i class="fas fa-envelope"></i> ${personal.email}</span>` : ''}
                ${personal.phone ? `<span><i class="fas fa-phone"></i> ${personal.phone}</span>` : ''}
                ${personal.location ? `<span><i class="fas fa-map-marker-alt"></i> ${personal.location}</span>` : ''}
            </div>
        </div>
    </div>

    <div class="about-section">
        <div class="section">
            <h2>About Me</h2>
            <p>${data.summary || 'A passionate professional dedicated to delivering excellence.'}</p>
        </div>
    </div>

    ${allSkills.length > 0 ? `
    <div class="section">
        <h2>Skills &amp; Expertise</h2>
        <div class="skills-grid">
            ${allSkills.map(s => `<span class="skill-tag">${s}</span>`).join('')}
        </div>
    </div>` : ''}

    ${experience.length > 0 ? `
    <div style="background: white;">
        <div class="exp-section">
            <h2 style="font-family: 'Outfit', sans-serif; font-size: 2rem; color: #0a2540; margin-bottom: 35px; text-align: center; position: relative; padding-bottom: 15px;">
                Experience
                <span style="display:block; position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 60px; height: 3px; background: #d4af37;"></span>
            </h2>
            ${experience.map(e => `
            <div class="exp-item">
                <h3 style="color: #0a2540; font-size: 1.3rem; font-weight: 800; display: inline-block; padding: 4px 10px; background: #f0f4f8; border-radius: 4px; border-left: 4px solid #d4af37; margin-bottom: 10px;">${e.title || ''}</h3>
                <div class="company">${e.company || ''} ${e.startDate ? '| ' + e.startDate : ''} ${e.endDate || (e.isCurrent ? '— Present' : '')}</div>
                <p>${e.description || ''}</p>
            </div>`).join('')}
        </div>
    </div>` : ''}

    ${projects.length > 0 ? `
    <div class="projects-section">
        <div class="section" style="padding-top: 0; padding-bottom: 0;">
            <h2>Projects</h2>
            <div class="projects-grid">
                ${projects.map(p => `
                <div class="project-card">
                    <h3 style="color: #0a2540; font-size: 1.4rem; font-weight: 800; border-bottom: 2px solid #d4af37; padding-bottom: 8px; margin-bottom: 12px; display: inline-block;">${p.title || 'Project'}</h3>
                    <p>${p.description || ''}</p>
                    ${p.technologies ? `<p class="tech"><i class="fas fa-code"></i> ${p.technologies}</p>` : ''}
                    ${p.images && p.images.length > 0 ? `<div style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;">${p.images.map(img => `<img src="${img}" style="width: 100px; height: 100px; border-radius: 8px; object-fit: cover;">`).join('')}</div>` : ''}
                    ${p.link ? `<a href="${p.link}" target="_blank">View Project <i class="fas fa-arrow-right"></i></a>` : ''}
                </div>`).join('')}
            </div>
        </div>
    </div>` : ''}

    ${certifications.length > 0 ? `
    <div class="projects-section" style="background:#f9fafb;">
        <div class="section" style="padding-top: 0; padding-bottom: 0;">
            <h2>Certifications</h2>
            <div class="projects-grid">
                ${certifications.map(c => `
                <div class="project-card">
                    <h3 style="color: #0a2540; font-size: 1.4rem; font-weight: 800; border-bottom: 2px solid #d4af37; padding-bottom: 8px; margin-bottom: 12px; display: inline-block;">${c.name}</h3>
                    <p style="color:#d4af37;"><i class="fas fa-award"></i> ${c.issuer}</p>
                    <p>${c.date ? 'Issued: ' + c.date : ''}</p>
                    ${c.images && c.images.length > 0 ? `<div style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;">${c.images.map(img => `<img src="${img}" style="width: 100px; height: 100px; border-radius: 8px; object-fit: cover;">`).join('')}</div>` : ''}
                </div>`).join('')}
            </div>
        </div>
    </div>` : ''}

    <footer>
        <p>&copy; ${new Date().getFullYear()} ${personal.fullName || 'Portfolio'}. Built with CareerPilot AI.</p>
    </footer>
</body>
</html>`;
    }

    // ============================================================
    // TEMPLATE 2 — Modern Portfolio (Dark + Gold Accent)
    // ============================================================
    if (templateId === 2) {
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${personal.fullName || 'My Portfolio'} - Portfolio</title>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Inter', sans-serif; background: #111827; color: #e5e7eb; }

        /* NAV */
        nav { position: fixed; top: 0; left: 0; right: 0; background: rgba(17,24,39,0.95); backdrop-filter: blur(10px); z-index: 100; display: flex; justify-content: space-between; align-items: center; padding: 18px 60px; border-bottom: 1px solid rgba(212,175,55,0.2); }
        .nav-name { font-family: 'Outfit', sans-serif; font-size: 1.4rem; font-weight: 700; color: #d4af37; }
        .nav-links a { color: #9ca3af; text-decoration: none; margin-left: 30px; font-size: 0.9rem; transition: color 0.3s; }
        .nav-links a:hover { color: #d4af37; }

        /* HERO */
        .hero { min-height: 100vh; display: flex; align-items: center; padding: 120px 60px 80px; background: radial-gradient(ellipse at top left, rgba(212,175,55,0.08) 0%, transparent 60%); }
        .hero-content { max-width: 600px; }
        .hero-badge { display: inline-block; background: rgba(212,175,55,0.15); color: #d4af37; padding: 8px 20px; border-radius: 20px; font-size: 0.85rem; font-weight: 600; letter-spacing: 1px; margin-bottom: 25px; border: 1px solid rgba(212,175,55,0.3); }
        .hero h1 { font-family: 'Outfit', sans-serif; font-size: 4rem; font-weight: 800; line-height: 1.1; margin-bottom: 20px; color: white; }
        .hero h1 span { color: #d4af37; }
        .hero p { font-size: 1.1rem; color: #9ca3af; line-height: 1.7; margin-bottom: 35px; }
        .hero-contact { display: flex; gap: 20px; flex-wrap: wrap; }
        .contact-chip { display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); padding: 10px 18px; border-radius: 8px; font-size: 0.9rem; color: #d1d5db; }
        .contact-chip i { color: #d4af37; }
        .hero-photo { width: 320px; height: 320px; border-radius: 24px; object-fit: cover; border: 2px solid rgba(212,175,55,0.4); box-shadow: 0 25px 60px rgba(0,0,0,0.5); flex-shrink: 0; margin-left: auto; }
        .hero-inner { display: flex; align-items: center; width: 100%; max-width: 1200px; margin: 0 auto; gap: 60px; }

        /* SECTIONS */
        .section { padding: 100px 60px; max-width: 1200px; margin: 0 auto; }
        .section-title { font-family: 'Outfit', sans-serif; font-size: 0.8rem; font-weight: 700; color: #d4af37; letter-spacing: 3px; text-transform: uppercase; margin-bottom: 15px; }
        .section-heading { font-family: 'Outfit', sans-serif; font-size: 2.5rem; font-weight: 800; color: white; margin-bottom: 50px; }

        /* ABOUT */
        .about-wrapper { display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center; }
        .about-text { color: #9ca3af; line-height: 1.8; font-size: 1.05rem; }

        /* SKILLS */
        .skills-bg { background: rgba(255,255,255,0.02); border-top: 1px solid rgba(255,255,255,0.06); border-bottom: 1px solid rgba(255,255,255,0.06); }
        .skills-grid { display: flex; flex-wrap: wrap; gap: 12px; }
        .skill-chip { background: rgba(212,175,55,0.1); color: #d4af37; border: 1px solid rgba(212,175,55,0.3); padding: 10px 22px; border-radius: 6px; font-size: 0.9rem; font-weight: 500; }

        /* PROJECTS */
        .projects-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 30px; }
        .project-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 35px; transition: all 0.3s; }
        .project-card:hover { border-color: rgba(212,175,55,0.4); transform: translateY(-4px); box-shadow: 0 20px 40px rgba(0,0,0,0.3); }
        .project-num { font-family: 'Outfit', sans-serif; font-size: 2.5rem; font-weight: 800; color: rgba(212,175,55,0.2); margin-bottom: 15px; }
        .project-card h3 { font-family: 'Outfit', sans-serif; color: white; font-size: 1.25rem; margin-bottom: 12px; }
        .project-card p { color: #9ca3af; line-height: 1.7; font-size: 0.95rem; margin-bottom: 15px; }
        .project-tech { color: #d4af37; font-size: 0.8rem; font-weight: 600; }
        .project-link { display: inline-flex; align-items: center; gap: 6px; color: #d4af37; text-decoration: none; font-size: 0.85rem; font-weight: 600; margin-top: 15px; border: 1px solid rgba(212,175,55,0.3); padding: 8px 16px; border-radius: 6px; }

        /* EXPERIENCE */
        .exp-bg { background: rgba(255,255,255,0.01); }
        .exp-item { border-left: 2px solid rgba(212,175,55,0.3); padding-left: 30px; margin-bottom: 40px; position: relative; }
        .exp-item::before { content: ''; position: absolute; left: -6px; top: 6px; width: 10px; height: 10px; border-radius: 50%; background: #d4af37; }
        .exp-item h3 { color: white; font-family: 'Outfit', sans-serif; font-size: 1.1rem; margin-bottom: 5px; }
        .exp-item .company { color: #d4af37; font-size: 0.9rem; margin-bottom: 10px; }
        .exp-item p { color: #9ca3af; line-height: 1.6; font-size: 0.95rem; }

        footer { text-align: center; padding: 50px; color: #4b5563; font-size: 0.9rem; border-top: 1px solid rgba(255,255,255,0.06); }
        footer span { color: #d4af37; }
        @media (max-width: 768px) { .hero { padding: 100px 20px 60px; } .hero-inner { flex-direction: column; } .hero-photo { width: 200px; height: 200px; } .hero h1 { font-size: 2.5rem; } .section { padding: 60px 20px; } nav { padding: 18px 20px; } .about-wrapper { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
    <nav>
        <div class="nav-name">${personal.fullName || 'Portfolio'}</div>
        <div class="nav-links">
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a href="#experience">Experience</a>
        </div>
    </nav>

    <div class="hero">
        <div class="hero-inner">
            <div class="hero-content">
                <div class="hero-badge">✦ Available for opportunities</div>
                <h1>Hi, I'm <span>${personal.fullName || 'Your Name'}</span></h1>
                <p>${personal.jobTitle || 'Professional'} — ${data.summary ? data.summary.substring(0, 150) + (data.summary.length > 150 ? '...' : '') : 'Passionate about creating impactful solutions.'}</p>
                <div class="hero-contact">
                    ${personal.email ? `<div class="contact-chip"><i class="fas fa-envelope"></i> ${personal.email}</div>` : ''}
                    ${personal.phone ? `<div class="contact-chip"><i class="fas fa-phone"></i> ${personal.phone}</div>` : ''}
                    ${personal.location ? `<div class="contact-chip"><i class="fas fa-map-marker-alt"></i> ${personal.location}</div>` : ''}
                </div>
            </div>
            ${photoBase64 ? `<img class="hero-photo" src="${photoBase64}" alt="${personal.fullName || 'Profile'}">` : ''}
        </div>
    </div>

    <div class="about-wrapper section" id="about" style="max-width:1200px; margin: 0 auto;">
        <div>
            <div class="section-title">About Me</div>
            <div class="section-heading">Who I Am</div>
        </div>
        <div class="about-text">${data.summary || 'A passionate professional dedicated to delivering excellence in every project.'}</div>
    </div>

    ${allSkills.length > 0 ? `
    <div class="skills-bg" id="skills">
        <div class="section">
            <div class="section-title">Expertise</div>
            <div class="section-heading">Skills</div>
            <div class="skills-grid">
                ${allSkills.map(s => `<span class="skill-chip">${s}</span>`).join('')}
            </div>
        </div>
    </div>` : ''}

    ${projects.length > 0 ? `
    <div id="projects">
        <div class="section">
            <div class="section-title">Work</div>
            <div class="section-heading">Projects</div>
            <div class="projects-grid">
                ${projects.map((p, i) => `
                <div class="project-card">
                    <div class="project-num">0${i + 1}</div>
                    <h3 style="color: #d4af37; font-size: 1.4rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid rgba(212,175,55,0.3); padding-bottom: 10px; margin-bottom: 15px;">${p.title || 'Project'}</h3>
                    <p>${p.description || ''}</p>
                    ${p.technologies ? `<div class="project-tech"><i class="fas fa-code"></i> ${p.technologies}</div>` : ''}
                    ${p.images && p.images.length > 0 ? `<div style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;">${p.images.map(img => `<img src="${img}" style="width: 100px; height: 100px; border-radius: 8px; object-fit: cover; border: 1px solid rgba(212,175,55,0.3);">`).join('')}</div>` : ''}
                    ${p.link ? `<a class="project-link" href="${p.link}" target="_blank">View Project <i class="fas fa-external-link-alt"></i></a>` : ''}
                </div>`).join('')}
            </div>
        </div>
    </div>` : ''}

    ${experience.length > 0 ? `
    <div class="exp-bg" id="experience">
        <div class="section">
            <div class="section-title">Career</div>
            <div class="section-heading">Experience</div>
            ${experience.map(e => `
            <div class="exp-item">
                <h3 style="color: #d4af37; font-size: 1.25rem; font-weight: 700; background: rgba(212,175,55,0.1); display: inline-block; padding: 4px 12px; border-radius: 4px; border: 1px solid rgba(212,175,55,0.2); margin-bottom: 10px;">${e.title || ''}</h3>
                <div class="company">${e.company || ''} ${e.startDate ? '| ' + e.startDate : ''} ${e.endDate || (e.isCurrent ? '— Present' : '')}</div>
                <p>${e.description || ''}</p>
            </div>`).join('')}
        </div>
    </div>` : ''}

    ${certifications.length > 0 ? `
    <div id="certifications">
        <div class="section">
            <div class="section-title">Credentials</div>
            <div class="section-heading">Certifications</div>
            <div class="projects-grid">
                ${certifications.map(c => `
                <div class="project-card">
                    <h3 style="color: #d4af37; font-size: 1.4rem; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid rgba(212,175,55,0.3); padding-bottom: 10px; margin-bottom: 15px;">${c.name}</h3>
                    <p style="color:#d4af37;"><i class="fas fa-award"></i> ${c.issuer}</p>
                    <p>${c.date ? 'Issued: ' + c.date : ''}</p>
                    ${c.images && c.images.length > 0 ? `<div style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;">${c.images.map(img => `<img src="${img}" style="width: 100px; height: 100px; border-radius: 8px; object-fit: cover; border: 1px solid rgba(212,175,55,0.3);">`).join('')}</div>` : ''}
                </div>`).join('')}
            </div>
        </div>
    </div>` : ''}

    <footer>
        <p>&copy; ${new Date().getFullYear()} <span>${personal.fullName || 'Portfolio'}</span>. Built with CareerPilot AI.</p>
    </footer>
</body>
</html>`;
    }

    // ============================================================
    // TEMPLATE 3 — Creative Portfolio (Purple Gradient)
    // ============================================================
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${personal.fullName || 'My Portfolio'} - Creative Portfolio</title>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        :root { --purple: #5e35b1; --violet: #7c4dff; --light-purple: #ede7f6; }
        body { font-family: 'Space Grotesk', sans-serif; background: #fafafa; color: #1a1a2e; overflow-x: hidden; }

        /* HERO */
        .hero { background: linear-gradient(135deg, #5e35b1 0%, #7c4dff 50%, #b39ddb 100%); color: white; padding: 0; min-height: 100vh; display: flex; align-items: stretch; position: relative; overflow: hidden; }
        .hero::before { content: ''; position: absolute; top: -200px; right: -200px; width: 600px; height: 600px; border-radius: 50%; background: rgba(255,255,255,0.05); }
        .hero::after { content: ''; position: absolute; bottom: -150px; left: -100px; width: 400px; height: 400px; border-radius: 50%; background: rgba(255,255,255,0.05); }
        .hero-inner { position: relative; z-index: 1; display: flex; width: 100%; }
        .hero-left { flex: 1; padding: 80px 60px; display: flex; flex-direction: column; justify-content: center; }
        .hero-tag { display: inline-block; background: rgba(255,255,255,0.15); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.3); padding: 8px 20px; border-radius: 50px; font-size: 0.85rem; font-weight: 600; letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 30px; }
        .hero h1 { font-family: 'Outfit', sans-serif; font-size: 5rem; font-weight: 800; line-height: 1; margin-bottom: 20px; }
        .hero .subtitle { font-size: 1.3rem; opacity: 0.85; margin-bottom: 30px; font-weight: 300; }
        .hero-bio { font-size: 1rem; opacity: 0.7; line-height: 1.7; max-width: 450px; margin-bottom: 40px; }
        .hero-contact-row { display: flex; gap: 15px; flex-wrap: wrap; }
        .pill { display: flex; align-items: center; gap: 8px; background: rgba(255,255,255,0.15); border: 1px solid rgba(255,255,255,0.25); padding: 10px 18px; border-radius: 50px; font-size: 0.85rem; }
        .hero-right { width: 420px; background: rgba(0,0,0,0.15); display: flex; align-items: center; justify-content: center; padding: 60px 40px; flex-shrink: 0; }
        .hero-photo { width: 280px; height: 280px; border-radius: 30px; object-fit: cover; border: 3px solid rgba(255,255,255,0.4); box-shadow: 0 30px 80px rgba(0,0,0,0.4); }
        .photo-placeholder { width: 280px; height: 280px; border-radius: 30px; background: rgba(255,255,255,0.1); display: flex; align-items: center; justify-content: center; border: 2px dashed rgba(255,255,255,0.3); }
        .photo-placeholder i { font-size: 5rem; opacity: 0.3; }

        /* MAIN */
        main { max-width: 1100px; margin: 0 auto; padding: 0 40px; }
        .card-section { background: white; border-radius: 24px; padding: 60px; margin: 40px 0; box-shadow: 0 4px 30px rgba(94,53,177,0.08); border: 1px solid rgba(124,77,255,0.08); }
        .sec-label { font-size: 0.75rem; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; color: var(--violet); margin-bottom: 10px; }
        .sec-title { font-family: 'Outfit', sans-serif; font-size: 2.2rem; font-weight: 800; color: #1a1a2e; margin-bottom: 35px; }
        .about-text { color: #555; line-height: 1.8; font-size: 1.05rem; max-width: 800px; }

        /* SKILLS */
        .skills-wrap { display: flex; flex-wrap: wrap; gap: 12px; }
        .skill-pill { padding: 10px 24px; border-radius: 50px; font-size: 0.9rem; font-weight: 600; }
        .skill-pill.primary { background: linear-gradient(135deg, #5e35b1, #7c4dff); color: white; }
        .skill-pill.soft { background: var(--light-purple); color: #5e35b1; }

        /* PROJECTS */
        .projects-wrap { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; }
        .proj-card { border: 2px solid #f0e8ff; border-radius: 16px; padding: 30px; position: relative; overflow: hidden; transition: all 0.3s; }
        .proj-card::before { content: ''; position: absolute; top: 0; left: 0; right: 0; height: 4px; background: linear-gradient(90deg, #5e35b1, #7c4dff); }
        .proj-card:hover { border-color: #7c4dff; box-shadow: 0 10px 40px rgba(124,77,255,0.15); transform: translateY(-3px); }
        .proj-card h3 { font-family: 'Outfit', sans-serif; font-size: 1.2rem; color: #1a1a2e; margin-bottom: 10px; }
        .proj-card p { color: #666; font-size: 0.95rem; line-height: 1.6; margin-bottom: 15px; }
        .proj-tech { font-size: 0.8rem; font-weight: 700; color: #7c4dff; }
        .proj-link { display: inline-flex; align-items: center; gap: 5px; background: linear-gradient(135deg, #5e35b1, #7c4dff); color: white; text-decoration: none; padding: 8px 18px; border-radius: 8px; font-size: 0.85rem; font-weight: 600; margin-top: 15px; }

        /* EXPERIENCE */
        .exp-grid { display: flex; flex-direction: column; gap: 25px; }
        .exp-card { display: flex; gap: 25px; padding: 25px; background: #f9f6ff; border-radius: 12px; border: 1px solid #ede7f6; }
        .exp-icon { width: 50px; height: 50px; border-radius: 12px; background: linear-gradient(135deg, #5e35b1, #7c4dff); display: flex; align-items: center; justify-content: center; color: white; font-size: 1.2rem; flex-shrink: 0; }
        .exp-body h3 { color: #1a1a2e; font-size: 1rem; font-weight: 600; margin-bottom: 3px; }
        .exp-body .company { color: #7c4dff; font-size: 0.85rem; font-weight: 600; margin-bottom: 8px; }
        .exp-body p { color: #666; font-size: 0.9rem; line-height: 1.5; }

        footer { background: linear-gradient(135deg, #5e35b1, #7c4dff); color: white; text-align: center; padding: 50px; margin-top: 40px; }
        footer h3 { font-family: 'Outfit', sans-serif; font-size: 1.8rem; margin-bottom: 10px; }
        footer p { opacity: 0.7; }
        @media (max-width: 768px) { .hero-inner { flex-direction: column; } .hero-right { width: 100%; padding: 40px 20px; } .hero-left { padding: 60px 20px 30px; } .hero h1 { font-size: 3rem; } main { padding: 0 15px; } .card-section { padding: 35px 20px; } }
    </style>
</head>
<body>
    <section class="hero">
        <div class="hero-inner">
            <div class="hero-left">
                <div class="hero-tag">✦ Creative Portfolio</div>
                <h1>${personal.fullName || 'Your Name'}</h1>
                <p class="subtitle">${personal.jobTitle || 'Creative Professional'}</p>
                <p class="hero-bio">${data.summary ? data.summary.substring(0, 200) + (data.summary.length > 200 ? '...' : '') : 'Passionate about creating impactful, beautiful experiences.'}</p>
                <div class="hero-contact-row">
                    ${personal.email ? `<div class="pill"><i class="fas fa-envelope"></i> ${personal.email}</div>` : ''}
                    ${personal.phone ? `<div class="pill"><i class="fas fa-phone"></i> ${personal.phone}</div>` : ''}
                    ${personal.location ? `<div class="pill"><i class="fas fa-map-marker-alt"></i> ${personal.location}</div>` : ''}
                </div>
            </div>
            <div class="hero-right">
                ${photoBase64 ? `<img class="hero-photo" src="${photoBase64}" alt="${personal.fullName || 'Profile'}">` : `<div class="photo-placeholder"><i class="fas fa-user"></i></div>`}
            </div>
        </div>
    </section>

    <main>
        <div class="card-section" id="about">
            <div class="sec-label">Who I Am</div>
            <div class="sec-title">About Me</div>
            <p class="about-text">${data.summary || 'A passionate creative professional dedicated to delivering excellence.'}</p>
        </div>

        ${allSkills.length > 0 ? `
        <div class="card-section" id="skills">
            <div class="sec-label">Expertise</div>
            <div class="sec-title">My Skills</div>
            <div class="skills-wrap">
                ${skills.technical.map(s => `<span class="skill-pill primary">${s}</span>`).join('')}
                ${skills.soft.map(s => `<span class="skill-pill soft">${s}</span>`).join('')}
            </div>
        </div>` : ''}

        ${projects.length > 0 ? `
        <div class="card-section" id="projects">
            <div class="sec-label">My Work</div>
            <div class="sec-title">Featured Projects</div>
            <div class="projects-wrap">
                ${projects.map(p => `
                <div class="proj-card">
                    <h3 style="color: #5e35b1; font-size: 1.4rem; font-weight: 800; text-decoration: underline; text-decoration-color: #7c4dff; text-decoration-thickness: 3px; text-underline-offset: 6px; margin-bottom: 15px;">${p.title || 'Project'}</h3>
                    <p>${p.description || ''}</p>
                    ${p.technologies ? `<div class="proj-tech"><i class="fas fa-code"></i> ${p.technologies}</div>` : ''}
                    ${p.images && p.images.length > 0 ? `<div style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;">${p.images.map(img => `<img src="${img}" style="width: 100px; height: 100px; border-radius: 8px; object-fit: cover; border: 2px solid #f0e8ff;">`).join('')}</div>` : ''}
                    ${p.link ? `<a class="proj-link" href="${p.link}" target="_blank">View Project <i class="fas fa-arrow-right"></i></a>` : ''}
                </div>`).join('')}
            </div>
        </div>` : ''}

        ${experience.length > 0 ? `
        <div class="card-section" id="experience">
            <div class="sec-label">Career</div>
            <div class="sec-title">Experience</div>
            <div class="exp-grid">
                ${experience.map(e => `
                <div class="exp-card">
                    <div class="exp-icon"><i class="fas fa-briefcase"></i></div>
                    <div class="exp-body">
                        <h3 style="color: white; background: linear-gradient(135deg, #5e35b1, #7c4dff); padding: 5px 15px; border-radius: 20px; display: inline-block; font-size: 1.1rem; font-weight: 700; box-shadow: 0 4px 15px rgba(94,53,177,0.3); margin-bottom: 8px;">${e.title || ''}</h3>
                        <div class="company">${e.company || ''} ${e.startDate ? '| ' + e.startDate : ''} ${e.endDate || (e.isCurrent ? '— Present' : '')}</div>
                        <p>${e.description || ''}</p>
                    </div>
                </div>`).join('')}
            </div>
        </div>` : ''}

        ${certifications.length > 0 ? `
        <div class="card-section" id="certifications">
            <div class="sec-label">Credentials</div>
            <div class="sec-title">Certifications</div>
            <div class="projects-wrap">
                ${certifications.map(c => `
                <div class="proj-card">
                    <h3 style="color: #5e35b1; font-size: 1.4rem; font-weight: 800; text-decoration: underline; text-decoration-color: #7c4dff; text-decoration-thickness: 3px; text-underline-offset: 6px; margin-bottom: 15px;">${c.name}</h3>
                    <p style="color:#7c4dff; font-weight:600;"><i class="fas fa-award"></i> ${c.issuer}</p>
                    <p style="color:#666; font-size:0.9rem;">${c.date ? 'Issued: ' + c.date : ''}</p>
                    ${c.images && c.images.length > 0 ? `<div style="margin-top: 15px; display: flex; gap: 10px; flex-wrap: wrap;">${c.images.map(img => `<img src="${img}" style="width: 100px; height: 100px; border-radius: 8px; object-fit: cover; border: 2px solid #f0e8ff;">`).join('')}</div>` : ''}
                </div>`).join('')}
            </div>
        </div>` : ''}
    </main>

    <footer>
        <h3>${personal.fullName || 'Portfolio'}</h3>
        <p>&copy; ${new Date().getFullYear()} — Built with CareerPilot AI</p>
    </footer>
</body>
</html>`;
}

// ===== PDF Upload for Compare =====
const uploadPdf = multer({
    dest: path.join(__dirname, '../uploads/'),
    limits: { fileSize: 15 * 1024 * 1024 },
    fileFilter: function (req, file, cb) {
        if (file.mimetype === 'application/pdf') return cb(null, true);
        cb(new Error('Only PDF files are allowed.'));
    }
}).single('pdf');

// Extract text from uploaded PDF
app.post('/api/extract-pdf-text', function (req, res) {
    if (!PDFParse) {
        return res.status(503).json({ success: false, error: 'PDF extraction not available. Run: npm install pdf-parse' });
    }
    uploadPdf(req, res, async function (err) {
        if (err) {
            return res.status(400).json({ success: false, error: err.message || 'Invalid file.' });
        }
        if (!req.file || !req.file.path) {
            return res.status(400).json({ success: false, error: 'No PDF file uploaded.' });
        }
        let parser;
        try {
            const dataBuffer = fs.readFileSync(req.file.path);
            try { fs.unlinkSync(req.file.path); } catch (e) { }
            // pdf-parse v3+ uses class API: new PDFParse({ data: buffer }).getText()
            parser = new PDFParse({ data: dataBuffer });
            const result = await parser.getText();
            const text = (result && result.text) ? result.text.trim() : '';
            if (!text) {
                return res.json({ success: false, error: 'PDF appears to have no extractable text. Try a scanned PDF with text layer, or paste the text manually.' });
            }
            res.json({ success: true, text });
        } catch (e) {
            console.error('PDF extract error:', e.message || e);
            try { if (req.file && req.file.path) fs.unlinkSync(req.file.path); } catch (e2) { }
            res.status(500).json({ success: false, error: 'Could not read PDF: ' + (e.message || 'Unknown error') + '. Try a different file or paste text instead.' });
        } finally {
            try { if (parser) await parser.destroy(); } catch (e) { }
        }
    });
});

// ===== Professional Resume Comparison =====
function analyzeResume(text) {
    const t = (text || '').trim();
    const lower = t.toLowerCase();
    const words = t.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const lines = t.split(/\n/).filter(l => l.trim());

    // --- 1. Content Completeness (25 pts) ---
    let contentScore = 0;
    const sections = {
        contact: /\b(email|phone|mobile|contact|address|linkedin|github|website|portfolio)\b/i,
        summary: /\b(summary|objective|profile|about\s*me|career\s*objective)\b/i,
        experience: /\b(experience|work\s*history|employment|internship|work\s*experience|professional\s*experience)\b/i,
        education: /\b(education|degree|university|college|school|bachelor|master|b\.?tech|m\.?tech|bsc|msc|b\.?e|m\.?e|diploma|phd)\b/i,
        skills: /\b(skills|technical\s*skills|proficiency|competencies|technologies|tools|expertise)\b/i,
        projects: /\b(projects|project|portfolio|work\s*samples)\b/i,
        certifications: /\b(certification|certificate|certified|course|training)\b/i
    };
    const foundSections = [];
    const missingSections = [];
    for (const [name, regex] of Object.entries(sections)) {
        if (regex.test(lower)) {
            foundSections.push(name);
            contentScore += (name === 'contact' || name === 'experience' || name === 'education' || name === 'skills') ? 5 : 2.5;
        } else {
            missingSections.push(name);
        }
    }
    contentScore = Math.min(25, contentScore);

    // --- 2. Experience Depth (25 pts) ---
    let experienceScore = 0;
    const hasNumbers = (t.match(/\b\d+[%+]?\b/g) || []).length;
    const hasQuantified = /\b(increased|decreased|improved|reduced|managed|led|grew|saved|delivered|achieved|built|developed|designed|implemented|launched)\b/i.test(lower);
    const datePatterns = (t.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|january|february|march|april|june|july|august|september|october|november|december)\s*\d{2,4}/gi) || []).length;
    const yearPatterns = (t.match(/\b20[0-2]\d\b/g) || []).length;
    const expEntries = (t.match(/\b(experience|work|internship|position|role|job)\b/gi) || []).length;

    if (expEntries >= 3) experienceScore += 8;
    else if (expEntries >= 1) experienceScore += 5;
    if (hasNumbers >= 5) experienceScore += 7;
    else if (hasNumbers >= 2) experienceScore += 4;
    if (hasQuantified) experienceScore += 5;
    if (datePatterns >= 2 || yearPatterns >= 2) experienceScore += 5;
    experienceScore = Math.min(25, experienceScore);

    // --- 3. Skills & Keywords (20 pts) ---
    let skillsScore = 0;
    const techKeywords = ['javascript', 'python', 'java', 'c++', 'c#', 'react', 'angular', 'vue', 'node', 'express', 'django', 'flask', 'spring', 'sql', 'mongodb', 'postgresql', 'mysql', 'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'git', 'html', 'css', 'typescript', 'php', 'ruby', 'go', 'rust', 'swift', 'kotlin', 'flutter', 'react native', 'tensorflow', 'pytorch', 'machine learning', 'data science', 'ai', 'api', 'rest', 'graphql', 'microservices', 'devops', 'ci/cd', 'agile', 'scrum', 'jira', 'figma', 'photoshop', 'adobe', 'excel', 'power bi', 'tableau', 'linux', 'windows', 'firebase', 'redis', 'elasticsearch'];
    const foundTech = techKeywords.filter(k => lower.includes(k));
    const softKeywords = ['communication', 'teamwork', 'leadership', 'problem solving', 'critical thinking', 'time management', 'adaptability', 'creativity', 'collaboration', 'decision making', 'analytical', 'presentation', 'mentoring', 'negotiation', 'project management'];

    const foundSoft = softKeywords.filter(k => lower.includes(k));

    if (foundTech.length >= 8) skillsScore += 12;
    else if (foundTech.length >= 4) skillsScore += 8;
    else if (foundTech.length >= 1) skillsScore += 4;
    if (foundSoft.length >= 3) skillsScore += 8;
    else if (foundSoft.length >= 1) skillsScore += 4;
    skillsScore = Math.min(20, skillsScore);

    // --- 4. ATS Compatibility (15 pts) ---
    let atsScore = 0;
    const atsChecks = [];
    const atsIssues = [];
    const emailMatch = t.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = t.match(/[\+]?[\d\s\-\(\)]{7,}/);
    if (emailMatch) { atsScore += 3; atsChecks.push('Email found'); } else { atsIssues.push('No email address detected'); }
    if (phoneMatch) { atsScore += 3; atsChecks.push('Phone number found'); } else { atsIssues.push('No phone number detected'); }
    if (foundSections.includes('experience')) { atsScore += 3; atsChecks.push('Experience section present'); } else { atsIssues.push('No clear Experience section'); }
    if (foundSections.includes('education')) { atsScore += 3; atsChecks.push('Education section present'); } else { atsIssues.push('No clear Education section'); }
    if (foundSections.includes('skills')) { atsScore += 3; atsChecks.push('Skills section present'); } else { atsIssues.push('No clear Skills section'); }
    atsScore = Math.min(15, atsScore);

    // --- 5. Writing Quality (15 pts) ---
    let writingScore = 0;
    if (wordCount >= 300) writingScore += 5;
    else if (wordCount >= 150) writingScore += 3;
    else if (wordCount >= 50) writingScore += 1;
    const avgWordLen = words.reduce((s, w) => s + w.length, 0) / (wordCount || 1);
    if (avgWordLen >= 4.5 && avgWordLen <= 7) writingScore += 3;
    else if (avgWordLen >= 3) writingScore += 1;
    if (lines.length >= 15) writingScore += 4;
    else if (lines.length >= 8) writingScore += 2;
    const bulletPoints = (t.match(/^\s*[•\-\*▪►●]/gm) || []).length;
    if (bulletPoints >= 3) writingScore += 3;
    else if (bulletPoints >= 1) writingScore += 1;
    writingScore = Math.min(15, writingScore);

    const totalScore = contentScore + experienceScore + skillsScore + atsScore + writingScore;

    // --- Strengths ---
    const strengths = [];
    if (contentScore >= 20) strengths.push('Excellent section coverage — all key resume sections present');
    else if (contentScore >= 12) strengths.push('Good section structure with most key sections');
    if (experienceScore >= 18) strengths.push('Strong experience depth with quantified achievements');
    else if (experienceScore >= 10) strengths.push('Decent experience details with dates and descriptions');
    if (foundTech.length >= 6) strengths.push(`Rich technical skills: ${foundTech.slice(0, 8).join(', ')}`);
    if (foundSoft.length >= 2) strengths.push(`Good soft skills highlighted: ${foundSoft.slice(0, 5).join(', ')}`);
    if (atsScore >= 12) strengths.push('ATS-friendly format with clear contact info and sections');
    if (bulletPoints >= 3) strengths.push('Good use of bullet points for readability');
    if (wordCount >= 300) strengths.push('Comprehensive content with sufficient detail');
    if (hasQuantified) strengths.push('Contains action verbs and quantified achievements');

    // --- Weaknesses ---
    const weaknesses = [];
    if (contentScore < 12) weaknesses.push('Missing important resume sections');
    if (missingSections.length > 0) weaknesses.push(`Missing sections: ${missingSections.join(', ')}`);
    if (experienceScore < 10) weaknesses.push('Experience section lacks depth or quantified achievements');
    if (foundTech.length < 3) weaknesses.push('Few technical skills/keywords detected');
    if (atsScore < 9) weaknesses.push('Low ATS compatibility — missing contact info or standard sections');
    if (wordCount < 100) weaknesses.push('Resume is too short — add more detail');
    if (bulletPoints < 2) weaknesses.push('Consider using bullet points for better readability');
    if (!hasQuantified) weaknesses.push('No quantified achievements (use numbers, %, metrics)');

    // --- Improvements ---
    const improvements = [];
    if (!foundSections.includes('summary')) improvements.push('Add a Professional Summary/Objective at the top');
    if (!foundSections.includes('skills')) improvements.push('Add a dedicated Skills section with technical and soft skills');
    if (!foundSections.includes('projects')) improvements.push('Add a Projects section to showcase your work');
    if (!foundSections.includes('certifications')) improvements.push('Add certifications or coursework to strengthen credibility');
    if (!hasQuantified) improvements.push('Quantify achievements: use numbers, percentages, and metrics');
    if (bulletPoints < 2) improvements.push('Use bullet points (•) to list responsibilities and achievements');
    if (wordCount < 200) improvements.push('Expand content — aim for 300-600 words for a strong resume');
    if (foundTech.length < 3) improvements.push('Add more relevant technical skills and keywords');
    if (!emailMatch) improvements.push('Add your email address for contact');
    if (!phoneMatch) improvements.push('Add your phone number for contact');

    return {
        totalScore: Math.min(100, totalScore),
        scores: {
            content: Math.round(contentScore),
            experience: Math.round(experienceScore),
            skills: Math.round(skillsScore),
            ats: Math.round(atsScore),
            writing: Math.round(writingScore)
        },
        wordCount,
        foundSections,
        missingSections,
        techSkills: foundTech,
        softSkills: foundSoft,
        atsChecks,
        atsIssues,
        strengths: strengths.length ? strengths : ['Resume has been submitted for review'],
        weaknesses: weaknesses.length ? weaknesses : ['No major weaknesses detected'],
        improvements: improvements.length ? improvements : ['Resume looks good! Keep it updated.']
    };
}

function matchJobDescription(resumeText, jdText) {
    if (!jdText || !jdText.trim()) return null;
    const jdLower = jdText.toLowerCase();
    const resumeLower = resumeText.toLowerCase();
    const jdWords = [...new Set(jdLower.match(/\b[a-z]{3,}\b/g) || [])];
    const stopWords = new Set(['the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was', 'one', 'our', 'out', 'has', 'have', 'been', 'will', 'with', 'this', 'that', 'from', 'they', 'were', 'than', 'what', 'when', 'make', 'like', 'just', 'over', 'such', 'take', 'also', 'some', 'could', 'them', 'only', 'then', 'about', 'would', 'which', 'their', 'other', 'should', 'into', 'more', 'these', 'those']);
    const jdKeywords = jdWords.filter(w => !stopWords.has(w) && w.length > 3);
    const matched = jdKeywords.filter(k => resumeLower.includes(k));
    const missing = jdKeywords.filter(k => !resumeLower.includes(k)).slice(0, 15);
    const matchPercent = jdKeywords.length ? Math.round((matched.length / jdKeywords.length) * 100) : 0;
    return { matchPercent, matchedKeywords: matched.slice(0, 20), missingKeywords: missing };
}

app.post('/api/compare-resumes', (req, res) => {
    try {
        const { resume1, resume2, jobDescription } = req.body || {};
        if (!resume1 || !resume2) {
            return res.status(400).json({ message: 'Please provide both resume1 and resume2 text.' });
        }

        const analysis1 = analyzeResume(resume1);
        const analysis2 = analyzeResume(resume2);

        const winner = analysis1.totalScore >= analysis2.totalScore ? 1 : 2;
        const scoreDiff = Math.abs(analysis1.totalScore - analysis2.totalScore);

        let reason = '';
        if (scoreDiff <= 3) {
            reason = 'Both resumes are very close in quality. The difference is minimal.';
        } else if (scoreDiff <= 15) {
            reason = `Resume ${winner} scores higher due to better ${winner === 1 ? getTopAdvantage(analysis1, analysis2) : getTopAdvantage(analysis2, analysis1)}.`;
        } else {
            reason = `Resume ${winner} is significantly stronger with better overall structure, content, and ATS compatibility.`;
        }

        // Job description matching
        let jdMatch1 = null, jdMatch2 = null;
        if (jobDescription && jobDescription.trim()) {
            jdMatch1 = matchJobDescription(resume1, jobDescription);
            jdMatch2 = matchJobDescription(resume2, jobDescription);
        }

        res.json({
            winner,
            reason,
            resume1: analysis1,
            resume2: analysis2,
            jdMatch1,
            jdMatch2
        });
    } catch (e) {
        console.error('Compare error:', e);
        res.status(500).json({ message: 'Comparison failed. Please try again.' });
    }
});

function getTopAdvantage(better, worse) {
    const cats = [
        { name: 'content completeness', diff: better.scores.content - worse.scores.content },
        { name: 'experience depth', diff: better.scores.experience - worse.scores.experience },
        { name: 'skills & keywords', diff: better.scores.skills - worse.scores.skills },
        { name: 'ATS compatibility', diff: better.scores.ats - worse.scores.ats },
        { name: 'writing quality', diff: better.scores.writing - worse.scores.writing }
    ];
    cats.sort((a, b) => b.diff - a.diff);
    return cats[0].name;
}

// ===== Serve uploaded files =====
app.use('/uploads', express.static(uploadsDir));

app.listen(PORT, () => {
    console.log(`CareerPilot AI server running on port ${PORT}`);
    console.log(`Access at: http://localhost:${PORT}`);
    console.log(`Home: http://localhost:${PORT}/`);
    console.log(`Templates: http://localhost:${PORT}/templates`);
    console.log(`Create: http://localhost:${PORT}/create`);
    console.log(`Compare: http://localhost:${PORT}/compare`);
});
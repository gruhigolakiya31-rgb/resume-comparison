const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');
const { normalizeFormData, rgbString } = require('./backend/pdfUtils');

// Simulate exactly what frontend sends
const rawFormData = {
    personal: {
        fullName: 'John Smith',
        jobTitle: 'Software Engineer',
        email: 'john@example.com',
        phone: '+1 555 123 4567',
        location: 'San Francisco, USA',
        website: ''
    },
    summary: 'Experienced software engineer with 5+ years building web applications.',
    skills: {
        technical: ['JavaScript', 'React', 'Node.js'],
        soft: ['Communication', 'Teamwork']
    },
    experience: [{
        title: 'Senior Developer',
        company: 'Tech Corp',
        startDate: '2020-01',
        endDate: '',
        isCurrent: true,
        description: 'Led a team of 5 developers to build scalable web applications.'
    }],
    education: [{
        degree: 'B.S. Computer Science',
        institution: 'Stanford University',
        year: '2018'
    }],
    projects: [],
    certifications: [],
    languages: [],
    hobbies: [],
    template: 1
};

const data = normalizeFormData(rawFormData);
console.log('Name:', data.personal.fullName);
console.log('Summary:', data.summary.substring(0, 50));
console.log('Skills:', data.skills.technical);
console.log('Experience:', data.experience.length, 'items');
console.log('Education:', data.education.length, 'items');

const colorScheme = { primary: [0, 51, 102], secondary: [255, 255, 255], accent: [0, 102, 204] };
console.log('rgbString test:', rgbString(colorScheme.primary));

const templateFn = require('./backend/templates/template1');
console.log('Template type:', typeof templateFn);

const outputPath = path.join(__dirname, 'uploads', 'test_debug.pdf');
const doc = new PDFDocument({ size: 'A4', margin: 0, bufferPages: false });
const ws = fs.createWriteStream(outputPath);
doc.pipe(ws);

(async () => {
    try {
        await templateFn(doc, data, colorScheme, null);
        console.log('Template completed OK');
        doc.end();
        ws.on('finish', () => {
            const size = fs.statSync(outputPath).size;
            console.log('PDF size:', size, 'bytes');
            console.log('PDF path:', outputPath);
        });
    } catch (err) {
        console.error('TEMPLATE ERROR:', err.message);
        console.error(err.stack);
        doc.end();
    }
})();

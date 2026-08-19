const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');

// Minimal test to see if PDFKit actually renders text
const outputPath = path.join(__dirname, 'uploads', 'test_minimal.pdf');
const doc = new PDFDocument({ size: 'A4', margin: 0 });
const ws = fs.createWriteStream(outputPath);
doc.pipe(ws);

// Draw blue sidebar
doc.fillColor('#003366').rect(0, 0, 180, 842).fill();
console.log('Step 1: Drew sidebar rect');

// White text on sidebar
doc.fillColor('white').fontSize(11).font('Helvetica-Bold').text('CONTACT', 40, 100, { width: 120 });
console.log('Step 2: Drew CONTACT label');

// Separator line  
doc.strokeColor('#cccccc').lineWidth(0.5).moveTo(20, 120).lineTo(160, 120).stroke();
console.log('Step 3: Drew separator line');

// More sidebar text after stroke
doc.fillColor('white').fontSize(9).font('Helvetica');
doc.text('john@example.com', 20, 135, { width: 140 });
doc.text('+1 555 123 4567', 20, 150, { width: 140 });
doc.text('San Francisco', 20, 165, { width: 140 });
console.log('Step 4: Drew contact info');

// Main content area
doc.fillColor('#003366').fontSize(22).font('Helvetica-Bold')
    .text('JOHN SMITH', 220, 45);
console.log('Step 5: Drew name');

doc.fillColor('#555555').fontSize(12).font('Helvetica')
    .text('SOFTWARE ENGINEER', 220, 73);
console.log('Step 6: Drew title');

doc.fillColor('#000000').fontSize(11).font('Helvetica-Bold')
    .text('PROFILE', 220, 120);
console.log('Step 7: Drew PROFILE header');

doc.fillColor('#000000').fontSize(9).font('Helvetica')
    .text('Experienced software engineer with 5+ years building web apps.', 220, 140, { width: 330 });
console.log('Step 8: Drew summary text');

doc.fillColor('#000000').fontSize(11).font('Helvetica-Bold')
    .text('EXPERIENCE', 220, 200);
console.log('Step 9: Drew EXPERIENCE header');

doc.fillColor('#000000').fontSize(10).font('Helvetica-Bold')
    .text('Senior Developer', 220, 220);
doc.fillColor('#555555').fontSize(9).font('Helvetica')
    .text('Tech Corp  |  Jan 2020 – Present', 220, 235);
doc.fillColor('#000000').fontSize(9)
    .text('Led a team of 5 developers to build scalable web applications.', 220, 250, { width: 330 });
console.log('Step 10: Drew experience entry');

doc.fillColor('#000000').fontSize(11).font('Helvetica-Bold')
    .text('EDUCATION', 220, 310);
doc.fillColor('#000000').fontSize(9).font('Helvetica')
    .text('B.S. Computer Science, Stanford University — 2018', 220, 328, { width: 330 });
console.log('Step 11: Drew education');

doc.end();

ws.on('finish', () => {
    const size = fs.statSync(outputPath).size;
    console.log(`\nMinimal PDF size: ${size} bytes`);
    console.log('File: ' + outputPath);
});

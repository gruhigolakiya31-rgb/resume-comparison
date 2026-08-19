const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Test 1: Basic text with standard colors
const doc1 = new PDFDocument({ size: 'A4', margin: 40 });
const ws1 = fs.createWriteStream(path.join(__dirname, 'uploads', 'test_colors.pdf'));
doc1.pipe(ws1);

// Test different color formats
doc1.fontSize(16).fillColor('black').text('Test 1: fillColor("black") - should be visible', 40, 40);
doc1.fontSize(16).fillColor('#003366').text('Test 2: fillColor("#003366") - hex color', 40, 80);
doc1.fontSize(16).fillColor('rgb(0,51,102)').text('Test 3: fillColor("rgb(0,51,102)") - rgb string', 40, 120);
doc1.fontSize(16).fillColor([0, 51, 102]).text('Test 4: fillColor([0,51,102]) - array', 40, 160);

// Test sidebar drawing
doc1.fillColor('rgb(0,51,102)').rect(0, 200, 180, 400).fill();
doc1.fillColor('white').fontSize(12).text('White text on rgb sidebar', 20, 220, { width: 140 });

doc1.fillColor('#003366').rect(200, 200, 180, 400).fill();
doc1.fillColor('white').fontSize(12).text('White text on hex sidebar', 220, 220, { width: 140 });

doc1.end();
ws1.on('finish', () => {
    const size = fs.statSync(path.join(__dirname, 'uploads', 'test_colors.pdf')).size;
    console.log('Color test PDF size:', size, 'bytes');
    console.log('DONE - Open uploads/test_colors.pdf to check which colors work');
});

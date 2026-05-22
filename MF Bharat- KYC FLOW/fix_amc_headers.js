const fs = require('fs');
const path = require('path');

const directoryPath = 'c:\\Users\\sahil\\Desktop\\MF BHARAT 3.1';
const files = fs.readdirSync(directoryPath).filter(file => file.startsWith('amc-') && file.endsWith('.html'));

const amcMap = {
    'axis': 'Axis',
    'hdfc': 'HDFC',
    'icici': 'ICICI Prudential',
    'kotak': 'Kotak',
    'mirae': 'Mirae Asset',
    'nippon': 'Nippon India',
    'parag': 'Parag Parikh',
    'quant': 'Quant',
    'sbi': 'SBI',
    'tata': 'Tata'
};

files.forEach(file => {
    const key = file.replace('amc-', '').replace('.html', '');
    const realName = amcMap[key];
    if (!realName) return;

    const filePath = path.join(directoryPath, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Pattern: Discover the most resilient wealth creation engines from SBI
    const pattern = /Discover the most resilient wealth creation engines from ([\s\S]*?)<\/p>/;
    const replacement = `Discover the most resilient wealth creation engines from ${realName}</p>`;
    
    if (pattern.test(content)) {
        content = content.replace(pattern, replacement);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Fixed header in ${file} to ${realName}`);
    }
});

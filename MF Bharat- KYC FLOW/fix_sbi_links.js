const fs = require('fs');
const path = require('path');

const directoryPath = 'c:\\Users\\sahil\\Desktop\\MF BHARAT 3.1';
const targetFiles = ['amc-sbi.html', 'explore.html'];

const targetStr = '<a href="#download" class="btn-primary mag-btn" style="margin-top:20px; text-align:center;">Get App to Invest</a>';
const replacementStr = `
              <div style="display:flex; gap:10px; margin-top:20px;">
                <a href="scheme-sbi-small-cap.html" class="btn-primary mag-btn" style="flex:1; text-align:center; background:transparent; border:1px solid var(--accent); color:var(--accent);">View Details</a>
                <a href="#download" class="btn-primary mag-btn" style="flex:1; text-align:center;">Invest Now</a>
              </div>`;

targetFiles.forEach(file => {
    const filePath = path.join(directoryPath, file);
    if (!fs.existsSync(filePath)) return;
    
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Using a more lenient split to find the SBI Small Cap card block
    const parts = content.split('SBI Small Cap Fund</h3>');
    if (parts.length > 1) {
        // Find the next occurrence of targetStr AFTER 'SBI Small Cap Fund'
        const innerParts = parts[1].split(targetStr);
        if (innerParts.length > 1) {
            parts[1] = innerParts[0] + replacementStr + innerParts.slice(1).join(targetStr);
            content = parts.join('SBI Small Cap Fund</h3>');
            fs.writeFileSync(filePath, content, 'utf8');
            console.log(`Successfully updated ${file}`);
        } else {
            console.log(`Target string not found after SBI Small Cap Fund in ${file}`);
        }
    } else {
        console.log(`SBI Small Cap Fund title not found in ${file}`);
    }
});

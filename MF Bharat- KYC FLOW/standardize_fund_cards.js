const fs = require('fs');
const path = require('path');

const directoryPath = 'c:\\Users\\sahil\\Desktop\\MF BHARAT 3.1';
const files = fs.readdirSync(directoryPath).filter(file => file.endsWith('.html'));

function getReplacement(fundName, isRow = false) {
    const isSBISmallCap = fundName.includes('SBI Small Cap');
    const detailUrl = isSBISmallCap ? 'scheme-sbi-small-cap.html' : 'explore.html';
    
    const margin = isRow ? 'margin-left: 20px;' : 'margin-top: 20px;';
    const width = isRow ? 'min-width: 280px;' : 'width: 100%;';

    return `
              <div class="card-actions" style="display:flex; gap:10px; ${margin} ${width}">
                <a href="${detailUrl}" class="btn-primary mag-btn" style="flex:1; text-align:center; background:transparent; border:1px solid var(--accent); color:var(--accent); font-size:12px; padding:10px 5px;">View Details</a>
                <a href="#download" class="btn-primary mag-btn" style="flex:1; text-align:center; font-size:12px; padding:10px 5px;">Get App to Invest</a>
              </div>`;
}

files.forEach(file => {
    if (file === 'scheme-sbi-small-cap.html') return;
    
    const filePath = path.join(directoryPath, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    // VERY Relaxed bento-content match
    const cardRegex = /<div class="bento-card[^>]*">([\s\S]*?)<\/div>\s*<\/div>/g;
    
    content = content.replace(cardRegex, (match, inner) => {
        // Find the fund name if possible
        const nameMatch = inner.match(/<h3[^>]*>([\s\S]*?)<\/h3>/);
        const fundName = nameMatch ? nameMatch[1].replace(/<[^>]*>/g, '').trim() : "";
        
        if (fundName.toLowerCase().includes('plan your wealth') || fundName.toLowerCase().includes('universe of funds')) return match;

        // Pattern for the button - very lenient
        const buttonRegex = /<a href="#download"[^>]*>([\s\S]*?)<\/a>/;
        const buttonPairRegex = /<div class="card-actions"[\s\S]*?<\/div>\s*<\/div>/;

        if (buttonPairRegex.test(inner)) {
            // Found a previous pair, update it if needed to "Get App to Invest"
            modified = true;
            return match.replace(buttonPairRegex, getReplacement(fundName, match.includes('row-flex')));
        } else if (buttonRegex.test(inner)) {
            modified = true;
            return match.replace(buttonRegex, getReplacement(fundName, match.includes('row-flex')));
        }
        return match;
    });

    if (modified) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Standardized cards in ${file}`);
    }
});

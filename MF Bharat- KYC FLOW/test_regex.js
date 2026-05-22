const fs = require('fs');
const content = fs.readFileSync('c:\\Users\\sahil\\Desktop\\MF BHARAT 3.1\\explore.html', 'utf8');

// Simplified regex to find ANY bento-content and its button
const cardRegex = /<div class="bento-content[^>]*">([\s\S]*?)<\/div>/g;
let match;
while ((match = cardRegex.exec(content)) !== null) {
    console.log('--- CARD FOUND ---');
    const inner = match[1];
    const buttonMatch = inner.match(/<a href="#download" class="btn-primary mag-btn"[\s\S]*?>([\s\S]*?)<\/a>/);
    if (buttonMatch) {
        console.log('BUTTON FOUND:', buttonMatch[1]);
    } else {
        console.log('BUTTON NOT FOUND in this card');
    }
}

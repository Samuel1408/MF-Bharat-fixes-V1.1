const fs = require('fs');
const path = require('path');

const directoryPath = 'c:\\Users\\sahil\\Desktop\\MF BHARAT 3.1';
const files = fs.readdirSync(directoryPath).filter(file => file.endsWith('.html'));

files.forEach(file => {
    const filePath = path.join(directoryPath, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // The previous script might have left extra closing divs.
    // We expect: ... </div> (closing center-nav-links) \n <div class="nav-actions">
    
    // Let's look for the problematic pattern: </div> followed by more </div>s before nav-actions
    const pattern = /<\/div>\s*<\/div>\s*<\/div>\s*<div class="nav-actions">/g;
    const fix = '</div>\n      <div class="nav-actions">';
    
    if (pattern.test(content)) {
        content = content.replace(pattern, fix);
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Fixed nesting in ${file}`);
    } else {
        // Try another pattern just in case
        const pattern2 = /<\/div>\s*<\/div>\s*<div class="nav-actions">/g;
        // Wait, index.html had THREE extra closing tags? 
        // 45: </div>
        // 46: </div>
        // 47: </div>
        // 48: </div>
        // Actually line 45 is the one from the script. 46, 47, 48 are extras.
        
        // Let's use a more surgical approach for the whole center-nav-links block
        const startTag = '<div class="center-nav-links">';
        const endTag = '<div class="nav-actions">';
        
        const startIndex = content.indexOf(startTag);
        const endIndex = content.indexOf(endTag);
        
        if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
            // Re-generate the inner part
            const fileName = path.basename(file);
            let activeClass = {
                home: fileName === 'index.html' ? ' active' : '',
                categories: fileName === 'categories.html' ? ' active' : '',
                explore: fileName === 'explore.html' ? ' active' : '',
                amcs: fileName === 'amcs.html' ? ' active' : '',
                nfos: fileName === 'nfos.html' ? ' active' : '',
                tools: (fileName === 'calculators.html' || fileName === 'compare.html' || fileName.startsWith('calc-')) ? ' active' : ''
            };
            
            const newNavBlock = `
      <div class="center-nav-links">
        <a href="index.html" class="nav-link-item${activeClass.home}">Home</a>
        <a href="categories.html" class="nav-link-item${activeClass.categories}">Categories</a>
        <a href="explore.html" class="nav-link-item${activeClass.explore}">Explore</a>
        <a href="amcs.html" class="nav-link-item${activeClass.amcs}">AMCs</a>
        <a href="nfos.html" class="nav-link-item${activeClass.nfos}">NFOs</a>
        <div class="nav-dropdown">
           <span class="nav-link-item${activeClass.tools}" style="cursor:pointer;">Tools ▼</span>
           <div class="dropdown-content glass-card">
              <a href="calculators.html">Calculators</a>
              <a href="compare.html">Compare Funds</a>
           </div>
        </div>
      </div>
      `;
            
            const newContent = content.substring(0, startIndex) + newNavBlock + content.substring(endIndex);
            fs.writeFileSync(filePath, newContent, 'utf8');
            console.log(`Deep cleaned ${file}`);
        }
    }
});

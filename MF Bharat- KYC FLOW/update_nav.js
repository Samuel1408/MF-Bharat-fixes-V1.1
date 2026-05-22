const fs = require('fs');
const path = require('path');

const directoryPath = 'c:\\Users\\sahil\\Desktop\\MF BHARAT 3.1';
const files = fs.readdirSync(directoryPath).filter(file => file.endsWith('.html'));

const navBlockRegex = /<div class="center-nav-links">([\s\S]*?)<\/div>/;
const stylesRegex = /styles\.css\?v=\d+/g;
const jsRegex = /main\.js\?v=\d+/g;

const standardNav = `
      <div class="center-nav-links">
        <a href="index.html" class="nav-link-item">Home</a>
        <a href="categories.html" class="nav-link-item">Categories</a>
        <a href="explore.html" class="nav-link-item">Explore</a>
        <a href="amcs.html" class="nav-link-item">AMCs</a>
        <a href="nfos.html" class="nav-link-item">NFOs</a>
        <div class="nav-dropdown">
           <span class="nav-link-item" style="cursor:pointer;">Tools ▼</span>
           <div class="dropdown-content glass-card">
              <a href="calculators.html">Calculators</a>
              <a href="compare.html">Compare Funds</a>
           </div>
        </div>
      </div>`;

files.forEach(file => {
    const filePath = path.join(directoryPath, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Update versions
    content = content.replace(stylesRegex, 'styles.css?v=11');
    content = content.replace(jsRegex, 'main.js?v=11');
    
    // Update Nav
    if (navBlockRegex.test(content)) {
        // Try to preserve 'active' class for the current page
        let updatedNav = standardNav;
        if (file === 'index.html') updatedNav = updatedNav.replace('href="index.html" class="nav-link-item"', 'href="index.html" class="nav-link-item active"');
        if (file === 'categories.html') updatedNav = updatedNav.replace('href="categories.html" class="nav-link-item"', 'href="categories.html" class="nav-link-item active"');
        if (file === 'explore.html') updatedNav = updatedNav.replace('href="explore.html" class="nav-link-item"', 'href="explore.html" class="nav-link-item active"');
        if (file === 'amcs.html') updatedNav = updatedNav.replace('href="amcs.html" class="nav-link-item"', 'href="amcs.html" class="nav-link-item active"');
        if (file === 'nfos.html') updatedNav = updatedNav.replace('href="nfos.html" class="nav-link-item"', 'href="nfos.html" class="nav-link-item active"');
        if (file === 'calculators.html' || file === 'compare.html' || file.startsWith('calc-')) {
            updatedNav = updatedNav.replace('class="nav-link-item" style="cursor:pointer;">Tools ▼', 'class="nav-link-item active" style="cursor:pointer;">Tools ▼');
        }
        
        content = content.replace(navBlockRegex, updatedNav);
    }
    
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
});

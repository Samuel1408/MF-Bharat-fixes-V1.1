const fs = require('fs');

const amcs = [
  { id: 'sbi', name: 'SBI Mutual Fund', highlight: 'Mutual Fund.', firstWord: 'SBI', svg: 'Type=SBI Mutual Fund.svg' },
  { id: 'icici', name: 'ICICI Prudential MF', highlight: 'Prudential MF.', firstWord: 'ICICI', svg: 'Type=ICICI Prudential Mutual Fund.svg' },
  { id: 'hdfc', name: 'HDFC Mutual Fund', highlight: 'Mutual Fund.', firstWord: 'HDFC', svg: 'Type=HDFC Mutual Fund.svg' },
  { id: 'nippon', name: 'Nippon India MF', highlight: 'India MF.', firstWord: 'Nippon', svg: 'Type=Nippon India Mutual Fund.svg' },
  { id: 'kotak', name: 'Kotak Mutual Fund', highlight: 'Mutual Fund.', firstWord: 'Kotak', svg: 'Type=Kotak Mahindra.svg' },
  { id: 'tata', name: 'Tata Mutual Fund', highlight: 'Mutual Fund.', firstWord: 'Tata', svg: 'Type=Tata Mutual Fund.svg' },
  { id: 'axis', name: 'Axis Mutual Fund', highlight: 'Mutual Fund.', firstWord: 'Axis', svg: 'Type=Axis Mutual Fund.svg' },
  { id: 'parag', name: 'Parag Parikh MF', highlight: 'Parikh MF.', firstWord: 'Parag', svg: 'Type=PPFAS Mutual Fund.svg' },
  { id: 'quant', name: 'Quant Mutual Fund', highlight: 'Mutual Fund.', firstWord: 'Quant', svg: 'Type=Quant Mutual Fund.svg' },
  { id: 'mirae', name: 'Mirae Asset MF', highlight: 'Asset MF.', firstWord: 'Mirae', svg: 'Type=Mirae Asset Mutual Fund.svg' },
];

const prefixesToRemove = [
  'Parag Parikh', 'SBI', 'HDFC', 'Nippon India', 'ICICI Prudential', 'Quant', 
  'Motilal Oswal', 'Tata', 'UTI', 'Axis', 'Kotak', 'Canara Robeco', 
  'Edelweiss', 'Invesco', 'Bandhan', 'Mahindra Manulife', 'Mirae Asset', 'DSP'
];

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const template = fs.readFileSync('amc-sbi.html', 'utf8');

for (const amc of amcs) {
   let content = template;
   
   // 1. Replace Meta & Header Info
   content = content.replace(/<title>SBI Mutual Fund — MF Bharat<\/title>/g, `<title>${amc.name} — MF Bharat</title>`);
   content = content.replace(/Explore SBI Mutual Funds on MF Bharat/g, `Explore ${amc.name}s on MF Bharat`);
   content = content.replace(/SBI <span class="text-glow">Mutual Fund.<\/span>/g, `${amc.firstWord} <span class="text-glow">${amc.highlight}</span>`);
   content = content.replace(/Explore top performing schemes from India's largest AMC./g, `Discover the most resilient wealth creation engines from ${amc.firstWord}.`);

   // 2. Isolate/Rebrand Funds in the Bento Grid
   
   // Replace All Icons
   content = content.replace(/<img src="Big-AMC-LOGO-PNG\/[^"]*" class="amc-icon-img" alt="[^"]*"/g, 
       `<img src="Big-AMC-LOGO-PNG/${amc.svg}" class="amc-icon-img" alt="${amc.firstWord}"`);

   // Replace All Fund Titles (h3)
   const regexPrefixes = prefixesToRemove.sort((a,b)=>b.length - a.length).map(p => escapeRegExp(p)).join('|');
   const nameRegex = new RegExp(`(<h3 class="bento-title"[^>]*>)\\s*(${regexPrefixes})\\s+`, 'gi');
   content = content.replace(nameRegex, `$1${amc.firstWord} `);

   // Special case for Parag Parikh Featured Card if it doesn't match the regex (spacing issues)
   content = content.replace(/<h3 class="bento-title">Parag Parikh Flexi Cap Fund<\/h3>/g, `<h3 class="bento-title">${amc.firstWord} Flexi Cap Fund</h3>`);

   fs.writeFileSync(`amc-${amc.id}.html`, content, 'utf8');
   console.log(`Generated and Scoped amc-${amc.id}.html`);
}

// Update amcs.html links (Idempotent)
let amcsHtml = fs.readFileSync('amcs.html', 'utf8');
amcsHtml = amcsHtml.replace(/<!-- (SBI|ICICI|HDFC|Nippon|Kotak|Tata|Axis|Parag Parikh|Quant|Mirae) -->\s*(<div|<a) class="bento-card glass-card span-2x1 bento-hover reveal-up" style="([^"]+)">/g, (match, name, tag, style) => {
   let id = 'sbi';
   if (name === 'ICICI') id = 'icici';
   if (name === 'HDFC') id = 'hdfc';
   if (name === 'Nippon') id = 'nippon';
   if (name === 'Kotak') id = 'kotak';
   if (name === 'Tata') id = 'tata';
   if (name === 'Axis') id = 'axis';
   if (name === 'Parag Parikh') id = 'parag';
   if (name === 'Quant') id = 'quant';
   if (name === 'Mirae') id = 'mirae';
   return `<!-- ${name} -->\n        <a href="amc-current-${id}.html" class="bento-card glass-card span-2x1 bento-hover reveal-up" style="${style}; text-decoration:none; display:flex;">`;
});

// Fix the file URLs (remove "current-" if it was added for safety, but here we just need to be consistent)
amcsHtml = amcsHtml.replace(/amc-current-/g, 'amc-');

let parts = amcsHtml.split('<!-- ');
for (let i = 1; i < parts.length; i++) {
  const amcNames = ['SBI', 'ICICI', 'HDFC', 'Nippon', 'Kotak', 'Tata', 'Axis', 'Parag Parikh', 'Quant', 'Mirae'];
  const matchedName = amcNames.find(name => parts[i].startsWith(name));
  
  if (matchedName) {
      // Ensure the block ends with one and only one </a>
      // First, convert any </a> back to </div> if there are multiples or they are in the wrong place
      // But actually, we know the last tag should be </a> and the one before it should be </div> (for bento-content)
      
      // Count </a> tags
      const anchorCount = (parts[i].match(/<\/a>/g) || []).length;
      if (anchorCount > 1) {
          // Revert all but the last </a> to </div>
          let subParts = parts[i].split('</a>');
          let restored = subParts.slice(0, -1).join('</div>') + '</a>' + subParts.slice(-1);
          parts[i] = restored;
      } else if (anchorCount === 0) {
          // Change the last </div> to </a>
          let idx = parts[i].lastIndexOf('</div>');
          if (idx !== -1) {
             parts[i] = parts[i].substring(0, idx) + '</a>' + parts[i].substring(idx + 6);
          }
      }
  }
}
fs.writeFileSync('amcs.html', parts.join('<!-- '), 'utf8');


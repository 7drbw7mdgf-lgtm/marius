const fs = require('fs');
const path = require('path');

const directory = './src';

const replacements = [
  { regex: /text-gray-200/g, replacement: 'text-fg-strong' },
  { regex: /text-gray-300/g, replacement: 'text-fg-base' },
  { regex: /text-gray-400/g, replacement: 'text-fg-muted' },
  { regex: /text-gray-500/g, replacement: 'text-fg-subtle' },
  { regex: /text-gray-600/g, replacement: 'text-fg-faint' },
  { regex: /text-black/g, replacement: 'text-bg-base' },
  { regex: /text-white/g, replacement: 'text-fg-strong' },
  { regex: /bg-white\/5/g, replacement: 'bg-fg-strong/5' },
  { regex: /bg-white\/10/g, replacement: 'bg-fg-strong/10' },
  { regex: /bg-white\/20/g, replacement: 'bg-fg-strong/20' },
  { regex: /border-white\/5/g, replacement: 'border-fg-strong/5' },
  { regex: /border-white\/10/g, replacement: 'border-fg-strong/10' },
  { regex: /border-white\/20/g, replacement: 'border-fg-strong/20' },
  { regex: /text-bg-base\/60/g, replacement: 'text-bg-base/60' },
];

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      replacements.forEach(({ regex, replacement }) => {
        content = content.replace(regex, replacement);
      });
      fs.writeFileSync(fullPath, content);
    }
  }
}

processDir(directory);
console.log('Replacement finished.');

/**
 * Copies Expo web export (dist/) to public/ for Express to serve.
 */
const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const viewsDir = path.join(rootDir, 'resources', 'views');
const distDir = path.join(viewsDir, 'dist');
const targetDir = path.join(rootDir, 'public');

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) {
    console.error(`Build output not found: ${src}`);
    console.error('Run "expo export --platform web" first.');
    process.exit(1);
  }

  fs.mkdirSync(dest, { recursive: true });

  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

fs.mkdirSync(targetDir, { recursive: true });

for (const entry of fs.readdirSync(distDir)) {
  const targetPath = path.join(targetDir, entry);
  if (fs.existsSync(targetPath)) {
    fs.rmSync(targetPath, { recursive: true, force: true });
  }
}

copyRecursive(distDir, targetDir);

// Ensure index.html in public has Google Fonts links injected directly
const htmlPath = path.join(targetDir, 'index.html');
if (fs.existsSync(htmlPath)) {
  let html = fs.readFileSync(htmlPath, 'utf8');
  const fontTags = `
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&family=Plus+Jakarta+Sans:ital,wght@0,400..800;1,400..800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  </head>`;
  html = html.replace('</head>', fontTags);
  fs.writeFileSync(htmlPath, html, 'utf8');
}

console.log(`✓ Web build copied to ${targetDir}`);

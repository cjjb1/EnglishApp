const fs = require('node:fs');
const path = require('node:path');

const root = fs.realpathSync(__dirname);
const output = path.join(root, 'dist');
const publicFiles = [
    'index.html',
    'data.js',
    'manual-data.js',
    'app.js',
    'usage-timer.js',
    'pwa.js',
    'sw.js',
    'manifest.webmanifest',
    'assets/app.css',
    'assets/icon-192.png',
    'assets/icon-512.png',
    'assets/apple-touch-icon.png',
    'assets/vendor/fontawesome/LICENSE.txt',
    'assets/vendor/fontawesome/css/all.min.css',
    'assets/vendor/fontawesome/webfonts/fa-solid-900.woff2',
    'assets/vendor/fontawesome/webfonts/fa-regular-400.woff2',
];

const existingOutput = fs.lstatSync(output, { throwIfNoEntry: false });
if (existingOutput) {
    if (!existingOutput.isDirectory() || fs.realpathSync(output) !== output) {
        throw new Error('dist must be a regular directory inside the project.');
    }
    fs.rmSync(output, { recursive: true });
}

for (const file of publicFiles) {
    const destination = path.join(output, file);
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(path.join(root, file), destination);
}
console.log(`Prepared ${publicFiles.length} public files in dist/.`);

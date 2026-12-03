const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { version } = require('./package.json');

const root = fs.realpathSync(__dirname);
const output = path.join(root, 'dist');
const publicFiles = [
    'index.html',
    'data.js',
    'manual-data.js',
    'shortcuts-data.js',
    'connectors-data.js',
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

function replaceMarker(source, marker, value) {
    if (source.split(marker).length !== 2) {
        throw new Error(`Expected exactly one occurrence of ${marker}.`);
    }
    return source.replace(marker, value);
}

function build() {
    if (typeof version !== 'string' || !/^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/.test(version)) {
        throw new Error('package.json must contain a MAJOR.MINOR.PATCH version.');
    }

    const files = new Map(publicFiles.map(file => [file, fs.readFileSync(path.join(root, file))]));
    files.set('index.html', replaceMarker(files.get('index.html').toString('utf8'),
        '<!-- APP_VERSION -->', ` · <span id="app-version">v${version}</span>`));

    const hash = createHash('sha256');
    for (const [file, content] of files) {
        hash.update(file).update('\0').update(String(Buffer.byteLength(content))).update('\0').update(content);
    }
    const cacheVersion = `v${version}-${hash.digest('hex').slice(0, 12)}`;
    files.set('sw.js', replaceMarker(files.get('sw.js').toString('utf8'),
        '__APP_CACHE_VERSION__', cacheVersion));

    const existingOutput = fs.lstatSync(output, { throwIfNoEntry: false });
    if (existingOutput) {
        if (!existingOutput.isDirectory() || fs.realpathSync(output) !== output) {
            throw new Error('dist must be a regular directory inside the project.');
        }
        fs.rmSync(output, { recursive: true });
    }

    for (const [file, content] of files) {
        const destination = path.join(output, file);
        fs.mkdirSync(path.dirname(destination), { recursive: true });
        fs.writeFileSync(destination, content);
    }
    console.log(`Prepared ${files.size} public files in dist/ (v${version}).`);
}

if (require.main === module) build();

module.exports = { publicFiles };

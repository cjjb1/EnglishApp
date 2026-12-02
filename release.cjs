const { execFileSync } = require('node:child_process');
const { publicFiles } = require('./build.cjs');
const { version } = require('./package.json');

const releasePaths = [...publicFiles, 'build.cjs', 'render.yaml'];
const git = (...args) => execFileSync('git', args, { cwd: __dirname, encoding: 'utf8' });

function release() {
    const args = process.argv.slice(2);
    const dryRun = args.length === 1 && args[0] === '--dry-run';
    if (args.length && !dryRun) throw new Error('Uso: npm run release -- [--dry-run]');
    if (git('branch', '--show-current').trim() !== 'main') {
        throw new Error('Ejecuta la publicación desde main.');
    }
    if (git('status', '--porcelain', '--untracked-files=no').trim()) {
        throw new Error('Guarda en commits los cambios de los archivos seguidos antes de publicar.');
    }

    const currentTag = `v${version}`;
    if (!git('tag', '--list', '--merged', 'HEAD', currentTag).trim()) {
        throw new Error(`La etiqueta ${currentTag} debe existir en el historial de main.`);
    }

    if (!git('diff', '--name-only', currentTag, 'HEAD', '--', ...releasePaths).trim()) {
        console.log(`No hay cambios publicables desde ${currentTag}.`);
        return;
    }

    const commits = git('log', '--full-history', '--no-merges', '-z', '--format=%B',
        `${currentTag}..HEAD`, '--', ...releasePaths).split('\0');
    let bump = 'patch';
    if (commits.some(message => /^[\w-]+(?:\([^)]+\))?!: /.test(message)
        || /^BREAKING[ -]CHANGE: /m.test(message))) {
        bump = 'major';
    } else if (commits.some(message => /^feat(?:\([^)]+\))?: /.test(message))) {
        bump = 'minor';
    }

    const [major, minor, patch] = version.split('.').map(Number);
    const nextVersion = {
        major: `${major + 1}.0.0`,
        minor: `${major}.${minor + 1}.0`,
        patch: `${major}.${minor}.${patch + 1}`,
    }[bump];
    const nextTag = `v${nextVersion}`;
    if (git('tag', '--list', nextTag).trim()) {
        throw new Error(`La etiqueta ${nextTag} ya existe.`);
    }

    console.log(`${currentTag} → ${nextTag} (${bump})`);
    if (dryRun) return;

    const npm = process.env.npm_execpath;
    if (!npm) throw new Error('Ejecuta el script con npm run release.');
    execFileSync(process.execPath, [
        npm, 'version', nextVersion, '--git-tag-version', '--tag-version-prefix=v',
        '--ignore-scripts=false', '-m', 'chore(release): v%s',
    ], { cwd: __dirname, stdio: 'inherit' });
}

try {
    release();
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}

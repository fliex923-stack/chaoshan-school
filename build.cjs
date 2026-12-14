// Create three stand-alone walks and a portable start page. No npm install needed.
const { execFileSync } = require('node:child_process');
const { mkdirSync, copyFileSync, readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const schools = [
  ['jinzhong', '潮州市金山中学'],
  ['shantou-jinzhong', '汕头市金山中学'],
  ['jinshi', '潮州市金山实验学校'],
];
const out = join(__dirname, 'dist');
const mesh = process.argv.includes('--mesh') ? ['--mesh'] : [];
mkdirSync(out, { recursive: true });
for (const [slug, name] of schools) {
  const cwd = join(__dirname, slug);
  console.log('Building', name);
  execFileSync(process.execPath, ['build.cjs', ...mesh], { cwd, stdio: 'inherit' });
  copyFileSync(join(cwd, 'release', '02 双击漫游 · ' + name + '.html'), join(out, slug + '.html'));
  copyFileSync(join(cwd, 'assets', 'cover.jpg'), join(out, slug + '.jpg'));
}
for (const file of ['mark.svg', 'campus.woff', 'LICENSE']) {
  copyFileSync(join(__dirname, file), join(out, file));
}
const lib = join(__dirname, 'jinzhong', 'src', 'lib');
const fontLicense = ['LICENSES.md', 'OFL.txt'].map(file => readFileSync(join(lib, file), 'utf8'));
writeFileSync(join(out, 'OFL.txt'), fontLicense.join('\n'));
copyFileSync(join(__dirname, 'home.html'), join(out, 'index.html'));
console.log('Open dist/index.html');

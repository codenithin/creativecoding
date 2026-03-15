const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const sketches = fs.readdirSync(__dirname)
  .filter(f => f.startsWith('sketch-') && f.endsWith('.js'))
  .sort();

const outdir = path.join(__dirname, 'dist');
if (!fs.existsSync(outdir)) fs.mkdirSync(outdir);

async function build() {
  for (const sketch of sketches) {
    const name = sketch.replace('.js', '');
    console.log(`Bundling ${sketch}...`);
    await esbuild.build({
      entryPoints: [path.join(__dirname, sketch)],
      bundle: true,
      outfile: path.join(outdir, `${name}.bundle.js`),
      platform: 'browser',
      format: 'iife',
      define: { 'process.env.NODE_ENV': '"production"' },
    });

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${name}</title>
<style>
  body { margin: 0; overflow: hidden; background: #1a1a2e; display: flex; justify-content: center; align-items: center; min-height: 100vh; }
  canvas { max-width: 100vw; max-height: 100vh; }
</style>
</head>
<body>
<script src="${name}.bundle.js"></script>
</body>
</html>`;
    fs.writeFileSync(path.join(outdir, `${name}.html`), html);
  }

  console.log(`\nBuilt ${sketches.length} sketches into dist/`);
}

build().catch(err => { console.error(err); process.exit(1); });

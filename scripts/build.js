'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const seasonsDir = path.join(rootDir, 'seasons');
const srcDir = path.join(rootDir, 'src');
const distDir = path.join(rootDir, 'dist');
const themesDir = path.join(rootDir, 'themes');

function toImageDataUri(filePath) {
  const buf = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const mime = ext === '.webp' ? 'image/webp' : (ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png');
  return `data:${mime};base64,` + buf.toString('base64');
}

function loadSeasonsData() {
  const seasons = {};
  for (const name of ['winter', 'spring', 'summer', 'autumn']) {
    const cfgPath = path.join(seasonsDir, name, 'config.js');
    if (!fs.existsSync(cfgPath)) continue;
    delete require.cache[require.resolve(cfgPath)];
    const cfg = require(cfgPath);
    const sprites = {};
    if (cfg.enabled && cfg.sprites) {
      for (const [key, relFile] of Object.entries(cfg.sprites)) {
        const full = path.join(seasonsDir, name, 'assets', relFile);
        if (!fs.existsSync(full)) {
          throw new Error(`Missing sprite for season "${name}": ${full}`);
        }
        sprites[key] = toImageDataUri(full);
      }
    }
    seasons[name] = {
      id: cfg.id || name,
      enabled: Boolean(cfg.enabled),
      label: cfg.label || name,
      months: cfg.months || [],
      sprites
    };
  }
  return seasons;
}

function buildBundle() {
  const seasons = loadSeasonsData();
  const css = fs.readFileSync(path.join(srcDir, 'seasonal-touches.css'), 'utf8').replace(/\r\n/g, '\n').trim();
  const runtime = fs.readFileSync(path.join(srcDir, 'seasonal-touches.runtime.js'), 'utf8').replace(/\r\n/g, '\n');

  const bundled = runtime
    .replace('/* @INSERT_SEASONS_DATA */ {}', () => JSON.stringify(seasons))
    .replace("/* @INSERT_CSS_TEXT */ ''", () => JSON.stringify(css));

  fs.mkdirSync(distDir, { recursive: true });
  const outFile = path.join(distDir, 'seasonal-touches-bundle.js');
  fs.writeFileSync(outFile, bundled, 'utf8');
  const kb = (Buffer.byteLength(bundled, 'utf8') / 1024).toFixed(1);
  console.log(`Built ${outFile} (${kb} KiB)`);
}

function syncThemePlugin() {
  const targetPluginDir = path.join(os.homedir(), '.gemini', 'config', 'plugins', 'otaru-blue-hour');
  const targetThemesDir = path.join(targetPluginDir, 'themes');
  const targetAssetsDir = path.join(targetPluginDir, 'assets');
  fs.mkdirSync(targetThemesDir, { recursive: true });
  fs.mkdirSync(targetAssetsDir, { recursive: true });

  fs.copyFileSync(path.join(themesDir, 'plugin.json'), path.join(targetPluginDir, 'plugin.json'));
  const desiredThemes = new Set(fs.readdirSync(themesDir).filter((f) => f.endsWith('.json') && f !== 'plugin.json'));
  for (const f of fs.readdirSync(targetThemesDir)) {
    if (f.endsWith('.json') && !desiredThemes.has(f)) {
      fs.unlinkSync(path.join(targetThemesDir, f));
    }
  }
  for (const f of desiredThemes) {
    fs.copyFileSync(path.join(themesDir, f), path.join(targetThemesDir, f));
  }
  const srcAssets = path.join(themesDir, 'assets');
  if (fs.existsSync(srcAssets)) {
    const desiredAssets = new Set(fs.readdirSync(srcAssets));
    for (const f of fs.readdirSync(targetAssetsDir)) {
      const fullTarget = path.join(targetAssetsDir, f);
      if (!desiredAssets.has(f)) {
        fs.rmSync(fullTarget, { recursive: true, force: true });
      }
    }
    for (const f of desiredAssets) {
      fs.copyFileSync(path.join(srcAssets, f), path.join(targetAssetsDir, f));
    }
  }
  console.log(`Synced native theme plugin -> ${targetPluginDir}`);
}

buildBundle();
if (process.argv.includes('--sync-theme')) {
  syncThemePlugin();
}

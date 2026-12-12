// Bundles src/ into the single plugin script the Pebble app loads (pbw/plugin.js).
import { build } from 'esbuild';

await build({
  entryPoints: ['src/index.js'],
  bundle: true,
  format: 'iife',
  target: 'es2017',
  outfile: 'pbw/plugin.js',
  banner: { js: '// Built from src/ by scripts/build.mjs. Edit the sources, not this file.' },
  logLevel: 'info',
});

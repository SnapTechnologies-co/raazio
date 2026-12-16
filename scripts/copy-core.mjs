// Copies the core component into the site folder so the landing page uses the latest build.
import { copyFileSync } from 'node:fs';
copyFileSync(new URL('../packages/core/src/raazio.js', import.meta.url), new URL('../site/raazio.js', import.meta.url));
console.log('Copied raazio.js into site/');

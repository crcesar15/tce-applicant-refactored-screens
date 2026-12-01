import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const projectRoot = fileURLToPath(new URL('../', import.meta.url));
export const plgRoot = resolve(process.env.PLG_PATH || '/var/www/html/processmaker/packages/package-plg');
export const pmRoot = resolve(process.env.PM_PATH || '/var/www/html/processmaker');
export const plgSource = resolve(plgRoot, 'resources/js');
export const plgRequire = createRequire(resolve(plgRoot, 'package.json'));
export const pmRequire = createRequire(resolve(pmRoot, 'package.json'));

export function dependency(name) {
  for (const lookup of [plgRequire, pmRequire]) {
    try {
      return lookup.resolve(name);
    } catch (error) {
      if (error.code !== 'MODULE_NOT_FOUND') throw error;
    }
  }
  throw new Error(`No se encontró ${name}. Comprueba PLG_PATH y que esa instalación tenga sus dependencias de Node.`);
}

export function plgVersion() {
  const manifest = resolve(plgRoot, 'package.json');
  if (!existsSync(manifest)) throw new Error(`No se encontró package-plg en ${plgRoot}. Define PLG_PATH.`);
  const { version } = JSON.parse(readFileSync(manifest, 'utf8'));
  let revision;
  try {
    revision = execFileSync('git', ['-C', plgRoot, 'rev-parse', '--short', 'HEAD'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    revision = null;
  }
  return { version, revision };
}

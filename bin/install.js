#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const packageRoot = path.resolve(__dirname, '..');
const manifestPath = path.join(packageRoot, 'pet.json');

function fail(message) {
  console.error(`JokeBear-CodexPet install failed: ${message}`);
  process.exitCode = 1;
}

try {
  if (!fs.existsSync(manifestPath)) {
    throw new Error('pet.json is missing from the GitHub package');
  }

  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (manifest.spriteVersionNumber !== 2) {
    throw new Error('pet.json must declare spriteVersionNumber: 2');
  }
  if (!manifest.id || !/^[a-z0-9][a-z0-9-]*$/.test(manifest.id)) {
    throw new Error('pet.json has an invalid pet id');
  }

  const spriteRelativePath = manifest.spritesheetPath || 'spritesheet.webp';
  const spritePath = path.resolve(packageRoot, spriteRelativePath);
  if (!spritePath.startsWith(`${packageRoot}${path.sep}`)) {
    throw new Error('spritesheetPath must stay inside the GitHub package');
  }
  if (!fs.existsSync(spritePath)) {
    throw new Error(`spritesheet is missing: ${spriteRelativePath}`);
  }

  const codexHome = path.resolve(process.env.CODEX_HOME || path.join(os.homedir(), '.codex'));
  const installDir = path.join(codexHome, 'pets', manifest.id);
  fs.mkdirSync(installDir, { recursive: true });
  fs.copyFileSync(manifestPath, path.join(installDir, 'pet.json'));
  fs.copyFileSync(spritePath, path.join(installDir, path.basename(spriteRelativePath)));

  console.log(`Installed ${manifest.displayName || manifest.id} to ${installDir}`);
  console.log('Open Codex → Settings → Appearance → Pets to select it.');
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}

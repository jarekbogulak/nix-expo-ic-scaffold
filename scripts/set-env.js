// scripts/set-env.js
//
// Replaces the previous approach of reading from .dfx canister_ids.json.
// This script reads the "DFX CANISTER ENVIRONMENT VARIABLES" section from
// .env, prefixes all variable names with EXPO_PUBLIC_, and appends
// (or updates) the transformed block at the end of mobile/.env.

const fs = require('fs');
const path = require('path');

const repoRoot = path.join(__dirname, '..');
const sourceEnvPath = path.join(repoRoot, '.env');
const mobileEnvPath = path.join(repoRoot, 'mobile', '.env');

const DFX_START = '# DFX CANISTER ENVIRONMENT VARIABLES';
const DFX_END = '# END DFX CANISTER ENVIRONMENT VARIABLES';
const GENERATED_START = '# BEGIN AUTO-GENERATED FROM DFX CANISTER ENVIRONMENT VARIABLES';
const GENERATED_END = '# END AUTO-GENERATED FROM DFX CANISTER ENVIRONMENT VARIABLES';

if (!fs.existsSync(sourceEnvPath)) {
  console.error(`Could not find source env file: ${sourceEnvPath}`);
  process.exit(1);
}

const sourceEnv = fs.readFileSync(sourceEnvPath, 'utf8');
const lines = sourceEnv.split(/\r?\n/);

// Extract the DFX section
let inSection = false;
const sectionLines = [];
for (const line of lines) {
  if (line.trim().startsWith(DFX_START)) {
    inSection = true;
    continue; // skip the header line itself
  }
  if (line.trim().startsWith(DFX_END)) {
    break; // stop after reaching the end marker
  }
  if (inSection) {
    sectionLines.push(line);
  }
}

if (sectionLines.length === 0) {
  console.error('Could not find the DFX CANISTER ENVIRONMENT VARIABLES section in .env');
  process.exit(1);
}

// Transform variable assignments into Expo-visible vars.
// - CANISTER_ID_<NAME>=...  -> EXPO_PUBLIC_<NAME>_CANISTER_ID=...
// - DFX_NETWORK=...         -> EXPO_PUBLIC_DFX_NETWORK=...
// - Also carry through DFX_VERSION for debugging as EXPO_PUBLIC_DFX_VERSION
// Keep values and quoting intact.
const transformed = [];
let expoNetwork = null;
for (const rawLine of sectionLines) {
  const line = rawLine.trim();
  if (!line || line.startsWith('#')) continue;

  const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
  if (!match) continue;

  const [, key, value] = match;

  // Map CANISTER_ID_SOMETHING => EXPO_PUBLIC_SOMETHING_CANISTER_ID
  const canisterMatch = key.match(/^CANISTER_ID_(.+)$/);
  if (canisterMatch) {
    const name = canisterMatch[1];
    transformed.push(`EXPO_PUBLIC_${name}_CANISTER_ID=${value}`);
    continue;
  }

  // DFX_NETWORK -> EXPO_PUBLIC_DFX_NETWORK
  if (key === 'DFX_NETWORK') {
    expoNetwork = value.replace(/^['"]|['"]$/g, ''); // unquote for host logic below
    transformed.push(`EXPO_PUBLIC_${key}=${value}`);
    continue;
  }

  // DFX_VERSION -> EXPO_PUBLIC_DFX_VERSION (optional, helpful for diagnostics)
  if (key === 'DFX_VERSION') {
    transformed.push(`EXPO_PUBLIC_${key}=${value}`);
    continue;
  }
}

// Add EXPO_PUBLIC_IC_HOST derived from network if not already present in local env
if (expoNetwork) {
  const host = expoNetwork === 'local' ? 'http://localhost:4943' : 'https://ic0.app';
  transformed.push(`EXPO_PUBLIC_IC_HOST=${host}`);
}

if (transformed.length === 0) {
  console.error('No assignable variables found in the DFX section to transform.');
  process.exit(1);
}

// Ensure mobile/.env exists and read it
let mobileEnv = '';
if (fs.existsSync(mobileEnvPath)) {
  mobileEnv = fs.readFileSync(mobileEnvPath, 'utf8');
}

// Remove any previously generated block
const startIdx = mobileEnv.indexOf(GENERATED_START);
const endIdx = mobileEnv.indexOf(GENERATED_END);
if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
  const before = mobileEnv.slice(0, startIdx).replace(/\n+$/, '\n');
  const after = mobileEnv.slice(endIdx + GENERATED_END.length).replace(/^\n+/, '');
  mobileEnv = before + after;
}

// Prepare the new generated block
const generatedBlock = [
  GENERATED_START,
  ...transformed,
  GENERATED_END,
  ''
].join('\n');

// Append the generated block at the end (with a separating newline if needed)
let output = mobileEnv;
if (output && !output.endsWith('\n')) output += '\n';
output += generatedBlock;

fs.writeFileSync(mobileEnvPath, output);

console.log(`\n🎉 Updated ${path.relative(repoRoot, mobileEnvPath)} with Expo-ready DFX env vars:`);
for (const line of transformed) {
  const [k, v] = line.split('=');
  console.log(`  - ${k}=${v}`);
}

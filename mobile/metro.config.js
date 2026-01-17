const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

config.resolver.sourceExts.push('cjs');
config.watchFolders = [
  path.resolve(__dirname, '../src/declarations'),
  path.resolve(__dirname, '../src'),
];
config.resolver.nodeModulesPaths = [
  path.resolve(__dirname, 'node_modules'),
  path.resolve(__dirname, '../node_modules'),
];
config.resolver.alias = {
  '@declarations': path.resolve(__dirname, '../src/declarations'),
  '@': path.resolve(__dirname, 'src'),
};
config.resolver.assetExts.push('wasm');

module.exports = config;

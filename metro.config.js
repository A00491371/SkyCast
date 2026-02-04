const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

const { resolver } = config;

// Add 'wasm' to assetExts so it's treated as a static file
if (!resolver.assetExts.includes('wasm')) {
    resolver.assetExts.push('wasm');
}

// Ensure 'wasm' is NOT in sourceExts (preventing it from being parsed as JS)
resolver.sourceExts = resolver.sourceExts.filter((ext) => ext !== 'wasm');

module.exports = config;

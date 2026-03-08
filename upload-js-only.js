#!/usr/bin/env node
import { uploadExtension } from './src/services/r2-config.service.js';
import { readFileSync } from 'fs';

const shopId = 'evershop-default';
const extensionPath = '/tmp/chatbot-js-only.tar.gz';

console.log(`\n📦 Uploading JS-ONLY chatbot extension to R2...`);
console.log(`   (Excludes .d.ts and .map files)\n`);

try {
  const extensionBuffer = readFileSync(extensionPath);
  console.log(`✅ JS-only package loaded: ${(extensionBuffer.length / 1024).toFixed(2)} KB`);

  const result = await uploadExtension(shopId, 'chatbot', extensionBuffer, 10, true);

  console.log('\n✅ Upload successful!');
  console.log(`   Checksum: ${result.checksum}`);
  console.log(`\n📊 Package comparison:`);
  console.log(`   - Original: 317 KB (with docs/tests)`);
  console.log(`   - Clean:    132 KB (without docs/tests)`);
  console.log(`   - JS-only:   44 KB (only .js files) ← Current`);
} catch (error) {
  console.error('\n❌ Failed:', error.message);
  process.exit(1);
}

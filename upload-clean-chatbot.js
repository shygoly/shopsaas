#!/usr/bin/env node
import { uploadExtension } from './src/services/r2-config.service.js';
import { readFileSync } from 'fs';

const shopId = 'evershop-default';
const extensionPath = '/tmp/chatbot-clean.tar.gz';

console.log(`\n📦 Uploading CLEAN chatbot extension to R2...`);
try {
  const extensionBuffer = readFileSync(extensionPath);
  console.log(`✅ Clean extension loaded (${(extensionBuffer.length / 1024).toFixed(2)} KB)`);

  const result = await uploadExtension(shopId, 'chatbot', extensionBuffer, 10, true);

  console.log('\n✅ Upload successful!');
  console.log(`   Checksum: ${result.checksum}`);
} catch (error) {
  console.error('\n❌ Failed:', error.message);
  process.exit(1);
}

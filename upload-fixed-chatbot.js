#!/usr/bin/env node
/**
 * Upload fixed chatbot extension to R2
 */

import { uploadExtension } from './src/services/r2-config.service.js';
import { readFileSync } from 'fs';

const shopId = 'evershop-default';
const extensionPath = '/tmp/chatbot-fixed.tar.gz';

console.log(`\n📦 Uploading fixed chatbot extension to R2...`);
console.log(`   Shop ID: ${shopId}`);
console.log(`   Extension: ${extensionPath}\n`);

try {
  // Read the extension file
  const extensionBuffer = readFileSync(extensionPath);
  console.log(`✅ Extension file loaded (${(extensionBuffer.length / 1024).toFixed(2)} KB)`);

  // Upload to R2
  const result = await uploadExtension(
    shopId,
    'chatbot',          // extension name
    extensionBuffer,
    10,                 // priority
    true                // enabled
  );

  console.log('\n✅ Upload successful!');
  console.log('📄 Extension details:');
  console.log(`   Name: ${result.name}`);
  console.log(`   Path: ${result.path}`);
  console.log(`   Checksum: ${result.checksum}`);
  console.log(`   Enabled: ${result.enabled}`);
  console.log(`   Priority: ${result.priority}`);

  console.log('\n🔄 Next steps:');
  console.log('   1. Restart EverShop app: flyctl machine restart 1859727f4d5d58 -a evershop-fly');
  console.log('   2. Monitor logs: flyctl logs -a evershop-fly');
  console.log('   3. Check for successful startup (no middleware errors)');

} catch (error) {
  console.error('\n❌ Upload failed:', error.message);
  if (error.stack) {
    console.error('\nStack trace:');
    console.error(error.stack);
  }
  process.exit(1);
}

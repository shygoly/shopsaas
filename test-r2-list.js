#!/usr/bin/env node
/**
 * Test script to list R2 contents for a shop
 */

import { getManifest, getShopPrefix, isConfigured } from './src/services/r2-config.service.js';
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';

// Check if R2 is configured
if (!isConfigured()) {
  console.error('❌ R2 is not configured. Please set environment variables:');
  console.error('   - R2_CONFIG_ENDPOINT');
  console.error('   - R2_CONFIG_ACCESS_KEY_ID');
  console.error('   - R2_CONFIG_SECRET_ACCESS_KEY');
  process.exit(1);
}

const shopId = process.argv[2] || 'evershop-default';
const prefix = getShopPrefix(shopId);

console.log(`\n📦 Checking R2 for shop: ${shopId}`);
console.log(`   Prefix: ${prefix}\n`);

// Create S3 client
const s3Client = new S3Client({
  region: process.env.R2_CONFIG_REGION || 'auto',
  endpoint: process.env.R2_CONFIG_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.R2_CONFIG_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_CONFIG_SECRET_ACCESS_KEY,
  },
});

try {
  // List all objects
  const listCommand = new ListObjectsV2Command({
    Bucket: process.env.R2_CONFIG_BUCKET || 'shopsaas-configs',
    Prefix: prefix,
  });

  const listResponse = await s3Client.send(listCommand);
  const objects = listResponse.Contents || [];

  console.log(`📁 Objects in R2 (${objects.length} items):\n`);

  objects.forEach(obj => {
    const size = (obj.Size / 1024).toFixed(2);
    console.log(`   - ${obj.Key}`);
    console.log(`     Size: ${size} KB | Modified: ${obj.LastModified.toISOString()}`);
  });

  // Get manifest
  console.log(`\n📄 Fetching manifest.json...`);
  const manifest = await getManifest(shopId);

  console.log('\n🔧 Manifest content:');
  console.log(JSON.stringify(manifest, null, 2));

  // Check specific files
  console.log('\n✅ Summary:');
  console.log(`   Themes: ${manifest.themes?.length || 0}`);
  console.log(`   Extensions: ${manifest.extensions?.length || 0}`);

  if (manifest.extensions && manifest.extensions.length > 0) {
    console.log('\n📦 Extensions:');
    manifest.extensions.forEach(ext => {
      console.log(`   - ${ext.name}`);
      console.log(`     Enabled: ${ext.enabled}`);
      console.log(`     Priority: ${ext.priority}`);
      console.log(`     Path: ${ext.path}`);
      console.log(`     Checksum: ${ext.checksum.substring(0, 30)}...`);
    });
  }

} catch (error) {
  console.error('\n❌ Error:', error.message);
  if (error.$metadata) {
    console.error('   HTTP Status:', error.$metadata.httpStatusCode);
  }
  process.exit(1);
}

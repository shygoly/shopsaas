/**
 * R2 Configuration Service
 * 管理用户自定义配置（主题、插件）在 Cloudflare R2 的存储
 */

import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command, HeadObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'crypto';
import { Readable } from 'stream';

// R2 配置 bucket（独立于媒体文件 bucket）
const CONFIG_BUCKET = process.env.R2_CONFIG_BUCKET || 'shopsaas-configs';

// S3 客户端（复用 R2 凭证）
let s3Client = null;

function getS3Client() {
  if (!s3Client) {
    const endpoint = process.env.R2_CONFIG_ENDPOINT || process.env.AWS_ENDPOINT_URL_S3;
    const accessKeyId = process.env.R2_CONFIG_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_CONFIG_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY;

    if (!endpoint || !accessKeyId || !secretAccessKey) {
      throw new Error('R2 configuration not complete: missing endpoint or credentials');
    }

    s3Client = new S3Client({
      region: process.env.R2_CONFIG_REGION || 'auto',
      endpoint,
      forcePathStyle: true,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }
  return s3Client;
}

/**
 * 生成 shop 的 R2 配置前缀
 */
export function getShopPrefix(shopId) {
  return `shop-${shopId}`;
}

/**
 * 计算内容的 SHA256 校验和
 */
function calculateChecksum(buffer) {
  return 'sha256:' + crypto.createHash('sha256').update(buffer).digest('hex');
}

/**
 * 获取 shop 的 manifest
 */
export async function getManifest(shopId) {
  const prefix = getShopPrefix(shopId);
  const key = `${prefix}/manifest.json`;

  try {
    const client = getS3Client();
    const command = new GetObjectCommand({
      Bucket: CONFIG_BUCKET,
      Key: key,
    });

    const response = await client.send(command);
    const bodyString = await streamToString(response.Body);
    return JSON.parse(bodyString);
  } catch (error) {
    if (error.name === 'NoSuchKey' || error.$metadata?.httpStatusCode === 404) {
      // 返回空的 manifest
      return {
        version: '1.0',
        lastModified: new Date().toISOString(),
        config: null,
        themes: [],
        extensions: [],
      };
    }
    throw error;
  }
}

/**
 * 更新 shop 的 manifest
 */
export async function updateManifest(shopId, manifest) {
  const prefix = getShopPrefix(shopId);
  const key = `${prefix}/manifest.json`;

  const updatedManifest = {
    ...manifest,
    lastModified: new Date().toISOString(),
  };

  const client = getS3Client();
  const command = new PutObjectCommand({
    Bucket: CONFIG_BUCKET,
    Key: key,
    Body: JSON.stringify(updatedManifest, null, 2),
    ContentType: 'application/json',
  });

  await client.send(command);
  return updatedManifest;
}

/**
 * 上传主题包
 * @param {number} shopId - Shop ID
 * @param {string} themeName - 主题名称
 * @param {Buffer} themeBuffer - 已编译的主题包 (tar.gz)
 * @param {boolean} enabled - 是否启用
 */
export async function uploadTheme(shopId, themeName, themeBuffer, enabled = true) {
  const prefix = getShopPrefix(shopId);
  const key = `${prefix}/themes/${themeName}.tar.gz`;
  const checksum = calculateChecksum(themeBuffer);

  const client = getS3Client();

  // 上传主题包
  const uploadCommand = new PutObjectCommand({
    Bucket: CONFIG_BUCKET,
    Key: key,
    Body: themeBuffer,
    ContentType: 'application/gzip',
  });
  await client.send(uploadCommand);

  // 更新 manifest
  const manifest = await getManifest(shopId);

  // 移除旧的同名主题
  manifest.themes = (manifest.themes || []).filter(t => t.name !== themeName);

  // 添加新主题
  manifest.themes.push({
    name: themeName,
    path: `themes/${themeName}.tar.gz`,
    checksum,
    enabled,
    uploadedAt: new Date().toISOString(),
  });

  await updateManifest(shopId, manifest);

  return {
    name: themeName,
    path: key,
    checksum,
    enabled,
  };
}

/**
 * 删除主题
 */
export async function deleteTheme(shopId, themeName) {
  const prefix = getShopPrefix(shopId);
  const key = `${prefix}/themes/${themeName}.tar.gz`;

  const client = getS3Client();

  // 删除主题文件
  try {
    const deleteCommand = new DeleteObjectCommand({
      Bucket: CONFIG_BUCKET,
      Key: key,
    });
    await client.send(deleteCommand);
  } catch (error) {
    // 文件不存在也算成功
    if (error.name !== 'NoSuchKey') {
      throw error;
    }
  }

  // 更新 manifest
  const manifest = await getManifest(shopId);
  manifest.themes = (manifest.themes || []).filter(t => t.name !== themeName);
  await updateManifest(shopId, manifest);

  return { success: true };
}

/**
 * 上传插件包
 * @param {number} shopId - Shop ID
 * @param {string} extensionName - 插件名称
 * @param {Buffer} extensionBuffer - 已编译的插件包 (tar.gz)
 * @param {number} priority - 优先级（数字越小越优先）
 * @param {boolean} enabled - 是否启用
 */
export async function uploadExtension(shopId, extensionName, extensionBuffer, priority = 100, enabled = true) {
  const prefix = getShopPrefix(shopId);
  const key = `${prefix}/extensions/${extensionName}.tar.gz`;
  const checksum = calculateChecksum(extensionBuffer);

  const client = getS3Client();

  // 上传插件包
  const uploadCommand = new PutObjectCommand({
    Bucket: CONFIG_BUCKET,
    Key: key,
    Body: extensionBuffer,
    ContentType: 'application/gzip',
  });
  await client.send(uploadCommand);

  // 更新 manifest
  const manifest = await getManifest(shopId);

  // 移除旧的同名插件
  manifest.extensions = (manifest.extensions || []).filter(e => e.name !== extensionName);

  // 添加新插件
  manifest.extensions.push({
    name: extensionName,
    path: `extensions/${extensionName}.tar.gz`,
    checksum,
    enabled,
    priority,
    uploadedAt: new Date().toISOString(),
  });

  // 按优先级排序
  manifest.extensions.sort((a, b) => (a.priority || 100) - (b.priority || 100));

  await updateManifest(shopId, manifest);

  return {
    name: extensionName,
    path: key,
    checksum,
    enabled,
    priority,
  };
}

/**
 * 删除插件
 */
export async function deleteExtension(shopId, extensionName) {
  const prefix = getShopPrefix(shopId);
  const key = `${prefix}/extensions/${extensionName}.tar.gz`;

  const client = getS3Client();

  // 删除插件文件
  try {
    const deleteCommand = new DeleteObjectCommand({
      Bucket: CONFIG_BUCKET,
      Key: key,
    });
    await client.send(deleteCommand);
  } catch (error) {
    if (error.name !== 'NoSuchKey') {
      throw error;
    }
  }

  // 更新 manifest
  const manifest = await getManifest(shopId);
  manifest.extensions = (manifest.extensions || []).filter(e => e.name !== extensionName);
  await updateManifest(shopId, manifest);

  return { success: true };
}

/**
 * 上传自定义配置
 * @param {number} shopId - Shop ID
 * @param {object} config - 配置对象
 */
export async function uploadConfig(shopId, config) {
  const prefix = getShopPrefix(shopId);
  const key = `${prefix}/config/custom.json`;
  const configBuffer = Buffer.from(JSON.stringify(config, null, 2));
  const checksum = calculateChecksum(configBuffer);

  const client = getS3Client();

  // 上传配置文件
  const uploadCommand = new PutObjectCommand({
    Bucket: CONFIG_BUCKET,
    Key: key,
    Body: configBuffer,
    ContentType: 'application/json',
  });
  await client.send(uploadCommand);

  // 更新 manifest
  const manifest = await getManifest(shopId);
  manifest.config = {
    enabled: true,
    path: 'config/custom.json',
    checksum,
    updatedAt: new Date().toISOString(),
  };
  await updateManifest(shopId, manifest);

  return {
    path: key,
    checksum,
  };
}

/**
 * 获取自定义配置
 */
export async function getConfig(shopId) {
  const prefix = getShopPrefix(shopId);
  const key = `${prefix}/config/custom.json`;

  try {
    const client = getS3Client();
    const command = new GetObjectCommand({
      Bucket: CONFIG_BUCKET,
      Key: key,
    });

    const response = await client.send(command);
    const bodyString = await streamToString(response.Body);
    return JSON.parse(bodyString);
  } catch (error) {
    if (error.name === 'NoSuchKey' || error.$metadata?.httpStatusCode === 404) {
      return null;
    }
    throw error;
  }
}

/**
 * 删除自定义配置
 */
export async function deleteConfig(shopId) {
  const prefix = getShopPrefix(shopId);
  const key = `${prefix}/config/custom.json`;

  const client = getS3Client();

  try {
    const deleteCommand = new DeleteObjectCommand({
      Bucket: CONFIG_BUCKET,
      Key: key,
    });
    await client.send(deleteCommand);
  } catch (error) {
    if (error.name !== 'NoSuchKey') {
      throw error;
    }
  }

  // 更新 manifest
  const manifest = await getManifest(shopId);
  manifest.config = null;
  await updateManifest(shopId, manifest);

  return { success: true };
}

/**
 * 启用/禁用主题
 */
export async function setThemeEnabled(shopId, themeName, enabled) {
  const manifest = await getManifest(shopId);
  const theme = (manifest.themes || []).find(t => t.name === themeName);

  if (!theme) {
    throw new Error(`Theme not found: ${themeName}`);
  }

  theme.enabled = enabled;
  await updateManifest(shopId, manifest);

  return theme;
}

/**
 * 启用/禁用插件
 */
export async function setExtensionEnabled(shopId, extensionName, enabled) {
  const manifest = await getManifest(shopId);
  const extension = (manifest.extensions || []).find(e => e.name === extensionName);

  if (!extension) {
    throw new Error(`Extension not found: ${extensionName}`);
  }

  extension.enabled = enabled;
  await updateManifest(shopId, manifest);

  return extension;
}

/**
 * 初始化 shop 的 R2 配置目录
 */
export async function initializeShopConfig(shopId) {
  const manifest = {
    version: '1.0',
    lastModified: new Date().toISOString(),
    shopId,
    config: null,
    themes: [],
    extensions: [],
  };

  await updateManifest(shopId, manifest);
  return manifest;
}

/**
 * 删除 shop 的所有配置（用于 shop 删除时）
 */
export async function deleteShopConfig(shopId) {
  const prefix = getShopPrefix(shopId);
  const client = getS3Client();

  // 列出所有文件
  const listCommand = new ListObjectsV2Command({
    Bucket: CONFIG_BUCKET,
    Prefix: prefix,
  });

  const listResponse = await client.send(listCommand);
  const objects = listResponse.Contents || [];

  // 删除所有文件
  for (const obj of objects) {
    const deleteCommand = new DeleteObjectCommand({
      Bucket: CONFIG_BUCKET,
      Key: obj.Key,
    });
    await client.send(deleteCommand);
  }

  return { deleted: objects.length };
}

/**
 * 检查 R2 配置服务是否可用
 */
export function isConfigured() {
  const endpoint = process.env.R2_CONFIG_ENDPOINT || process.env.AWS_ENDPOINT_URL_S3;
  const accessKeyId = process.env.R2_CONFIG_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_CONFIG_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY;

  return !!(endpoint && accessKeyId && secretAccessKey);
}

/**
 * 辅助函数：将 ReadableStream 转换为字符串
 */
async function streamToString(stream) {
  if (stream instanceof Readable) {
    const chunks = [];
    for await (const chunk of stream) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks).toString('utf-8');
  }

  // Web Streams API
  const reader = stream.getReader();
  const chunks = [];

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
  }

  return Buffer.concat(chunks).toString('utf-8');
}

export default {
  getShopPrefix,
  getManifest,
  updateManifest,
  uploadTheme,
  deleteTheme,
  uploadExtension,
  deleteExtension,
  uploadConfig,
  getConfig,
  deleteConfig,
  setThemeEnabled,
  setExtensionEnabled,
  initializeShopConfig,
  deleteShopConfig,
  isConfigured,
};

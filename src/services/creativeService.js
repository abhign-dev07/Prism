import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config/index.js';

const IMAGE_MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

/**
 * Inspect a media asset. Uses a vision-capable LLM provider when configured;
 * otherwise returns metadata-only inspection and explicitly states that visual
 * inspection was not performed.
 */
export async function inspectCreativeAsset(asset) {
  if (!asset || !asset.filePath) {
    return {
      inspected: false,
      mode: 'unavailable',
      reason: 'Missing asset filePath',
      attributes: null,
    };
  }

  const ext = path.extname(asset.filePath).toLowerCase();
  const isImage = Boolean(IMAGE_MIME[ext]);
  const { provider, apiKey, model, baseUrl } = config.llm;

  if (!isImage) {
    return {
      inspected: false,
      mode: 'metadata_only',
      fileName: asset.fileName,
      type: asset.type || 'video',
      reason: 'Video/non-image asset: frame-level visual inspection requires external media decoding.',
      attributes: null,
    };
  }

  if (provider === 'mock' || !apiKey || !fs.existsSync(asset.filePath)) {
    return {
      inspected: false,
      mode: 'metadata_only',
      fileName: asset.fileName,
      type: 'image',
      reason:
        provider === 'mock' || !apiKey
          ? 'Vision provider not configured (LLM_PROVIDER=mock or missing LLM_API_KEY); visual inspection not performed.'
          : 'Asset file not found on disk.',
      attributes: null,
    };
  }

  const base64 = fs.readFileSync(asset.filePath).toString('base64');
  const mimeType = IMAGE_MIME[ext];
  const prompt =
    'Extract creative attributes as JSON with keys: messaging, format, visual_theme, cta, audience_appeal. Base observations strictly on the image.';

  if (provider === 'openai') {
    const url = `${baseUrl || 'https://api.openai.com/v1'}/chat/completions`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } },
            ],
          },
        ],
        max_tokens: 400,
      }),
    });
    if (!res.ok) {
      throw new Error(`OpenAI vision error (${res.status})`);
    }
    const data = await res.json();
    return {
      inspected: true,
      mode: 'vision_openai',
      fileName: asset.fileName,
      type: 'image',
      attributes: data.choices?.[0]?.message?.content || null,
    };
  }

  return {
    inspected: false,
    mode: 'metadata_only',
    fileName: asset.fileName,
    type: 'image',
    reason: `Vision inspection not implemented for provider: ${provider}`,
    attributes: null,
  };
}


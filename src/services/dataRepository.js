import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config/index.js';
import {
  discoverDataSources,
  readCsvFile,
  readJsonFile,
  readSqliteDatabase,
} from './dataLoader.js';

let cachedDataset = null;

function classifyTableName(name) {
  const lower = name.toLowerCase();
  if (lower.includes('request')) return 'requests';
  if (lower.includes('brief') || lower.includes('client')) return 'briefs';
  if (lower.includes('experiment') || lower.includes('ab_test') || lower.includes('test')) return 'experiments';
  if (lower.includes('creative') || lower.includes('asset')) return 'creatives';
  if (lower.includes('market')) return 'markets';
  if (lower.includes('ad') && !lower.includes('lead')) return 'ads';
  if (lower.includes('campaign') || lower.includes('performance') || lower.includes('metric')) return 'performance';
  return 'other';
}

/**
 * Load and index all data from DATA_DIR. Uses in-memory cache unless forceReload is true.
 */
export function loadDataset({ dataDir = config.dataDir, forceReload = false } = {}) {
  if (cachedDataset && !forceReload && cachedDataset.dataDir === dataDir) {
    return cachedDataset;
  }

  const sources = discoverDataSources(dataDir);
  const dataset = {
    dataDir,
    loadedAt: new Date().toISOString(),
    requests: [],
    briefs: [],
    performance: [],
    ads: [],
    markets: [],
    creatives: [],
    experiments: [],
    otherTables: {},
    textDocuments: [],
    mediaAssets: [],
    parseErrors: [],
  };

  for (const csvPath of sources.csv) {
    try {
      const parsed = readCsvFile(csvPath);
      if (parsed.errors.length > 0) {
        dataset.parseErrors.push({ file: parsed.fileName, errors: parsed.errors });
      }
      const bucket = classifyTableName(parsed.fileName);
      if (bucket === 'other') {
        dataset.otherTables[parsed.fileName] = parsed.rows;
      } else {
        dataset[bucket].push(...parsed.rows);
      }
    } catch (err) {
      dataset.parseErrors.push({ file: path.basename(csvPath), error: err.message });
    }
  }

  for (const jsonPath of sources.json) {
    try {
      const parsed = readJsonFile(jsonPath);
      const bucket = classifyTableName(parsed.fileName);
      const rows = Array.isArray(parsed.data)
        ? parsed.data.map((item, idx) => ({
            ...item,
            _sourceFile: parsed.fileName,
            _sourceRow: idx + 1,
          }))
        : [{ ...parsed.data, _sourceFile: parsed.fileName, _sourceRow: 1 }];

      if (bucket === 'other') {
        dataset.otherTables[parsed.fileName] = rows;
      } else {
        dataset[bucket].push(...rows);
      }
    } catch (err) {
      dataset.parseErrors.push({ file: path.basename(jsonPath), error: err.message });
    }
  }

  for (const dbPath of sources.sqlite) {
    try {
      const parsed = readSqliteDatabase(dbPath);
      for (const [tableName, rows] of Object.entries(parsed.tables)) {
        const bucket = classifyTableName(tableName);
        if (bucket === 'other') {
          dataset.otherTables[`${parsed.fileName}:${tableName}`] = rows;
        } else {
          dataset[bucket].push(...rows);
        }
      }
    } catch (err) {
      dataset.parseErrors.push({ file: path.basename(dbPath), error: err.message });
    }
  }

  for (const textPath of sources.text) {
    try {
      const content = fs.readFileSync(textPath, 'utf8');
      dataset.textDocuments.push({
        fileName: path.basename(textPath),
        filePath: textPath,
        content,
      });
    } catch (err) {
      dataset.parseErrors.push({ file: path.basename(textPath), error: err.message });
    }
  }

  for (const mediaPath of sources.media) {
    const ext = path.extname(mediaPath).toLowerCase();
    const isVideo = ['.mp4', '.mov', '.webm', '.avi'].includes(ext);
    dataset.mediaAssets.push({
      fileName: path.basename(mediaPath),
      filePath: mediaPath,
      relativePath: path.relative(dataDir, mediaPath),
      type: isVideo ? 'video' : 'image',
      extension: ext,
    });
  }

  cachedDataset = dataset;
  return dataset;
}

export function clearDatasetCache() {
  cachedDataset = null;
}

function matchesField(record, keys, value) {
  if (value === undefined || value === null || value === '') return true;
  const target = String(value).toLowerCase();
  return keys.some((k) => record[k] !== undefined && String(record[k]).toLowerCase() === target);
}

export function getMarketingRequests(options = {}) {
  const ds = loadDataset(options);
  return ds.requests;
}

export function getClientBriefs({ clientId, ...options } = {}) {
  const ds = loadDataset(options);
  if (!clientId) return ds.briefs;
  return ds.briefs.filter((b) => matchesField(b, ['client_id', 'clientId', 'client', 'account_id'], clientId));
}

export function getCampaignPerformance({ clientId, campaignId, adId, market, ...options } = {}) {
  const ds = loadDataset(options);
  return ds.performance.filter(
    (row) =>
      matchesField(row, ['client_id', 'clientId', 'client'], clientId) &&
      matchesField(row, ['campaign_id', 'campaignId', 'campaign'], campaignId) &&
      matchesField(row, ['ad_id', 'adId', 'ad'], adId) &&
      matchesField(row, ['market', 'market_id', 'region', 'country'], market)
  );
}

export function getAdsAndMarkets({ clientId, campaignId, ...options } = {}) {
  const ds = loadDataset(options);
  const ads = ds.ads.filter(
    (row) =>
      matchesField(row, ['client_id', 'clientId', 'client'], clientId) &&
      matchesField(row, ['campaign_id', 'campaignId', 'campaign'], campaignId)
  );
  const markets = ds.markets.filter(
    (row) =>
      matchesField(row, ['client_id', 'clientId', 'client'], clientId) &&
      matchesField(row, ['campaign_id', 'campaignId', 'campaign'], campaignId)
  );
  return { ads, markets };
}

export function getCreatives({ creativeId, adId, campaignId, ...options } = {}) {
  const ds = loadDataset(options);
  const creatives = ds.creatives.filter(
    (row) =>
      matchesField(row, ['creative_id', 'creativeId', 'id'], creativeId) &&
      matchesField(row, ['ad_id', 'adId'], adId) &&
      matchesField(row, ['campaign_id', 'campaignId'], campaignId)
  );
  return {
    creatives,
    mediaAssets: ds.mediaAssets,
  };
}

export function getExperiments({ clientId, campaignId, experimentId, ...options } = {}) {
  const ds = loadDataset(options);
  return ds.experiments.filter(
    (row) =>
      matchesField(row, ['client_id', 'clientId', 'client'], clientId) &&
      matchesField(row, ['campaign_id', 'campaignId', 'campaign'], campaignId) &&
      matchesField(row, ['experiment_id', 'experimentId', 'id'], experimentId)
  );
}


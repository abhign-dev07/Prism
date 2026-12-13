import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '../..');

export const config = {
  port: Number(process.env.PORT || 3001),
  nodeEnv: process.env.NODE_ENV || 'development',
  rootDir: ROOT_DIR,
  dataDir: path.resolve(ROOT_DIR, process.env.DATA_DIR || './data'),
  outputDir: path.resolve(ROOT_DIR, process.env.OUTPUT_DIR || './output'),
  logsDir: path.resolve(ROOT_DIR, process.env.LOGS_DIR || './logs'),
  llm: {
    provider: (process.env.LLM_PROVIDER || 'mock').toLowerCase(),
    model: process.env.LLM_MODEL || 'gpt-4o-mini',
    apiKey: process.env.LLM_API_KEY || '',
    baseUrl: process.env.LLM_BASE_URL || '',
    temperature: Number(process.env.LLM_TEMPERATURE ?? 0.1),
    maxTokens: Number(process.env.LLM_MAX_TOKENS || 2048),
  },
};


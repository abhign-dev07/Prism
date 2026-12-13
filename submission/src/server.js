import { config } from './config/index.js';
import { createApp } from './app.js';

const app = createApp();

app.listen(config.port, () => {
  console.log(`PRISM backend listening on http://localhost:${config.port}`);
  console.log(`Data directory: ${config.dataDir}`);
  console.log(`LLM provider: ${config.llm.provider}`);
});


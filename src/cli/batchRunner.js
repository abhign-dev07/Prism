import { runBatchPipeline } from '../services/batchService.js';

async function main() {
  console.log('Starting PRISM Batch Runner...');
  const summary = await runBatchPipeline();
  console.log(`Processed ${summary.processedCount} requests.`);
  console.log(`Output CSV: ${summary.csvPath}`);
  console.log(`Log file: ${summary.logPath}`);
}

main().catch((err) => {
  console.error('Batch runner failed:', err);
  process.exit(1);
});


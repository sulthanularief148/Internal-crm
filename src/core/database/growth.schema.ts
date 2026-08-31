import { Pool } from 'mysql2/promise';
import { initCore } from './schema/01_core.schema';
import { initEnrichment } from './schema/02_enrichment.schema';
import { initScanner } from './schema/03_scanner.schema';
import { initReporting } from './schema/04_reporting.schema';
import { initOutreach } from './schema/05_outreach.schema';
import { initAi } from './schema/06_ai.schema';
import { initDelivery } from './schema/07_delivery.schema';

export async function initGrowthSchema(pool: Pool) {
  try {
    
    await initCore(pool);
    await initEnrichment(pool);
    await initScanner(pool);
    await initReporting(pool);
    await initOutreach(pool);
    await initAi(pool);
    await initDelivery(pool);

  } catch (error) {
    console.error('Error initializing Growth schema:', error);
    throw error;
  }
}

import { buildContentBrief, learnWithJeevanProfile } from '../src/youtube/index.mjs';
import { recommendApisFromRows } from '../src/api/v2.mjs';
import { evaluateOpportunity } from '../src/product/index.mjs';
import { architectureRecommendation } from '../src/router.mjs';

const requirement = 'Build a product that helps creators identify promising YouTube topics using public research and safe API discovery.';
const output = {
  architecture: architectureRecommendation(requirement),
  youtube: buildContentBrief({ topic: 'Evidence-backed topic discovery', creator: learnWithJeevanProfile(), sources: [{ claim: 'problem evidence', source: 'fixture:creator-interview-1', status: 'unknown' }] }),
  api: recommendApisFromRows([{ id: 1, name: 'Example research API', description: 'video topic search', docs_url: 'https://example.test/docs', auth: 'apiKey', verification_status: 'catalog' }], { query: 'video topic search', commercial_use: 'must allow commercial use' }),
  product: evaluateOpportunity({ problemStatement: 'Creators need a defensible way to choose topics.', targetCustomer: 'technical creators', evidence: [{ claim: 'problem evidence', source: 'fixture:interview-1', status: 'unknown' }, { claim: 'customer evidence', source: 'fixture:interview-1', status: 'unknown' }, { claim: 'alternative evidence', source: 'fixture:market-scan-1', status: 'unknown' }], mvpScope: ['research brief', 'evidence ledger', 'approval-gated recommendations'] }),
};
console.log(JSON.stringify(output, null, 2));

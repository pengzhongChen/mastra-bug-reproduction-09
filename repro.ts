import { mastra } from './src/mastra';
import { approvalsWorkflow, calls } from './src/mastra/workflows/dotted-approvals';

const RUN_ID = process.env.RUN_ID ?? 'dot-1';

await (await approvalsWorkflow.createRun({ runId: RUN_ID })).start({ inputData: { n: 1 } });

const store = (await mastra.getStorage()!.getStore('workflows')) as any;
const before = await store.loadWorkflowSnapshot({ workflowName: 'dotted-approvals', runId: RUN_ID });
console.log('paths before  =', JSON.stringify(before?.suspendedPaths));
console.log('labels before =', JSON.stringify(before?.resumeLabels));

// `step` names the arm whose id is literally `a.b`. The string form is split on `.`,
// so the framework resolves the target as `a` followed by a nested path segment `b`.
const result = await (await approvalsWorkflow.createRun({ runId: RUN_ID })).resume({
  step: 'a.b',
  resumeData: { who: 'ALICE' },
});

const after = await store.loadWorkflowSnapshot({ workflowName: 'dotted-approvals', runId: RUN_ID });

console.log('core version  =', (await import('@mastra/core/package.json', { with: { type: 'json' } })).default.version);
console.log('resume status =', result.status, '(no error thrown)');
console.log('calls         =', JSON.stringify(calls));
console.log('paths after   =', JSON.stringify(after?.suspendedPaths));
console.log('a status      =', after?.context?.a?.status, JSON.stringify(after?.context?.a?.resumePayload));
console.log('a.b status    =', after?.context?.['a.b']?.status, JSON.stringify(after?.context?.['a.b']?.resumePayload));

process.exit(0);

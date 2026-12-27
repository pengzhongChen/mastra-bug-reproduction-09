import { Mastra } from '@mastra/core';
import { InMemoryStore } from '@mastra/core/storage';
import { approvalsWorkflow } from './workflows/dotted-approvals';

export const mastra = new Mastra({
  workflows: { 'dotted-approvals': approvalsWorkflow },
  storage: new InMemoryStore(),
});

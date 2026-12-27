import { createWorkflow, createStep } from '@mastra/core/workflows';
import { z } from 'zod';

const ioSchema = z.object({ n: z.number() });

/** Every step invocation, in call order, so the delivery target is visible. */
export const calls: string[] = [];

const approval = (id: string) =>
  createStep({
    id,
    inputSchema: ioSchema,
    outputSchema: z.object({ who: z.string() }),
    suspendSchema: z.object({ id: z.string() }),
    resumeSchema: z.object({ who: z.string() }),
    execute: async ({ resumeData, suspend }) => {
      if (!resumeData) {
        calls.push(`${id}:suspend`);
        await suspend({ id }, { resumeLabel: `approve-${id}` });
        return { who: 'none' };
      }
      calls.push(`${id}<-${resumeData.who}`);
      return { who: resumeData.who };
    },
  });

/**
 * Three arms that all suspend. One arm's id contains a dot (`a.b`), which is a plain string
 * as far as `createStep` is concerned; a sibling arm is named `a`.
 */
export const approvalsWorkflow = createWorkflow({
  id: 'dotted-approvals',
  inputSchema: ioSchema,
  outputSchema: z.any(),
})
  .parallel([approval('a'), approval('a.b'), approval('c')])
  .commit();

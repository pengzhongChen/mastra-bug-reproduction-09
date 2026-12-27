# `resume({ step })` with a dotted step id delivers the resume data to a different step, with no error

`npm install && npm run repro`

No API keys, LLM provider, database or Docker services are needed; the reproduction uses `InMemoryStore`.

## What it does

1. A `.parallel()` block suspends three arms, named `a`, `a.b` and `c`, each with its own resume label.
   `a.b` is an ordinary step id: `createStep` takes any string.
2. The reproduction calls `resume({ step: 'a.b', resumeData: { who: 'ALICE' } })` — the arm whose
   id is literally `a.b`.
3. It reads the snapshot afterwards.

## Expected output

```
paths before  = {"a":[0,0],"a.b":[0,1],"c":[0,2]}
labels before = {"approve-a":{"stepId":"a"},"approve-a.b":{"stepId":"a.b"},"approve-c":{"stepId":"c"}}
core version  = 1.91.0
resume status = suspended (no error thrown)
calls         = ["a:suspend","a.b:suspend","c:suspend","a<-ALICE"]
paths after   = {"a.b":[0,1],"c":[0,2]}
a status      = success {"who":"ALICE"}
a.b status    = suspended undefined
```

## Why it is a bug

- `ALICE` reached arm `a`, not arm `a.b` — the step the caller named.
- Arm `a.b` is still suspended and received nothing.
- The call returned `suspended` with no error, so nothing reports that the resume went to another step.
- The same happens through a label: `resume({ label: 'approve-a.b' })` also delivers to `a`.

## Why it happens

`workflow.ts` splits a string `step` on `.` to build a nested path:

```ts
if (typeof stepParam === 'string') {
  newStepParam = stepParam.split('.');
}
```

so `'a.b'` becomes `['a', 'b']`. The only check that the target is suspended looks at
`steps[0]` — `a` — which is suspended, so it passes, and `a` is resumed.

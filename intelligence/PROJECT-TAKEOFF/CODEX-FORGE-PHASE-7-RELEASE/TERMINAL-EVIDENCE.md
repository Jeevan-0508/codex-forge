# Genuine execution evidence

Evidence was collected from the workspace and five fresh Codex sessions on 29 November 2026.

```text
Native skill discovery: 5 manifests discovered and validated
Fresh session: youtube-intelligence  -> youtube / yt-plan -> PASS WITH CONDITIONS
Fresh session: api-intelligence-v2  -> api -> 20 local candidates, 19 conditional, 1 rejected
Fresh session: product-intelligence -> product -> NEEDS EVIDENCE, 6 reusable components
Fresh session: intelligence-router   -> youtube, api, product/review routes -> side_effects []
Fresh session: intelligence-review   -> 17 focused checks passed, verdicts recorded

npm test                 19 passed, 0 failed
npm run verify:skills     5 manifests passed
npm run verify:ports      2 port checks passed
npm run demo              passed; deterministic JSON emitted
```

The fresh-session reports also recorded zero provider fetches, no credentials, no paid calls, no publishing, no destructive writes, and no workspace edits. The router caveat is reproducible: a generic “content strategy” phrase without a YouTube/video/channel keyword routes conservatively to review.

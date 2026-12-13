# HSK Duck — Free AI pilot v2 (unlimited test attempts)
## Required production configuration (one time)
1. Confirm the Cloudflare account is on **Workers Free**, not Workers Paid. Do not enable paid AI Gateway credits or upgrade. Cloudflare's 10,000 free neurons/day allowance is account-wide and resets at 00:00 UTC (07:00 ICT). On Workers Free, requests beyond the allowance fail. On Paid, excess use can be billed; the repository cannot verify the account's billing plan.
2. Pages project hsk > Settings > Bindings (Production): add Workers AI binding `AI`. Set Production variable `HSK_AI_FREE_ONLY=1` only after checking step 1. Redeploy.
3. GET /api/hsk-ai-free should return enabled:true and version free-feedback-v2. Sign in using the existing nonanonymous account, submit test writing and speech, verify repeated feedback requests and consecutive speech segments work. Check provider usage. No API key or D1 quota database is required.
## Behavior
- No app-level daily limits, total reservation cap, duplicate rejection, or once-per-attempt lock. Users may request feedback again and transcribe consecutive 60-second segments. Technical bounds per request, login, consent, input validation and prevention of simultaneous double-clicks remain.
- Provider free cap remains mandatory. On provider error 3036, show an explicit quota message. No paid fallback and no automatic retry. Disable HSK_AI_FREE_ONLY before changing billing plans.
- Feedback only. HSK3–6 writing; HSK7–9 questions 88–93; HSKK transcription. No official or estimated numeric grading of subjective answers until verified prompts, references and appropriate assessment are available.
- Text feedback is cached locally per account, but can be regenerated. Audio transcript is shown in the session. No raw answers/audio or quota metadata stored in D1 by this version. Provider data terms apply.
- Existing D1 schema is legacy and no longer used. Do not provision it for v2; no existing database data is deleted.
- Real deployment, free account status, model availability and mobile audio decoding still need verification.

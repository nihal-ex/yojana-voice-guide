<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (YojanaVaani)
- Scheme data lives in `src/data/schemes.json`; matching rules in `src/lib/schemes.ts` `evaluate()` with tests in `src/test/schemes.test.ts`. Why: one place for demo eligibility logic, never a guarantee.
- User state (profile, saved, checklist, chat) is kept in browser localStorage via `src/lib/store.ts` (`useSyncExternalStore`, server snapshot = defaults). Why: no accounts in the prototype; privacy notice promises data stays on device.
- AI chat and OCR go through server functions in `src/lib/assistant.functions.ts` → `ai.server.ts` (Lovable AI Gateway, structured JSON output). Every AI path has an offline demo fallback (`extractFromText` / `nextQuestion`, sample OCR result). Why: app must work when AI is unavailable.
- Voice uses browser Web Speech (recognition + speechSynthesis) in `src/components/speech.ts`. Why: no extra service; text input is the fallback.
- UI copy is Hindi-first (Devanagari); never ask for Aadhaar, bank, OTP or passwords.

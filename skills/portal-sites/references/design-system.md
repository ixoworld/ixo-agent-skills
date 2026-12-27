# A Site is the content of an Item

Derived from portal-ui, theme/palette.ts, theme/appFont.ts, theme/tokens.ts and components/Parts/icons.tsx. Check the current checkout before changing the baseline. For the host, use its existing ItemPage, TopBar, Sheet, Composer and SignButton. Inside the iframe reuse the managed renderer. Cross-origin frames do not inherit Portal CSS.

## Compose for the job

- One purpose and one primary action. Remove repeated navigation, greeting cards, totals that duplicate a heading and permanent instructions. Choose a familiar pattern such as a monthly report with chart and table. One title, a period or provenance line, sections divided by hairlines. Show units, dates and sample status. Keep colour secondary to text.
- Portal owns tabs, Back, Share, More, Close, approval, the Qi column and composer. Desktop starts at 993 px. Fit the remaining canvas beside Qi. On smaller screens Back returns to the same conversation. No duplicate rail, chat, floating agent, pop-up sign-in or fake approval. Use the host's sheet for host actions.
- Labels of one to three words, sentence case. Use Site, Space, Library, Qi, Approve. Keep addresses and protocol IDs out of ordinary labels. Translate EN and DE. Name the empty state, provide one useful action, Retry on failure and success only after confirmation.
- Static controls use monochrome fills. Accent is reserved for focus, selection, host annotation state and the host's real Approve action. A chart selection needs a non-colour indication and keyboard equivalent. Use ordered data and a table alternative. Reserve status colours for status.
- Use Inter when available, then system-ui, sans-serif. Tabular figures. A narrow canvas must reflow, even on desktop. No page-wide scrolling. Keep long German labels intact and allow wrapping between controls. Use visible focus, aria-pressed on toggles, labelled output and reduced motion. Never autofocus.

## Renderer token map

| CSS | Light | Dark | Portal role |
| --- | --- | --- | --- |
| --ixo-bg | #FFFFFF | #070707 | White / NeutralDark100 |
| --ixo-text | #111111 | #F3F3F3 | Neutral800 |
| --ixo-muted | #555555 | #A6A6A6 | Neutral700 |
| --ixo-line | #E4E4E4 | #202020 | Neutral400 hairline |
| --ixo-surface | #F1F1F1 | #171818 | Neutral200 selection surface |

Use 1 px rules, 8 px control radius, 8 px gaps, 16 px body and input text, 14 px supporting text. Desktop targets are 32 px toolbar, 40 px action, 52 px row. Phone targets are 44 px and rows 60 px. Use the host's icon helper for host work. Inline 16, desktop mark 18, phone mark 22, tab 24, illustration 48. Use words for missing icons. Site controls must not impersonate Qi. Theme is light or dark only. Reject arbitrary styles, fonts, CSS URLs and remote icons. Standalone uses the browser preference.

Check 320, 360, 375, 992 and 993 px plus a wide frame with Qi. Test alternate themes during an open session without reloading, losing chart selection or reauthorizing.

# Publisher outreach log

Sent from edamame.makers@gmail.com, signed "Ariel, Who Goes First?". Each batch's addresses and examples are in `outreach-batch-N.json`. Template: `scripts/outreach-drafts.ts` / `PUBLISHER_OUTREACH.md`.

## Current outreach controls

**2026-11-30: Ariel re-authorized the weekday batches.** The `publisher-outreach` scheduled task (Claude desktop, weekdays) may send one batch of 8 per weekday from edamame.makers@gmail.com when the rules below allow it (10 after three clean batches). Example links must be game pages Google may index (`isRuleIndexed` in src/lib/indexing-policy.ts), and the link request points to https://whogoesfirst.fun/, because publisher hubs are noindexed during the search recovery. The October 12 to November 30 runs stopped early because Chrome's first Gmail slot is hirschberg.ariel@gmail.com; the task now opens Gmail with `authuser=edamame.makers@gmail.com`. Their log entries are preserved on branch `wip/main-checkout-2026-11-30`. The four reviewed media drafts and the library-form draft remain unsent and outside this routine.

- Only use addresses the publisher publishes on its own site or rulebooks. Skip web-form-only and sales-only contacts (logged below as "form only").
- Never email the same publisher twice unless they replied asking for something.
- Any bounce, spam complaint or stop request pauses further sending until Ariel reviews it.
- Log every reply, correction request and earned link here.
- Before an authorized send, check the sender's mailbox across all folders, including Spam and Trash, so a moved thread cannot hide a reply or delivery failure.

## Batch 1: 2026-10-01 (8 sent, ~08:22–08:30 PT)
| Publisher | To | Rules | Status |
|---|---|---|---|
| Gamewright | jester@gamewright.com | 129 | sent |
| PlayMonster | playmonster@playmonster.com | 46 | sent |
| SimplyFun | customercare@simplyfun.com | 28 | sent |
| Winning Moves Games | wmoves@winning-moves.com | 22 | sent |
| Pandasaurus Games | support@pandasaurusgames.com | 15 | sent |
| Allplay | help@allplay.com | 14 | sent; auto-reply (3–4 business days) |
| Czech Games Edition | info@czechgames.com | 14 | sent |
| Repos Production | info@rprod.com | 14 | sent |

Form only or sales only, so skipped: Bicycle, Fantasy Flight, Hasbro, Mattel, Pegasus Spiele, AEG, Thames & Kosmos.

## Batch 2: 2026-12-02 (8 sent, 11:08–11:17 PT)
Sent by the `publisher-outreach` scheduled task under the 2026-11-30 controls. Example links are indexed game pages only; publishers with none got the "Every game, searchable" line. Details in `outreach-batch-2.json`.

| Publisher | To | Address source | Rules | Status |
|---|---|---|---|---|
| Schmidt Spiele | info@schmidtspiele.de | schmidtspiele.de/impressum.html | 14 | sent |
| AMIGO | info@amigo-spiele.de | amigo-spiele.de site footer | 8 | sent |
| dV Giochi | info@dvgames.com | dvgiochi.com/contatti/ (Servizio clienti) | 10 | sent |
| Board & Dice | contact@boardanddice.com | boardanddice.com/about/contact-us/ | 8 | sent |
| Renegade Game Studios | customerservice@renegadegames.com | renegadegamestudios.com/customer-service | 8 | sent; auto-acknowledgement Dec 2 |
| Helvetiq | info@helvetiq.ch | helvetiq.com/pages/contact | 7 | sent; human reply Dec 4 (polite thanks, no link or correction) |
| Looney Labs | thelab@looneylabs.com | looneylabs.com/contact-us | 7 | sent |
| dlp games | info@dlp-games.de | dlp-games.de site footer | 5 | sent |

Form only, skipped on 2026-12-02: Space Cowboys and Libellud (Asmodee forms), Lookout Games (contact form; only a webmaster address), Deep Print Games (contact form). Rio Grande, Queen and ThunderGryph were already logged as form only. Days of Wonder, Z-Man, HABA and Ravensburger block automated checks (403), so their contacts are still unverified.

## Candidate queue (largest first; verify each address before sending)
Z-Man Games, Days of Wonder, HABA, Ravensburger (check contact pages in the browser; likely Asmodee/web forms), Zoch (service@simba-dickie.com shown on zoch-verlag.com; its rules are split over three hubs), R&R Games, Gigamic, CMON, Portal Games, Matagot, Mindclash, then the rest of `PUBLISHER_OUTREACH.md`. ABACUSSPIELE, Eagle-Gryphon, IELLO and Blue Orange stay with the reviewed media drafts, outside this routine.

## Replies and results
- 2026-10-01 Allplay: automatic acknowledgement only.

Browser follow-up on October 1 Pacific verified the eight original outgoing threads in `edamame.makers@gmail.com`. Allplay's original message and automatic acknowledgement were in Trash; the acknowledgement estimates 3–4 business days and remains separate from a human response. Date-bounded searches across all folders found no Who Goes First delivery failure. This observation does not establish recipient reading or sender-level deliverability. The five reviewed next-wave drafts remain unsent.

- 2026-10-02 Claude scheduled `publisher-outreach` check (edamame.makers@gmail.com, all folders): no human reply, correction request, stop request or delivery failure from any Batch 1 publisher. Only Allplay's auto-acknowledgement. One unrelated bounce exists (CopySprig tool submission to support@ultimatefreetools.com, Oct 1), not part of publisher outreach. **No batch 2 sent:** the Claude desktop scheduled task `publisher-outreach` (weekday, eight emails) still exists, but "Current outreach controls" above says publisher-email batches are paused. Ariel needs to choose: keep the routine and update the controls, or disable the task.

## Reviewed next-wave research (2026-10-01; unsent)

Four recipient-specific media drafts and one separate ALA GameRT public-form draft are in [VERIFIED_OUTREACH.md](VERIFIED_OUTREACH.md), with official contact evidence and clean destination checks in [outreach-next-reviewed.json](outreach-next-reviewed.json). None was sent or submitted during this review. These do not change Batch 1's delivery history or the no-repeat rule. Review existing replies/bounces before any authorized next wave; partnerships remain secondary under [AUTOMATION.md](AUTOMATION.md).

Verified media candidates: ABACUSSPIELE, Eagle-Gryphon, IELLO and Blue Orange US. Rio Grande and Queen request contact forms; ThunderGryph's press form requires terms consent. Those are deferred outside the email routine. The old largest-first candidate list is a research inventory, not an instruction to send to a guessed address or a support/sales inbox.

- 2026-10-05 Claude scheduled `publisher-outreach` check (edamame.makers@gmail.com, all folders, last 6 days): still no human reply, correction, stop request or bounce from any Batch 1 publisher; the only bounce is the unrelated CopySprig one already noted. **No batch 2 sent** because the paused controls above are unchanged and Ariel has not answered the Oct 2 question. To resume, update "Current outreach controls" to allow the weekday batch. Otherwise, disable the `publisher-outreach` scheduled task.

- 2026-10-06 Claude scheduled `publisher-outreach` check (edamame.makers@gmail.com, all folders, last 7 days, by subject, bounce terms and the eight publisher domains): no change. No human reply, correction, stop request or publisher bounce; only Allplay's Oct 1 auto-acknowledgement (Allplay's 3–4 business-day window has now passed with no human reply) and the unrelated CopySprig bounce. **No batch 2 sent:** the paused controls are unchanged and Ariel's Oct 2 decision is still pending.

- 2026-10-12 Claude scheduled `publisher-outreach` run: **reply check not done**. Gmail `/mail/u/0/` in Chrome is now signed in as a different account, not edamame.makers@gmail.com, so the run stopped as instructed. Replies and bounces since Oct 6 have not been checked. **No batch 2 sent:** the paused controls are unchanged and Ariel's Oct 2 decision is still pending.

- 2026-10-14 Claude scheduled `publisher-outreach` run: **reply check not done again**. Gmail `/mail/u/0/` in Chrome is still the other account, not edamame.makers@gmail.com, so the run stopped as instructed. Replies and bounces since Oct 6 are still unchecked. **No batch 2 sent:** the paused controls are unchanged and Ariel's Oct 2 decision is still pending.

- 2026-10-15 Claude scheduled `publisher-outreach` run: **reply check not done (third run in a row)**. Gmail `/mail/u/0/` in Chrome is signed in as hirschberg.ariel@gmail.com, not edamame.makers@gmail.com, so the run stopped as instructed. Replies and bounces since Oct 6 remain unchecked. **No batch 2 sent:** the paused controls are unchanged and Ariel's Oct 2 decision is still pending.

- 2026-10-16 Claude scheduled `publisher-outreach` run: **reply check not done (fourth run in a row)**. Gmail `/mail/u/0/` in Chrome is still hirschberg.ariel@gmail.com, not edamame.makers@gmail.com, so the run stopped as instructed. Replies and bounces since Oct 6 remain unchecked. **No batch 2 sent:** the paused controls are unchanged and Ariel's Oct 2 decision is still pending.

- 2026-12-02 Claude scheduled `publisher-outreach` run (edamame.makers@gmail.com confirmed in the Gmail title; searched all folders for the subject, bounce terms and the eight Batch 1 domains): no human reply, correction, stop request or publisher bounce from Batch 1. Allplay's sent thread and auto-acknowledgement have aged out of Trash. The only bounce is still the unrelated CopySprig one. Controls allowed a batch, so **Batch 2 was sent** (table above).

- 2026-12-05 Claude scheduled `publisher-outreach` run (edamame.makers@gmail.com confirmed in the Gmail title; searched all folders, last 6–7 days, for the subject, bounce terms and the ten Batch 2 domains). **Helvetiq** (Halyna, Dec 4): short human reply thanking us and wishing the project well; no correction, no link promised, no question, so nothing to answer. **Renegade Game Studios** (Dec 2): automatic "we received your email" acknowledgement only. No reply yet from Schmidt Spiele, AMIGO, dV Giochi, Board & Dice, Looney Labs or dlp games. No bounce, spam complaint or stop request (the only bounce-search hits were unrelated Jest build notices). **No batch 3 sent:** today is Saturday and the controls allow weekday batches only. The Dec 3 and Dec 4 runs left no log entry or batch file, so batch 3 has not been sent yet; the next weekday run (Mon Dec 7) may send it from the candidate queue.

- 2026-12-12 (Sat) Claude scheduled `publisher-outreach` run, for the missed Fri Dec 11 slot. edamame.makers@gmail.com was confirmed in the Gmail title. It searched all folders over the last 12 days for the subject, bounce terms, mailer-daemon/postmaster and the Batch 2 domains. **Looney Labs** (Alison Frane, Customer & Sales Support, Dec 8): a friendly human reply ("Nifty site! Thanks for including us!"). They won't send individual updates, but they pointed to all their rulesheets at https://www.looneylabs.com/lit/type/rules. They also flagged Pyramid Arcade's 22 games, many with quirky start rules (Pyramids_Instruction_Guide.pdf on looneylabs.com), plus extra pyramid games at /lit/rules/closest-ghost-rules-pyramids. That's a content lead, not a correction: no wrong rule was reported, no link was promised and no question was asked. The thread was already marked read, and Gmail offered a suggested reply that was NOT sent. **Renegade** has added the address to its marketing mailings (Dec 9 promos). That isn't a reply. No bounce, spam complaint or stop request came in. Nobody else from Batch 2 has replied. Sent mail shows no batch 3, so the Dec 7–11 weekday runs sent nothing and left no log entry. **No batch 3 sent:** today is Saturday and the controls allow weekday batches only. The next weekday run (Mon Dec 14) may send batch 3 from the candidate queue.

- 2026-10-04: Bluesky holiday post https://bsky.app/profile/whogoesfirst.fun/post/3mwkexx3uws2q

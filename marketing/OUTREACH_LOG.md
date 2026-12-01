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

## Candidate queue (largest first; verify each address before sending)
Rio Grande Games, Blue Orange, Days of Wonder, HABA, Ravensburger, Schmidt Spiele, Eagle-Gryphon, Lookout, dV Giochi, Queen Games, Space Cowboys, ThunderGryph, IELLO, ABACUSSPIELE, then the rest of `PUBLISHER_OUTREACH.md`.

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

- 2026-10-04: Bluesky holiday post https://bsky.app/profile/whogoesfirst.fun/post/3mwkexx3uws2q

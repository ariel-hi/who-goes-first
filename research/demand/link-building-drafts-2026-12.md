# Link-building drafts (December 2026)

Why: whogoesfirst.fun is demoted after the September 2026 spam update, and CopySprig ranks around position 56. For both, links and mentions from real sites and communities are the strongest signal Google has that a site is worth trusting. Pruning and content work are done; this is the remaining lever.

Already running elsewhere (do not duplicate):
- Word King: Bluesky posting and replies (scheduled tasks `bluesky-creative-refresh`, `bluesky-reply-sweep`).
- whogoesfirst: Pinterest drip (GitHub Actions) and the `publisher-outreach` email routine (paused since October 2; see the end of this file).

Posting rules for every draft below: post from your own account, follow each community's self-promotion rules (most allow it when you are a regular member and disclose that you made the thing), say plainly that you built it, and answer replies yourself. One place per week is plenty; a burst of identical posts looks like spam to people and to Google.

## whogoesfirst.fun

### 1. BoardGameGeek forum, "General Gaming" (or the "Hot Games / Web Tools" area if one fits)
Title: I collected the official "who goes first" rule for 1,300+ games, with rulebook sources

Body:
> Every game night someone asks "who starts?" and we end up arguing about "the youngest player" versus "whoever last climbed a mountain". So I went through rulebooks and wrote down the actual first-player rule for each game, with the edition it applies to and a link to the official rulebook.
>
> It's free, no account: https://whogoesfirst.fun
>
> If your favorite game has a different rule in a newer edition, tell me and I'll fix it. I'd also love suggestions for games that are missing.

### 2. Reddit, r/boardgames (only as a reply, not a new post)
Search for recent threads asking "who goes first in X" or "how do you pick the first player". Reply with the actual rule for that game in one or two sentences first, then:
> (I keep a list of official first-player rules with rulebook sources here if it helps: https://whogoesfirst.fun/games/<slug>/)

Use the game's own page only if it is one of the indexed ones (src/lib/indexed-rules.json); otherwise link the home page.

### 3. Reddit, r/tabletopgamedesign or r/BoardgameDesign
Title: I read the first-player rules of hundreds of games. Here are the patterns.

Body (genuinely useful, link at the end):
> Most common: youngest player, last to do something thematic ("last person to visit a farm"), random, or turn order passing left. Thematic rules are popular in modern games but cause the most table arguments. A few games compensate later players with extra resources, which is the fairest approach I found.
>
> Full list with rulebook sources, if you want to check how a specific game does it: https://whogoesfirst.fun/ways-to-pick-who-goes-first/

### 4. Teachers and family blogs (email, later)
Families and teachers use the coin flip, dice roller, team generator and finger chooser. Lists such as "free classroom randomizer tools" accept suggestions. Draft:
> Hi, I saw your list of classroom randomizer tools. I make a free one with a coin flip, dice roller, random team generator and finger chooser, no sign-up: https://whogoesfirst.fun/tools/. Happy to answer any questions if you'd like to include it.

## CopySprig

### 5. AlternativeTo listing
Add CopySprig as an alternative to "LingoJam", "FontSpace Fonts Generator" and "Fancy Text Generator". Description:
> Free browser tools for profile text: bold, cursive, tiny and upside-down text, 37 Unicode styles, a style mixer, symbols and kaomoji. Text never leaves your browser. No account. Also in Spanish and Portuguese.

### 6. Reddit, r/Instagram or r/InstagramMarketing (reply only)
In threads asking how people get bold or cursive text in their bio, answer first ("those are Unicode characters, not a font, so they show up everywhere but screen readers read them badly, keep your name plain"), then:
> I made a free tool that shows which styles work in which apps: https://copysprig.com/instagram-fonts/

The accessibility point is what makes this reply useful rather than an ad.

### 7. Product Hunt (once, on a weekday)
Tagline: Fancy text for bios that actually shows up everywhere
First comment:
> I built CopySprig because most fancy-text sites are ad-heavy and do not tell you which styles break on which apps. Everything runs in your browser, nothing is stored, and the tools note where each style renders and when a screen reader will struggle with it.

## Publisher outreach (whogoesfirst)

The routine (`publisher-outreach`, weekdays) emailed 8 publishers on October 1. No human replies came in by October 6, and batch 2 has been on hold since October 2 waiting for a decision. From October 12 to November 30 every run also stopped early because Chrome's first Gmail slot is the other account; the task now selects the edamame.makers account directly, so reply checks work again.

Note before resuming: the emails link to publisher hub pages (/publishers/<slug>/), which are now noindexed as part of the recovery. A publisher link to a noindexed page helps the site much less, so a resumed batch should link to the home page or to that publisher's indexed game pages instead.

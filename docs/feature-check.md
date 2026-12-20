# YoHoHome feature review

Baseline [07eec36](https://github.com/ThomasTwen/YoHoHome/blob/07eec36fe910de081d8e0430afac11d4cfa4f877/YoHoHome.html) is the original single-file scorepad. Use **Modern** for a like-for-like comparison. **Classic** is the default for new games. Throwback mode changes presentation independently of scoring.

## At the table

| Original job | How to check it now |
| --- | --- |
| Get names onto the pad quickly | Start with two rows. Enter moves to the next row or adds one. Add player and remove buttons replace automatic expansion while typing. Empty rows are ignored. |
| Prevent ambiguous scores | Enter a duplicate. Both rows should be marked immediately. Starting requires two different nonblank names. Surrounding whitespace is trimmed. Capitalization is preserved. |
| Establish seating order and the dealer | Leave the first field empty. The first filled row gets the dealer badge. The dealer rotates in entry order even when standings change. |
| Bid for ten rounds without typing numbers | Select 0 through the round number. Each player's score so far is shown. Numbers 6–10 line up under 1–5. The sum of bids may differ from the cards dealt. |
| Avoid a forgotten bid | Leave a bid blank. The confirmation names the missing players. Go back or explicitly fill their bids with zero. |
| Count tricks during play | The total bid stays visible. Untouched results count as zero, with a separate highlight for a tapped zero. Each selection updates the running trick count. |
| Correct a bid after reveal | Tap the visible bid with the pencil and choose the replacement directly. This replaces the hidden name-tap and +/− controls. Going back to bids keeps the recorded tricks. |
| Check a short or long round | A count mismatch still offers correction or a manual override, useful for the ghost player, White Whale or house rules. No unexplained shortfall is automatically labeled a Kraken. |
| Record a swallowed trick | In Modern, turn on Kraken while entering tricks. Round one can finish at 0/0. Later rounds expect one fewer trick. The marker appears in results and round history. A shortfall of one also offers the old shortcut at confirmation. Only enter bonuses from surviving tricks. |

## Points and corrections

| Original job | How to check it now |
| --- | --- |
| Score predictions | Exact nonzero bids earn 20 per trick. Misses cost 10 per trick off. A zero bid wins or loses 10 times the original round number, even with a Kraken. |
| Track bonus cards and wagers | Tap Bonus. Modern preserves +10, +20, mermaid +20, pirate +30, king +40 and unconditional −10 counters. Repeat +10 or −10 for larger wagers. Positive bonuses require an exact bid. |
| Track partnerships on both sides | Add an alliance once. Check both players' itemized summaries. Both earn 20 per alliance only if both bids are exact. Remove from either side. |
| See what was entered and fix mistakes | Counts and partner names appear under each player, even if the net bonus is zero. Tap the summary to adjust with +/−. The editor shows potential and earned amounts. Reversible counters replace the old removal prompt. |
| Use the older deck | Classic offers only pirates +30 and king +50 on a successful positive bid. Scary Mary counts as a pirate even when played as an escape. No modern controls affect this score. |
| See totals and ties | Results show signed round points, totals and shared places such as 1, 1, 3. Check the next dealer, or all winners after round ten. |
| Repair earlier rounds without losing the current one | Edit from results, the previous-round arrow, or any completed round in Standings. Direct selection replaces repeated backtracking. Save recalculates totals and charts. × discards changes including alliances and the Kraken. Draft corrections are not committed on reload. |
| Compare strategies | Switch between cumulative totals, points by round and bid strategy in Standings. The three charts use the same scores as the table. Strategy now includes zero-bid alliance rewards and penalties, so its categories reconcile with totals. |

## Recovery and presentation

| Original job | How to check it now |
| --- | --- |
| Resume after navigation or a mobile interruption | Restart on the same origin, browser and device. The existing `savedData` key, eight counters and alliance matrix remain readable. Current game inputs save immediately in local and session storage. The home screen never saves an empty game. |
| Keep old results or change scoring deliberately | On an unversioned save, compare the modern and classic totals and inspect individual rounds. A +40 king with a manual +10 stays worth +50. Correct any unrecorded captures manually. In-progress entries stay separate from completed totals. |
| Reverse a conversion | Applying Classic keeps one pre-conversion backup under Settings. Loading it replaces later progress after confirmation. Choosing Modern leaves the original scoring in place. |
| Delete data safely | On the home screen use Settings to clear the game and conversion backup. Unrelated browser storage is left alone. |
| Play offline | Download the HTML from About and open it in a browser. Images, fonts, charts and audio are embedded. A downloaded file has separate storage from GitHub Pages. |
| Find instructions, attribution and the old look | The book button explains scoring. Tap the Thomas Twenhöven credit for editing, storage and download help. Johannes Rau and the favicon credit remain. New vector buttons replace Icons8 controls. Settings → Throwback mode restores the orange scorepad and “Yo Ho Ho!” button while retaining the current game. |

Run `node --test tests/scoring.test.cjs` to check the embedded scoring and name-matching code. The tables above are a manual regression checklist. For migration testing, use disposable games rather than a live table's only save.

Rule references are the [Schmidt Spiele edition](https://www.schmidtspiele.de/files/Produkte/7/75024%20-%20Skull%20King/75024_Skull_King_DE_FR_IT_GB.pdf) and the [Ravensburger edition](https://www.ravensburger.org/spielanleitungen/ecm/Spielanleitungen/241125_22578_X_DE.pdf), especially pp. 14–16 and 23–25.

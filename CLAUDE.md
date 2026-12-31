# TurboClean 9000

This repo is the update channel and source for TurboClean 9000, a harmless prank program Anton made for
his mailing-list friends. The source is in `lahde/` (see `lahde/OHJE.md`). The root `manifest.json` and
`resources.neu` are what installed copies fetch when they are opened. Don't edit them by hand: `lahde/release.sh --push` writes them.

- Talk to the user in Finnish.
- Keep the prank harmless. It doesn't touch the user's files, install anything, use the camera, or block the OS force quit.
  Ctrl/Cmd+Shift+X always ends it. LUEMINUT must not spoil the prank. Flashing stays under 3 Hz, and reduced motion is respected.
- The app only gets the native permissions in `nativeAllowList`. Don't add os.execCommand or broad filesystem access.
  `storage.getData`/`storage.setData` are there for the saved progress (key `turboclean-progress`) that unlocks the
  Antonin kosto easter egg. Keep that key and its format so friends' saved progress survives updates.
  Trophies (version 5) use the key `turboclean-pokaalit` the same way; keep it too. The trophy ids in `TRO` are stored, so don't rename them.
  The same object also holds `_puku`, Sweepy's chosen accessory.
  `app.killProcess` is there because `app.exit` can leave the program running on Windows; `quit()` uses it
  only on Windows and only after an update file has been fully written. It ends this program's own process, nothing else.
- Photos or videos of other people (like the party footage `GG` in Antonin vastaisku) go in only pixelated so
  bystanders can't be recognised, without their sound track and with metadata stripped.
- The login screen's daily glitch (`dayGlitch`) stays inside the login screen: never the real cursor outside the window,
  other programs or files.
- The root `ilmoitustaulu.json` is the notice board shown on the login screen (`{"osa3":"d.m.yyyy","viestit":[{"pvm","teksti"}]}`).
  It is read as plain text, never as HTML. Messages must not spoil the prank.
  `release.sh --push` posts a note there on every release (default: "päivittyi versioon X.Y"). Prefer a short Finnish
  note of your own about what is new, with `ILMO="..." bash lahde/release.sh --push`, telling what to look for without spoiling it.
  `ILMO=-` releases without any notice-board message (use it when the user asks for a silent update).
- Every release needs a higher `version` in `lahde/app/neutralino.config.json`. Keep `const VERS` in index.html in step (release.sh checks).
- Stage code waits with `wait()`, which rejects once the run has ended. Don't use `pause()` or `tapOr()` alone at the end of a
  stage: after Ctrl+Shift+X the stage would otherwise carry on behind the ending screen.
- Before releasing, run `node lahde/testit/pelaa.js` for the editions you changed.
- `lahde/app/resources/en.html` is the English page, generated from index.html by `node lahde/kieli/rakenna.js`; never edit it by hand.
  When Finnish text changes, run `node lahde/kieli/poimi.js` and add the missing runs to `lahde/kieli/en.json` (Thai subtitles: `lahde/kieli/th.json`).
  release.sh rebuilds it and stops if a translation is missing. The language choice is stored under `turboclean-kieli` (`fi`|`en`|`enth`); keep it.
  Test the English page with `PAGE=en node lahde/testit/pelaa.js ...`.
- Shared extras (party game, adventure, cards, Jäynäpassi, holidays, own-prank editor, Jäynäsota osa 3) live in
  `lahde/yhteiset/sx.js` and `sx.css`. Edit those, then run `node lahde/yhdista.js` to copy them into both apps between
  the SX markers; never edit the copies. Each app's `SX.init({...})` after `/*SX-JS-END*/` connects its own storage and trophies.
  The adventure's progress is under `sweepy-seikkailu` and the phone pet's under `sweepy-pocket-lemmikki`; keep both keys and formats.
  Run `node lahde/testit/seikkailu-ratkaisu.js` after changing a map or the jump: every world must stay beatable.
  Own-prank links (`#oma=`) carry text typed by friends: it is always shown as plain text, and the ending says the editor made it.
  The arcade's "Sweepyn chatti" tile links to the AI Sweepy page (a Claude artifact, source in `lahde/sweepy-chat/`). The desktop app opens it
  with `os.open`, which is in `nativeAllowList` only for that link.
- `puhelin/` is the phone spin-off Sweepy Pocket: a single-file web app served by GitHub Pages, no service worker,
  so a push is live at once. It uses no real camera, contacts or messages; everything there is fake. Its saved
  progress is in localStorage under `sweepy-pocket-progress`. Its trophies (and `_puku`) are under `sweepy-pocket-pokaalit`; keep both keys
  and the trophy ids. Leaving it is always possible (browser back, Esc,
  three taps on the status-bar clock, counted even when an overlay covers it). Test it with `node lahde/testit/pelaa-puhelin.js URL TAPA`.

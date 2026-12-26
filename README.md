# Little Landing

[Play Little Landing](https://mitchellcirey.github.io/Unpackin/) · [Scan the phone card](https://mitchellcirey.github.io/Unpackin/phone.png)

An original, unhurried Three.js game about making a home on the coast. Open a box or clean up a spill. Put things on open floor, on furniture, or in a drawer. You decide what feels right.

![Seaside Bedroom after unpacking all 16 items](previews/11-first-room-complete.png)

[Watch the gameplay clip](https://mitchellcirey.github.io/Unpackin/gameplay.mp4) · [View all six outfits](https://mitchellcirey.github.io/Unpackin/wardrobe.png) · [Preview all 15 locations](previews/room-tour.png) · [See touch placement](previews/10-touch-placement.png)

The album has 60 visits. Each location has its own furniture, four stories and a mix of unpacking, tidying and rearranging. Endless continues with more combinations after the album. A new visitor can start with any location.

## How to play

- Give your 20-year-old character a nickname and choose one of six portraits. Each comes with its own outfit. Use the arrows to change clothes, and tap the turn button for a side or back view. Pick a companion or choose **No pet**. Reopen the character screen from the main menu or Settings.
- Click or tap a moving box, then choose a clear spot. She walks over, collects the item and sets it down. Dragging on a phone shows a magnified view above your finger. A green footprint marks the exact landing spot. Select any loose belonging to move it again.
- Queue moves as she walks. **Space** finishes the queue. Choose Quick steps or turn motion off in Settings.
- Tap a cupboard, fridge or dresser to open it. The cabinet button or **C** gives a close-up. Pick a belonging and tap a free **+** to place it on the shelf. Take an item back out by tapping it in the cabinet. Closed doors keep their contents.
- On desktop, open a dresser drawer by clicking its front. Use **D** to cycle drawers. Turn an item with **R** or right-click.
- Use **B** while holding an item to put it aside. Open Belongings with empty hands to retrieve it, find a hidden item, or pick from a box.
- Sweep through spills or tap them. Cleanup objectives never judge your arrangement.
- **Z** undoes a move. Tap **Hint** for an optional spot or a missed spill, then **Place here** or **Clean here**. On a keyboard, use **H** and **Enter**. **Esc** returns an item. Zoom with two fingers, the wheel or the plus and minus buttons. Use two fingers to pan on a touch screen. When zoomed in, pause a drag near the edge to scroll with one finger. **0** resets the view.
- Move each sparkling item once in Rearrange rooms. Choose any clear surface or put it aside.
- Tap the camera to save a full-room photo without the controls, even while zoomed in.
- Swipe through the room album or use the arrows to pick a room. Choose Endless for more visits. Auto Next in Settings starts a five-second countdown after finishing a room. Select **Stay here** to keep decorating.

## Saving and offline play

Rooms and awards save automatically in the current browser. To move them to another device, open **Settings** and choose **Save to file**. Transfer the JSON file and choose **Load from file** on the other device. Check the name and totals, then confirm. This replaces that device’s arrangements and awards. You can save a copy of your current game before you load another. Friends, connection IDs and device settings stay on their original device.

Use the music button to play either instrumental on Suno. The game and sounds can work offline after the website has cached them. Streaming and live friend updates need a connection.

## Friends

Choose **Friends**, enter a nickname and pick a portrait. Tap **Show QR code** for a nearby friend to scan with their phone camera, or use **Copy invite** and send the link. They can tap **Accept** when the game opens. Exchange invites in both directions or choose **Go online** together to accept the return request.

Invite codes are generated on your device. They contain a random player ID, nickname, portrait and progress totals. Share them with people you trust. The public phone card at the top of this page opens only the game.

Progress on a saved card reflects its latest update. When both players choose **Go online**, the browsers can exchange updated totals using PeerJS. Direct connections may expose a network address to the other player. Room layouts stay on the device.

## Build

Use Node 22 or newer. Run `npm ci`, then `npm start` for the local development server. Run `npm run build` for the standalone HTML file in `dist` and the GitHub Pages site in `docs`. The published branch contains just the contents of `docs`.

Run `npm test` for the room, navigation and placement tests. `npm run check` plays through the album. `npm run check:touch` exercises touch controls, screen sizes, zoom gestures, automatic progression and portable saves with Playwright. Set `PLAYWRIGHT_CHROME` to a local Chromium executable if needed. `npm run previews` makes an illustrated room gallery.

Use `npm run check:cast` to check the character poses, the wardrobe on different screen sizes and save compatibility. Run `npm run check:invite` to read the QR codes from screenshots and test pairing. To test the deployed game, run `node tools/release-touch.mjs`. Set `TEST_WEBKIT=1` with Playwright WebKit installed to run the same checks in WebKit.

The gameplay clip is a recording of the game with its own sound effects. Run `node tools/film.mjs docs/gameplay.mp4` with FFmpeg available to update it. The clip stays separate from the game download.

The art is drawn with integer pixel tools on an orthographic Three.js stage. The harbor panorama was generated with Higgsfield. Foley was generated with ElevenLabs. The two takes of *A Window for the Fern* are played through the Suno player. See [the dependency notices](NOTICES.md) for the libraries and fonts.

# Wild Relay · The Sunstone Isles

**[Play Wild Relay in your browser](https://wild-relay-aman-7k3.iitd-8306.chatgpt.site/)**

A small open-world co-op adventure. Explore the island in any order, beat the Ash Guard at three shrines, collect the shards and return to the central temple. Choose **Fight now** to go straight into a solo duel with the champion.

## Multiplayer

Choose Play online → Create room. Send the seven-character code to one friend. They open the same link, select Play online and enter the code. Once connected, the host selects Explore together. Keep the host tab active. Room codes expire after 20 minutes. Closing a room ends the session. There is no account or paid game service required.

Solo has two computer companions. Local duo shares one keyboard and a camera. Online pairs two browsers and adds an AI companion.

## Controls

| Action | Keyboard |
| --- | --- |
| Move and sprint | WASD and Shift |
| Camera | Drag, or Q and E |
| Sword combo | Tap F repeatedly |
| Timed guard or dodge | G or X |
| Flip | Space |
| Sun blast | R |
| Toggle map or pause | M or Esc |
| Second player on shared keyboard | Arrows, Enter to strike, / to jump |

On touchscreens drag the left side to move and the right side to look. Use the action buttons. In close combat watch for the attack warning and time the guard just before impact.

## Source and local setup

Run commands from this directory with Node 24. No package installation is needed for the game or simulation tests.

- Open web/index.html in a browser for solo and local play. The game uses Three.js with WebGL2, or a Canvas 2D fallback.
- Run `node test.mjs` to test room access using in-memory SQLite, synchronized simulation, campaign completion and combat.
- Run `node build.mjs` to package the client and server as dist/server/index.js.
- For a separate online deployment, bind a Cloudflare D1 database named DB to that Worker and apply drizzle/0001_rooms.sql before starting it. Use a fresh database for a new deployment. Keep credentials outside the web folder.

The host resolves combat and objectives. WebRTC sends game state directly when possible, with a Google STUN server for network discovery. If the peer connection is blocked, the Worker relays snapshots through D1 at a lower rate. Direct connections may disclose network addresses to your peer. Share codes with trusted friends. The database stores temporary room keys, signaling data and the latest fallback messages. Leaving removes a room. Expired records are cleared when another room is created. Browser storage holds the best score.

The hosted service is subject to provider quotas and availability. No uptime or permanent free-tier guarantee is implied.

## Credits

Developed by Aman Kumar, IIT Delhi, with AI-assisted code and original game artwork. Three.js r160 is bundled under the MIT license in web/Three-LICENSE.txt. Barlow Condensed is bundled under the SIL Open Font License in web/OFL.txt.

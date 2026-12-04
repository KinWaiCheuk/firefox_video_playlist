# Your Video Playlist
Create your own video playlist by providing video page URLs.
This will play all the videos in the playlist sequentially, one after another.
Once all videos have been played, the tab will close automatically.

When one video ends, the next one starts automatically.
So only the videos you added will play, with no distracting recommendations, simply watch what you planned to watch.

## Releasing the plugin

### Step 1: Package the extension
```bash
zip ./output/video-playlist-0.1.0.zip \
    manifest.json background.js content.js popup.html popup.js README.md
```

### Step 2: Upload the extension to Firefox
https://addons.mozilla.org

# Old README during development
VIDEO PLAYLIST — Firefox prototype

INSTALL
1. Extract this ZIP.
2. In your normal Firefox, open about:debugging#/runtime/this-firefox
3. Click Load Temporary Add-on and choose manifest.json in the extracted folder.
4. Open Video Playlist from Firefox's Extensions (puzzle-piece) menu.
5. Paste one video-page URL per line and click Start playlist.

BEHAVIOR
Opens a new tab in your normal profile. Attempts playback of the first visible
HTML5 video meeting the minimum duration (120 seconds by default). Watches
nested web frames too. Advances when that video ends. Closes only that tab
when finished; if unchecked, replaces its page with about:blank to stop autoplay.
Stop also closes/blanks that tab. It does not quit Firefox.
Set Start playlist after to a delay in seconds (for example, 30). The popup
shows a countdown. The playback tab opens immediately, stays muted and paused
during the countdown, and attempts playback when the countdown finishes.
Keep Firefox visible until the player loads before locking the screen, so
Firefox has a chance to display the video tab first. This may avoid its
foreground-only autoplay restriction; locked-screen playback is not guaranteed.
Later playlist pages may still be subject to Firefox's autoplay restrictions.
The countdown continues with the popup closed. Stop cancels it; starting
another playlist replaces it. Set 0 to start immediately. Keep Firefox
running; restarting Firefox or reloading the extension cancels the timer.

AUTOPLAY
Firefox or the embedded player may require permission or a click. Allow Audio
and Video in the site's autoplay permission, including the embedded player
origin when relevant. If the site requires its own initial Play click, do so.
The extension then watches for the end. It does not click unknown buttons.
If playback fails, the extension shows a ! badge. Open its popup for the
reported player origin, permission instructions, and a Retry playback button.
An on-page reminder appears automatically when playback fails or the selected
player is muted. It stays centered over the video and has no playback button.
A yellow cue at the top-left of the page points upward toward Firefox's
address-bar autoplay controls. It cannot highlight browser controls directly.
Both reminders let clicks pass through to the page and disappear when playback
recovers or the playlist stops.
A waiting reminder appears after several checks if no playable video
is found; this does not necessarily mean Firefox blocked autoplay.
Use Show playlist tab to reach Firefox's site autoplay controls. Set that
site to Allow Audio and Video; the global Block Audio default can stay on.
After granting permission, click Retry playback or click Play in the player.
The extension attempts to unmute each selected video and restores zero volume
to 100%. It does not repeatedly override the player's mute setting.

LIMITATIONS
This is an unsigned temporary add-on: reload after restarting Firefox. Mozilla
signing is required for normal permanent installation. The playlist is not
resumed automatically after a browser restart. It uses standard HTML5 video,
not a site-specific integration. Shadow-DOM-only players and nonstandard
players may not work. Long ads or multiple players can confuse selection.
If a site switches episodes before firing ended, detection may fail.
The supplied Anikoto page has NOT been verified in a live browser. This does
not guarantee that it resolves the homepage redirect.

PRIVACY / PERMISSIONS
Needs access to HTTP/HTTPS pages to watch videos in playlist sites and their
third-party player frames. Only acts on the dedicated playlist tab while
running. No network requests or analytics are made by the extension itself.
URLs and preferences are saved locally in Firefox extension storage.

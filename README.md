# Today On Rails

A watchface for the Amazfit Bip 6 and a small Android app that puts your calendar on it,
through Gadgetbridge. The day runs around the screen edge as a 12-hour rail; when an event is near
or on, the **Today card** shows it large, with what comes after it — helpful for staying on track
(for example with ADHD). Your calendar never leaves the phone.

```
Google Calendar ─► Today On Rails (phone) ─► Gadgetbridge ─► watch weather ─► Today On Rails (watchface)
```

Gadgetbridge has no direct data channel to a watchface, so the agenda travels inside the **weather
location name**: the phone app sends a weather report whose "city" is the agenda text, and the
watchface reads it back.

## Screenshots

Taken on a real Amazfit Bip 6 (a sample agenda).

| Nothing coming up | Next event | Today card, during an event | Last 5 minutes |
|:-:|:-:|:-:|:-:|
| <img src="screenshots/01-clear.png" width="190" alt="Big clock, Free until 6:00 PM"> | <img src="screenshots/04-next.png" width="190" alt="Next event: Water the plants in 58 min"> | <img src="screenshots/06-focus-ongoing.png" width="190" alt="Today card: Team call, 55 min left, the rail shows the time left"> | <img src="screenshots/07-focus-wrap-up.png" width="190" alt="Today card: 4 min left in orange"> |

**Always-on**: the dim twins, with the clock in the same place as when the screen is lit:

| Clock | Next event | Today card |
|:-:|:-:|:-:|
| <img src="screenshots/08-always-on-clear.png" width="190" alt="Always-on clock"> | <img src="screenshots/09-always-on-next.png" width="190" alt="Always-on next event"> | <img src="screenshots/10-always-on-focus.png" width="190" alt="Always-on Today card"> |

| Free until another day | Today card before an event | Weather off |
|:-:|:-:|:-:|
| <img src="screenshots/02-clear-days.png" width="190" alt="Free until Monday 10:00 AM"> | <img src="screenshots/05-focus.png" width="190" alt="Today card: next in 10 min"> | <img src="screenshots/03-no-weather.png" width="190" alt="No weather: the temperature is hidden"> |

## Watchface

Three layouts, each with an always-on (dim) twin that keeps the clock and text in the same place:

| Layout | When (configurable in the phone app) | Shows |
|---|---|---|
| clear | nothing coming up soon | big clock, "Free until 18:00 / tomorrow 09:00 / Monday 10:00 / 12 Nov", weather, heart rate, steps |
| next | an event starts within *Show the next event from* (default 6 h), or one is on | smaller clock, "6:00 PM · IN 58 MIN" (another day: "TOMORROW 7:00 AM · IN 11 H") or "NOW · 25 MIN LEFT", the title, what else that day, a lime arc to the event |
| Today card | *while an event is on* (default on) and/or *before an event* (default 30 min) | the event large, its time span ("Tomorrow 12:30 AM" when it's on another day), the next two items ("Tomorrow 9:00 Dentist"), today's date top right ("Fri 5") |

The rail shows the next 12 hours: calendar events as rings, reminders (events without duration) as
dots, a white dot for now. A lime arc runs from now to the event once it is within the phone's
*Green rail* setting (default 3 hours; a shorter one saves battery). While an event is on, the arc
shows its whole span — the elapsed part dim, what's left bright lime — so the time left is something
you can see at a glance. In an event's last 5 minutes the label says so in orange,
"WRAP IT UP · 4 MIN LEFT" (dimmed: "WRAP IT UP · UNTIL 10:30"), so the switch to what's next doesn't
come as a surprise. The rail is made of system widgets (smooth, and the minute refresh moves only
what changed); every mark keeps at least 4 px from the rounded screen edge, which clips what comes
closer.

**Heart rate** uses the watch's own background readings (their interval is set in Gadgetbridge → Heart
rate monitoring), so the face adds no sensor use. A new reading shows immediately (`onLastChange`);
when the last one is more than 10 minutes old, the face shows your resting heart rate in grey instead, with a calm pulse and "zz",
so an old value never looks live.

**Always-on:** the always-on layouts appear only in the watch's dim always-on state (Display → Always
On Display; only while the watch is worn), never when the wrist is raised. While dimmed the watch shows
only the widgets flagged for always-on (every other widget is flagged "lit only"). It rebuilds the face
on every switch between lit and dim, so a dimmed instance builds only the dim screen and a lit one
both (`data/refresh.js`), each creating only the layout it shows; what must survive a
rebuild (the last buzz) is kept in storage. Widgets skip writes that change nothing, and the face uses
no object spread (about 4 ms each on the watch): a wrist raise builds in about 0.45 s, the dim screen
in about 0.14 s (measured with `tools/build.sh perf`).
The face refreshes every minute, on wake and on a new heart-rate reading, and skips a refresh when
nothing it shows has changed. The dim clock is drawn by the system (`IMG_TIME`), and the dim texts use
fixed times ("NOW · UNTIL 10:30") instead of countdowns. Both clocks use the same fixed-width
digit slots (`ui/clockSlots.js`) and positions (`ui/clockSizes.js`), so the time doesn't move when the
watch wakes up. AM/PM sits at the top right of the clock (the widest 12-hour times wouldn't fit after
the digits).

```
watchface/watchface/index.js       entry: wires the screens, the refresh and the buzzer together
watchface/src/layouts/             one file per layout, per screen
  lit/   index.js (its layouts)  frame.js (shared parts)  clear.js  next.js  focus.js   wrist raised
  dim/   index.js  frame.js  clear.js  next.js  focus.js                                 always-on
watchface/src/components/          one file per visual block; each gets its screen
  rail  dimRail  clock  dimClock  smallClock  date  battery  complications
  freeUntil  nextEvent  dimLine  todayCard  upNext  buzzer
watchface/src/data/
  agendaSource.js  where the agenda text comes from (the weather city name; test builds swap this file)
  agenda.js        parse the agenda text, choose the layout, labels, format times
  buzzes.js        which buzz is due this minute (start, 5 minutes left, get ready)
  state.js         sensors + agenda → one state object per refresh
  refresh.js       which screens an instance builds, and when a refresh has work to do (refresh cache)
  saved.js         small values kept in storage across rebuilds
watchface/src/ui/
  screen.js        the two screens, 'lit' and 'dim': each makes its widgets and shows its layouts
  widgets.js       Widget: skips writes that change nothing (drawing cache)
  lazy.js          lazy / pool: made when first needed (creation cache)
  theme.js  text.js  railGeometry.js  clockSizes.js  clockSlots.js  metrics.js (generated)
```

## Phone app

<img src="screenshots/helper-app.png" width="280" align="right" alt="The phone app: status, Send now, and a drawing of each watchface layout with when it appears">

- Reads the calendars you pick (default: all visible Google calendars) for the next 7 days, including
  events that are on right now; skips all-day, cancelled and declined events.
- Settings: when to show the next event, the Today card during/before events, how far ahead the green
  rail reaches, nudges, calendars, weather. Each dropdown marks its default.
  A small drawing of each watchface layout shows what each setting turns on, with a line that says
  when it appears (following the settings).
- Weather from Open-Meteo is the only internet use (no account or key; only the coordinates are sent).
  Turn it off, or revoke the Network permission (GrapheneOS), and the watchface hides the weather.
- Battery: calendar changes trigger an update without polling or network (content trigger), the weather
  and look-ahead refresh once an hour in a batched background job, identical data isn't resent, and a
  time-zone or clock change sends a fresh agenda. The watch takes new data on its own weather fetch
  (about every 30 min), so updating more often wouldn't show sooner.
- **Nudges** (each can be turned off): the watch buzzes when an event starts and 5 minutes before it
  ends (both on by default); "get ready" for events with a place shows the Today card earlier (default
  1 hour, off by default) with an optional buzz. The settings travel with the agenda and **the watch
  buzzes by itself** on the minute tick it runs anyway — no notifications, no alarms on the phone. It
  can only buzz while its screen is lit or dimmed (always-on, while worn); with the screen fully off the
  face is paused, so a moment can be missed (a buzz still comes up to a minute late). The watch
  remembers the minute of its last buzz, so a moment never buzzes twice, even when the face is rebuilt.
- Sends right away on first start, then keeps itself up to date in the background.
- Turn off Breezy Weather's Gadgetbridge option: only one app can send weather to Gadgetbridge.
- No libraries; three permissions: calendar (read), internet (weather), run at startup (keep the hourly job).

<br clear="right">

```
android/app/src/main/java/app/todayonrails/
  MainActivity.kt                 wires the screen's sections together, runs "Send now"
  ui/StatusSection.kt             Gadgetbridge found, calendar access, last update, buttons
  ui/WatchSection.kt              when to show which watchface layout, the green rail, with a drawing of each
  ui/Choices.kt                   dropdown options, with "(default)" after the default
  ui/FacePreview.kt               the simplified drawing of a watchface layout
  ui/CalendarsSection.kt          which calendars
  ui/NudgesSection.kt             buzzes and "get ready"
  ui/WeatherSection.kt            weather on/off, city, coordinates
  settings/Settings.kt            settings and sync state
  calendar/CalendarReader.kt      calendars and events from the calendar provider
  agenda/AgendaText.kt            events + settings → agenda text
  weather/OpenMeteo.kt            forecast, WMO → OpenWeatherMap codes
  gadgetbridge/Gadgetbridge.kt    finds Gadgetbridge, sends the weather report
  sync/Sync.kt                    one update: calendar → weather → send
  sync/Scheduler.kt, SyncJob.kt, ClockChangedReceiver.kt   when to update
```

## Installing

1. **Watch:** copy `watchface/dist/*.zab` to the phone and open it with Gadgetbridge (or `tools/install.sh`).
2. **Phone:** install `android/app/build/outputs/apk/release/app-release.apk`, open it, allow calendar access.
3. In Gadgetbridge, make sure no other app sends weather (e.g. turn off Breezy Weather's Gadgetbridge option).
4. Optional: watch settings → Display → Always On Display, with "Style follows Watchface".

## Voice notes (Today On Rails Voice)

A second, separate phone app (`android/voice`, package `app.todayonrails.voice`). Hold the watch's
button (Zepp OS's assistant, Zepp Flow) and speak: about 6 seconds (the watch cuts off there when no Zepp cloud answers; measured). Gadgetbridge forwards the voice
to this app, which transcribes it **on the phone** with Whisper and writes it into the calendar:

- into the description of the event that was running when you started speaking, as `[14:32] what you said`
  (a repeating event gets the note on that one occurrence only);
- the event's title is given to Whisper as its prompt, so names and jargon from the title come out right;
- nothing running → a 15-minute "Voice note" event (notes in the next 15 minutes join it); during an
  invitation you can't edit → a "Notes: <title>" event over the same time;
- all-day, declined and cancelled events don't count; you pick the calendars to look in and where new
  events go;
- the watch answers at once: "Saved" and the event the note goes to (or "New: Voice note"); the
  transcription runs afterwards in a background job (expedited JobScheduler job: it isn't frozen or
  killed halfway, and runs again if stopped). Recordings are saved first and deleted once written, so
  nothing is lost; the app's "Recent notes" shows what was written.

No internet permission: the model (Whisper small, multilingual, 190 MB) is inside the APK. Two
permissions: read and write the calendar. Uses Gadgetbridge's voice service API, unchanged; it needs a
Gadgetbridge with "forward assistant voice to an external voice service" (on master since 2026-11-08,
not in 2026.11.1). In Gadgetbridge: Developer options → Experimental settings on; the watch's
Experimental settings → Assistant service on, reconnect; Developer settings → Voice Assistant →
package `app.todayonrails.voice`, class `app.todayonrails.voice.gadgetbridge.VoiceService` (the app
shows both with copy buttons).

```
android/voice/src/main/java/app/todayonrails/voice/
  MainActivity.kt                       wires the screen's sections together
  ui/StatusSection.kt                   Gadgetbridge found, calendar access, model, recordings waiting
  ui/GadgetbridgeSection.kt             what to enter in Gadgetbridge, copy buttons
  ui/CalendarsSection.kt                calendars to look in, calendar for new events
  ui/LanguageSection.kt                 Whisper's language (detected by default)
  ui/HistorySection.kt                  the last 10 notes
  gadgetbridge/VoiceContract.kt         Gadgetbridge's voice service API, sender check
  gadgetbridge/VoiceService.kt          the bound service: collects a session, saves it, answers at once
  recording/Recording.kt, RecordingStore.kt   a session's Opus packets on disk until written
  audio/Opus.kt, OpusDecoder.kt, Resample.kt  Opus → PCM (Android's MediaCodec) → 16 kHz floats
  transcribe/Whisper.kt, Transcript.kt  whisper.cpp over JNI (src/main/cpp), output cleaning, prompt
  calendar/CalendarStore.kt             events at a moment, append (exception for repeating), create
  calendar/CurrentEvent.kt              which event a note belongs to, or what to create
  calendar/NoteText.kt                  "[14:32] …" appended after a blank line (or <br> for HTML)
  pipeline/Pipeline.kt                  recording → transcript → calendar, one at a time; where a note goes
  pipeline/Outcome.kt                   what happened to a note, and what the watch shows
  pipeline/TranscribeJob.kt             the background job that transcribes waiting recordings
  settings/Settings.kt                  choices and recent notes
```

## Agenda text format

```
Brussels · 31/10 · cfg next=360 focus=15 during=1 ready=60 rail=180 buzz=start+end sent=31/10T07:42 · C09:00-10:30 Team call · R18:00 Water the plants · 1/11 · C@14:00-15:00 Dentist
```

- Parts are separated by ` · `. The first is the city (the watch's weather app shows the whole text).
- `D/M` sets the day for the items after it; the one right after the city is required.
- `cfg next=<min> focus=<min> during=<0|1> ready=<min> rail=<min> buzz=<start+end+ready|none> sent=<D/M>T<HH:MM>`:
  the settings, in this order (missing → 360 / 30 / 1 / 0 / 180 / none); `ready` is the "get ready" Today
  card for events with a place, `rail` how close an event must be for the lime arc (the phone's *Green
  rail*), `buzz` the moments the watch vibrates, `sent` when the phone sent the text. The phone resends at
  least every 6 h; when `sent` is over 12 h old (room for Android holding the phone's job back
  overnight) the face shows "No update since Sat 18:08" in orange instead of "Nothing planned" /
  "Nothing else today" / the Today card's list (the phone or Gadgetbridge has stopped; what the face
  shows may be wrong). No `sent`: never shown.
- Items: `R` reminder (a moment) or `C` calendar event with an optional end time (`C@` = it has a place), 24-hour times, then the
  title (never containing ` · `). A time earlier than the previous one is on the next day; an end
  earlier than its start is after midnight.
- `no weather`: the phone sent no real weather; the face hides the temperature.
- The phone keeps the text under 400 characters (200 verified on the watch; the limit is about 1 KB).

## Build and test

Open the folder in the dev container (`.devcontainer/`), or on Debian/Ubuntu run `tools/setup.sh` once:
it installs Chromium, JDK 21, adb, the Android SDK (platform 37) and the Zepp build tool (`npm install`,
which also applies a fix for zeus 1.9.3 on Node 26); for the voice app the NDK, CMake, the whisper.cpp
submodule and the Whisper model.

```bash
git submodule update --init whisper.cpp   # the voice app's speech engine (Gadgetbridge: reference only)

# Tests (details: "Testing" below)
npm test                         # watchface + parity, watch half
npm run test:all                 # everything, both sides, plus Android lint

# Watchface
npm run assets                   # images (needs chromium) — build.sh does this when missing
tools/build.sh                   # → watchface/dist/*.zab
tools/build.sh <test>            # a test build (below) → build/test-<test>/dist/*.zab
tools/install.sh watchface/dist/*.zab
npm run metrics                  # only after changing fonts

# Phone app
cd android
./gradlew testDebugUnitTest lintRelease assembleRelease
adb install -r app/build/outputs/apk/release/app-release.apk

# Voice app (needs the model: tools/voice-model.sh [small-q5_1|base-q5_1|…], ~190 MB, checksum-verified)
./gradlew :voice:assembleRelease                         # -PvoiceModel=base-q5_1 for a smaller, faster model
adb install -r voice/build/outputs/apk/release/voice-release.apk
```

Release signing reads `android/keystore.properties` (`storeFile`, `storePassword`, `keyAlias`,
`keyPassword`); the key and that file are not in version control. **Back up `android/release.jks` and
`android/keystore.properties`**: updates must be signed with the same key.

`tools/device/` drives Gadgetbridge over wireless adb for testing: `watchshot.sh` (watch screenshot →
PNG), `wake.sh` (Find device → back to the face), `sendweather.sh "<text>"` (fake weather broadcast).
`tools/compare.sh` and `tools/sheet.sh` put screenshots side by side.

### Test builds

To see the face and the buzzes on the watch without waiting for the phone, `tools/build.sh <test>`
builds the face with a test agenda in place of the phone's. The script builds a copy of `watchface/`
in `build/test-<test>/` with `src/data/agendaSource.js` swapped: the agenda text is computed on the
watch from its own clock, mostly laid out from the first run after installing. No test code is in the
watchface source or the real build. The face is named "Today On Rails test <test>" and keeps the
appId, so it replaces the face; **install the real build afterwards** to put it back.

| Test | What it's for |
|---|---|
| `buzz` | the start buzz once a minute for an hour, lit and dimmed (wear the watch), then quiet |
| `demo` | a sample day for screenshots: every layout in about 5 hours, no buzzes |
| `rail` | long arcs through the corners and a dot on every hour: screen-edge clipping and how ARC/STROKE_RECT draw (`DEVICE` in `ui/railGeometry.js`) |
| `wrap-up` | "WRAP IT UP" and the end buzz 3 minutes after installing, then the next event |

The test agendas are in `tools/test-builds/`; `tests/watch/testBuilds.test.mjs` checks them.

## Testing

The phone app and the watchface share nothing but the agenda text, so the tests are built around
**parity**: [`tests/parity/cases.json`](tests/parity/cases.json) lists example days — calendar
events and settings, the exact text the phone must write for them, and what the watch must read
from that text. Both sides run every case:

```
events + settings ──AgendaText.kt──► text ──agenda.js──► what the watch sees
       └── AgendaParityTest.kt ──────┘  └── parity.test.mjs ──┘
```

Change the format on one side only and a parity test fails. Around that:

- `tests/watch/` — the watchface's logic: parser edge cases, which layout shows when, "Free until …",
  labels, buzz timing, the rail's geometry, refresh skipping, the test builds' agendas, and the clock's
  digit boxes (a digit wider than its box slides sideways on the watch);
- `android/app/src/test/` — the phone's text builder: title cleaning, the size cap, buzz and rail settings;
- `android/voice/src/test/` — the voice app: which event a note goes to, the note text, Opus/resampling,
  the recording file, transcript cleaning, the watch's reply;
- the look and the buzzes are checked on the real watch with test builds and screenshots.

`npm run test:all` (`tools/test-all.sh`) runs all of it plus Android lint. What each file covers:
[`tests/README.md`](tests/README.md).

## Repository layout

```
watchface/      Zepp OS watchface (zeus project)
android/        Android apps (Gradle): app/ the companion (no libraries), voice/ the voice notes app
tests/         parity cases shared by both sides, watchface tests (README inside)
tools/          build, asset generation, test-all.sh; test-builds/ the test agendas; device/ drives the phone + watch over adb
fonts/          Barlow, Barlow Condensed (OFL)
design/         the original design boards (renders, markup specs, source HTML)
screenshots/    real watch screenshots of every layout, and the app
gadgetbridge/   Gadgetbridge (git submodule, Codeberg) — reference for its protocols, never modified
whisper.cpp/    whisper.cpp v1.9.5 (git submodule) — the voice app's on-device speech recognition
CLAUDE.md       working notes for Claude Code: conventions, device facts, how to test
HANDOFF.md      current state and how to continue
```

## Watch quirks found on the device

- `px` must be imported from `@zos/utils`; the weather call is `getForecast()` (the typings' `getForecastWeather` doesn't exist).
- Canvas `drawLine` ignores its own color/width: call `setPaint` first.
- The screen corners have an 86 px radius; the rail is concentric with them.
- Watchfaces are paused while the screen is off; they refresh in `WIDGET_DELEGATE.resume_call`
  (no `pause_call`: the face is rebuilt as it dims, so drawing then is thrown away).
- There's no current temperature in the weather API: the face uses the system `WEATHER_CURRENT` data widget.
- After the first one, the watch acknowledges new weather locations with status 2 and doesn't apply them;
  the city name only updates on the watch's own weather fetch.
- Always-on: the face is rebuilt on every lit/dim switch (memory is lost; keep state in storage);
  unflagged widgets show in both states (flag them `ONLY_NORMAL`); `IMG_TIME` puts every digit in a
  fixed-width slot; a canvas flagged for always-on has no drawing methods ("not a function"), so the
  rails are made of plain widgets; a CIRCLE can't be moved after it's created (use a round
  FILL_RECT). More in CLAUDE.md.
- The screen edge clips marks close to it (a dot 10 px in was cut); the rail keeps every mark ≥ 4 px inside.
- ARC angles: 0° = 3 o'clock, clockwise; ARC and STROKE_RECT draw their stroke inside their box (`DEVICE` in `ui/railGeometry.js`).

Fonts: Barlow and Barlow Condensed (SIL Open Font License, `fonts/OFL.txt`).
Designs: `design/` (renders of the original boards; the voice boards are kept for later).

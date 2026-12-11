# Playtesting the world

How to check the walkable world (`dist/world/`, see
[world-prototype.md](world-prototype.md)) before and after an explorer plays it.
Two parts: a bot that plays it and records the tape, and a short list of
phases, each closed by a real play session.

This is a working note for a throwaway prototype under the play-first plan. It
is not a spec, and nothing here counts as evidence that the world teaches or
that anyone wants to come back.

## Where it comes from

Adapted from the Wharton Generative AI Labs
[gamedev-skillset](https://github.com/wharton-generative-ai-labs/gamedev-skillset)
(v1.0.0, commit `2efa534`, MIT licence, described in their
[report](https://gail.wharton.upenn.edu/research-and-insights/pre-obsoleted-report-1/)).
It is a design reference only: no code or text was copied. What was taken:

- **Feel first, art later.** Their pipeline locks the core verb in plain
  shapes before any art, then visuals, then sound and polish, each phase
  closed by an explicit sign-off.
- **The human path gate.** Their bots passed every loop on a game a person
  could not play, because the bots fed input straight into the game. So a
  person always plays the real build before a phase closes. Here the bot
  also uses only real touch input, and the gate is an explorer's play session.
- **Grounded review rules.** Their tape reviewer cites a timestamp for every
  claim and may not sign off on a vibe. The review prompt below keeps both.

Left out: Unity, Blender, 3D asset search, generated textures, the panel of
designer, artist and QA personas (their own lessons say the agents' work did
not fit together), and the Gemini video upload. The bot's tape has no child
in it, so it may be shown to any model, but a frame review by Claude is
enough at this size.

## The Phaser touch bot

```sh
python3 -m playwright install chromium
python3 test/world-playtest-browser.py                  # iPad landscape size
python3 test/world-playtest-browser.py --size 820x1180  # iPad portrait size
```

Set `CHROME_PATH` to use installed Chrome. Video recording also needs Playwright's FFmpeg (`python3 -m playwright install ffmpeg`). The bot uses a fresh browser at `/world/` and writes a WebM video, frames, `report.json` and `report.md` under the ignored `recordings/world-playtest/` directory. Use `--out` to save the report elsewhere. It only reads the game's position and save state and acts through the touch controls.

The bot moves with the thumbstick in each direction and with a small nudge, uses the nearby request button, gathers three ingredients, watches an unsuccessful stir, brews the first potion, chooses magic, mends the barn and reopens the same farm. It records opening words, motion latency and drift, local sounds starting, time to visible feedback and time to finish. The browser walk, cauldron, farm and parity suites cover keyboard, focus interruptions, drag and pour, and later repairs.

Flags link to a time in the recording. A flag identifies what to check on the tape. The sound counter measures local playback calls, and the timings describe headless Chromium on the test machine. Before the next content stage, use the [world home gate](specs/610-world-on-an-engine.md#12-build-order-for-codex) and keep the actual receipt privately.

The previous DOM-based bot and generic `test/world.walk.json` scenario are usable together at the [pinned prototype tree](https://github.com/anotherpanacea-eng/learning-garden/tree/cd07e5c36cbfcd66b33d7f8ad037f85dd0279558).

## Reviewing the tape

To have a model look over a run, give it the run's `report.md` and its frames
with this prompt:

> You are reviewing a bot's playtest of a small walkable world for young
> explorers on an iPad. Read `report.md`, then look at every frame it lists.
> For each question below, answer from what the frames show and cite the
> second (from the report) for every claim. If no frame shows it, say
> "not seen". Do not judge fun or whether a child would come back; only a
> play session can.
>
> 1. Controls: does anything look stiff, slippery or stuck? Which flags look
>    real on the frames, and which look like bot artefacts?
> 2. Dead ends: is there any moment where nothing on screen says what to do
>    next?
> 3. Reading the screen: can you tell what can be touched from what is
>    scenery? Does anything that matters hide under a button or the edge?
> 4. Words: is any message too long or hard to read over what is behind it?
> 5. The one thing to fix first, with the frame that shows it.
>
> End with "ready for a play session" or "fix first", and the seconds that
> decided it.

The answer is advice for the next change. It never closes a phase.

## Prototype playtest phases

Each phase ends with a bot run with no unexplained flags, then a play session.
The play session is the only sign-off.

1. **Feel** (now). Drawn-in-code art. Walking, gathering, brewing and mending
   feel good with a real thumb.
2. **Content.** More requests and the next chapter hook, still drawn in code.
   Only if the explorer has asked to play again.
3. **Art pass.** Move to Phaser with generated tiles and sprites. The bot runs
   before and after the swap; the feel numbers should not move.
4. **Sound and polish.** Music, effects, small animations.
5. **Hand-off.** If the world earns a spec, it is written then, from what the
   sessions showed.

## The play session

A grown-up watches one free play session on the real iPad and answers these
afterwards. Keep the answers in the family's private notes, never in this
repository or on GitHub, and record no faces or voices.

**Hands**
1. Found the joystick and walked without being shown?
2. Found and used the action button?
3. Walking felt fine: no complaints about slow, slippery or getting stuck?

**Knowing what to do**
4. Knew what the town wanted next, or found out from the scroll button?
5. After a wrong brew, laughed or tried again rather than stopping?
6. Could tell what could be picked up or tapped?

**Reading**
7. Read or followed every message they needed, alone or with a little help?

**Coming back**
8. Asked to play again, unprompted, on a later day?

Any no on 1 to 3 sends the world back to Feel. Item 8 is the play-first test:
the world earns more work only when it is asked for twice.

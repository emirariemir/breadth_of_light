# Breath of Light

A small browser-based interactive audiovisual artwork where visuals react to sound, touch, motion, and optional gesture input.

## Overview

**Breath of Light** is a minimal one-screen digital experience designed for the browser. The piece combines abstract glowing visuals with ambient reactive audio. The goal is to create something intimate, atmospheric, and expressive rather than complex or game-like.

The project is intentionally small in scope so it can be prototyped in a single day by one developer.

## Core Idea

The experience turns user input into an audiovisual response:

- **Microphone loudness** affects brightness, particle motion, and visual spread.
- **Mouse or touch position** bends the visual field and changes color or distortion.
- **Optional webcam hand motion** can influence hue, speed, or additional behavior.
- **Ambient generated audio** reacts to the same inputs to make the experience feel unified.

The final result should feel somewhere between an instrument, an installation, and a visual meditation.

## Goals

- Build a small but polished interactive artwork
- Make the piece feel personal and expressive
- Combine design, motion, sound, and user interaction
- Keep the scope realistic for a one-day build
- Produce something suitable for a Digital Media portfolio

## Recommended Tech Stack

### Fastest Option

- **p5.js** for visuals and interaction
- **Tone.js** for audio
- **HTML / CSS / JavaScript** for the structure

### Optional Add-on

- **MediaPipe Hand Landmarker** for webcam gesture input

## Scope

### Must-have

- Fullscreen animated visual scene
- Mouse and touch interaction
- Microphone-reactive visuals
- Ambient reactive audio
- Start screen with a button such as `Click to Start`

### Nice-to-have

- 2–3 subtle visual modes
- Screenshot/export button
- Webcam hand tracking

### Out of Scope

- User accounts
- Backend services
- Saving user sessions
- Multiplayer features
- Advanced physics simulation
- Mobile app packaging

## Creative Direction

The piece should feel:

- intimate
- meditative
- responsive
- slightly magical
- visually restrained rather than overloaded

Avoid making it feel like a generic coding demo. The emphasis should be on atmosphere and polish.

## Functional Specification

### Inputs

1. **Microphone amplitude**
2. **Mouse / touch position**
3. **Optional hand motion from webcam**

### Outputs

1. **Abstract visuals**: particles, glowing points, flowing lines, or soft trails
2. **Audio response**: ambient drone, filtered noise, or soft reactive soundscape
3. **Color and motion changes** linked to user behavior

## Visual System

The visual layer should use a simple particle or line-based system.

### Suggested Visual Model

Each particle can contain:

- position
- velocity
- size
- opacity
- hue offset

### Base Behavior

- Particles drift slowly using noise or gentle vector motion
- Rendering should use soft transparency and trails
- The overall field should feel alive even when the user does nothing

### Microphone Mapping

Microphone loudness should influence:

- particle size
- glow intensity
- movement speed
- spread away from the center

Suggested behavior:

- **low sound** → calm, dim, compact
- **medium sound** → brighter, more active
- **high sound** → energetic, wider, more radiant

### Mouse / Touch Mapping

Pointer input should influence:

- force direction
- distortion strength
- color shift
- attraction or repulsion behavior

Suggested behavior:

- pointer creates a vortex or bend in the field
- press/touch can switch attraction to repulsion
- fast movement can create burst-like effects

### Optional Hand Gesture Mapping

If webcam tracking is added:

- palm X position → hue shift
- palm Y position → animation speed
- hand openness → particle spread or filter cutoff

## Audio System

The sound design should stay subtle.

### Suggested Audio Components

- one soft synth drone
- one noise layer or airy texture
- reverb and filter controls

### Audio Mapping

Possible mappings:

- microphone loudness → volume, reverb wetness, or modulation depth
- pointer X → pitch or stereo pan
- pointer Y → filter cutoff
- movement speed → shimmer or transient intensity

The audio should support the visual experience, not overpower it.

## Interaction Flow

### Start State

When the page opens:

- show a minimal overlay
- explain that the user can click to start
- request audio and microphone access only after interaction

### Running State

After start:

- background animation begins
- audio context starts
- microphone input is enabled
- pointer interaction affects visuals immediately
- optional webcam can be activated by a toggle if implemented

## Input Processing Notes

### Microphone

Developer should:

1. request microphone permission
2. read live amplitude values
3. smooth the signal to reduce jitter
4. normalize the value into a useful range
5. feed the value into both audio and visual systems

Suggested smoothing approach:

```js
smoothedAmp = lerp(smoothedAmp, currentAmp, 0.1);
```

### Pointer

Track:

- current x/y
- previous x/y
- movement speed
- pressed state

Movement speed can be used as an expressive parameter for bursts or distortion.

### Gesture (optional)

If MediaPipe is used:

1. request webcam permission
2. run landmark detection per frame
3. extract palm or fingertip position
4. smooth the coordinates
5. map the values to color, speed, or effect intensity

## Suggested Project Structure

```text
/project-root
  index.html
  style.css
  main.js
  /js
    visualSystem.js
    audioSystem.js
    inputController.js
    handTracking.js
  /assets
    preview.jpg
```

## Suggested Build Order

### Phase 1 — Setup

- Create project files
- Add fullscreen canvas
- Add dark background and animation loop

### Phase 2 — Visuals

- Build the particle or line system
- Add trails, opacity, and glow
- Tune the idle state

### Phase 3 — Pointer Interaction

- Read pointer position and speed
- Add attraction / repulsion or vortex logic

### Phase 4 — Microphone Reactivity

- Request microphone access
- Read and smooth amplitude
- Map it to visual behavior

### Phase 5 — Audio Layer

- Start Tone.js after click
- Add drone, filter, reverb, and basic mapping

### Phase 6 — Polish

- Refine motion
- Limit chaos
- Improve visual consistency
- Add small instructions or labels

### Phase 7 — Optional Gesture Support

- Add webcam toggle
- Add hand landmark detection
- Connect gesture data to existing system parameters

## Mapping Table

| Input               | Variable          | Output                      |
| ------------------- | ----------------- | --------------------------- |
| Microphone loudness | `amp`             | Particle size               |
| Microphone loudness | `amp`             | Glow intensity              |
| Microphone loudness | `amp`             | Synth volume                |
| Mouse X             | `mouseXNorm`      | Hue shift                   |
| Mouse Y             | `mouseYNorm`      | Filter cutoff               |
| Pointer speed       | `pointerVelocity` | Burst intensity             |
| Touch press         | `isPressed`       | Attraction / repulsion mode |
| Hand palm X         | `handX`           | Color palette               |
| Hand palm Y         | `handY`           | Animation speed             |

## Pseudocode

```js
setup() {
  createCanvas(fullscreen)
  initParticles()
  initAudio()
  showStartOverlay()
}

onStartClick() {
  startAudioContext()
  enableMic()
}

draw() {
  backgroundWithAlpha()

  amp = getSmoothedMicLevel()
  pointer = getPointerData()

  if (handTrackingEnabled) {
    hand = getSmoothedHandData()
  }

  updateGlobalParameters(amp, pointer, hand)
  updateParticles(globalParams)
  renderParticles(globalParams)
  updateAudio(globalParams)
}
```

## Quality Notes

To keep the piece visually strong:

- use a limited color palette
- smooth all reactive values
- use transparency and trails
- avoid too many simultaneous effects
- cap particle speed and brightness
- keep UI minimal

### Palette Suggestions

- deep navy + cyan + violet
- black + warm amber + soft white
- dark green + teal + pale gold

## Deliverables

The developer should provide:

- source code
- local runnable version
- hosted demo if possible
- 3–5 screenshots
- short explanation of controls and concept

## Portfolio Description

You can describe the final piece like this:

> Breath of Light is a small interactive audiovisual experiment that explores how sound, movement, and touch can shape a digital environment in real time. I was interested in building a responsive visual surface that feels both intimate and expressive, somewhere between a personal instrument and a meditative installation.

## Final Note

This is intentionally a small project. The goal is not technical complexity for its own sake, but a clear, polished interactive idea that combines code, aesthetics, and participation in a way that feels appropriate for a Digital Media portfolio.

# Breath of Light

An interactive audiovisual experience that explores how sound, movement, and touch can shape a digital environment in real time.

## Overview

**Breath of Light** is a browser-based digital artwork combining abstract glowing visuals with ambient reactive audio. The piece responds to microphone input, mouse/touch interaction, and movement to create an intimate, meditative experience.

## Features

- ✨ Fullscreen particle-based visuals with glow effects
- 🎙️ Real-time microphone reactivity
- 🖱️ Mouse and touch interaction with particle attraction/repulsion
- 🎵 Ambient reactive audio (Tone.js)
- 🎨 Smooth color and motion transitions
- 📱 Responsive design for desktop browsers

## How to Use

### Starting the Experience

1. Open `index.html` in a modern web browser
2. Click the "Click to Start" button
3. Grant microphone permissions when prompted
4. Move your mouse and speak to interact

### Interaction Methods

- **Mouse/Touch**: Move your pointer to create vortex effects in the particle field
- **Microphone**: Speak or make noise to increase brightness, particle size, and audio intensity
- **Click/Press**: Hold your button to reverse the particle attraction (repulsion mode)
- **Movement Speed**: Fast movements create burst effects in the audio

### Controls

- **🎙️ Microphone Button** (top-right): Toggle microphone on/off
- **M Key**: Quick toggle for microphone
- **Click to Start Button**: Activate the experience

## Technical Details

### Technology Stack

- **p5.js** - Visual rendering and animation
- **Tone.js** - Web audio synthesis and effects
- **Vanilla JavaScript** - Core logic and input handling
- **HTML/CSS** - Markup and styling

### Project Structure

```
/project-root
├── index.html              # Main HTML file
├── style.css               # Styling
├── main.js                 # Main orchestration
├── INSTRUCTIONS.md         # Project specifications
├── README.md               # This file
└── /js
    ├── visualSystem.js     # Particle system and rendering
    ├── audioSystem.js      # Tone.js audio synthesis
    └── inputController.js  # Input handling (mic, pointer, etc)
```

### Audio System

The audio layer consists of:

- Synth drone with harmonic partials
- Noise texture layer
- Low-pass filter for tonal control
- Reverb for spatial effect

**Mappings:**

- Microphone loudness → Synth pitch, volume, and sustain
- Mouse X → Filter frequency (horizontal control)
- Mouse Y → Reverb wetness (vertical control)
- Movement speed → Transient accents

### Visual System

The visual system features:

- 180+ dynamic particles with individual physics
- Perlin noise-based drift
- Glow and transparency effects
- Connecting lines between nearby particles
- Color shifts based on pointer position
- Trail effect for motion sense

**Mappings:**

- Microphone loudness → Particle size and brightness
- Mouse position → Particle attraction/repulsion
- Click/touch → Reverses attraction polarity
- Particle velocity → Visual feedback

## Browser Compatibility

Works best in:

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest with webkit prefixes)
- Edge (latest)

**Requirements:**

- WebGL support for p5.js
- Web Audio API
- getUserMedia support (for microphone)
- ES6 JavaScript support

## Running Locally

### Option 1: Simple HTTP Server

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Node.js (if you have http-server installed)
http-server
```

Then open `http://localhost:8000` in your browser.

### Option 2: VS Code Live Server

1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html`
3. Select "Open with Live Server"

## Performance Tips

- Use the latest browser version for best performance
- Close other browser tabs for smoother animation
- Use headphones for better audio experience
- Test on devices with at least 2GHz processor and 2GB RAM for smooth 60 FPS

## Troubleshooting

### Canvas not displaying

- Check if p5.js library is loading (check browser console)
- Ensure browser supports WebGL

### No sound

- Check if Tone.js loaded correctly
- Grant audio permissions in browser settings
- Ensure system volume is not muted

### Microphone not working

- Grant microphone permissions when prompted
- Check system audio input settings
- Try toggling microphone off/on with the control button

### Laggy performance

- Reduce browser tab count
- Check CPU/memory usage
- Lower system resolution or close other applications

## Creative Notes

The piece emphasizes atmosphere over complexity:

- Limited color palette (cyan, violet, deep navy)
- Smooth, organic motion
- Subtle audio design
- Minimal UI to maintain immersion

The goal is to create an intimate experience that feels responsive and expressive rather than technical or mechanical.

## Future Enhancements

- Hand gesture recognition (MediaPipe)
- Preset visualization modes
- Screenshot/export functionality
- Mobile touch optimization
- Recording session playback
- Collaborative multi-user version

## License

Created as part of a Digital Media portfolio project.

## Author

Created: April 2026

---

**Enjoy exploring Breath of Light!** 🌬️✨

# DualSense Touchpad Guitar

> [!CAUTION]  
> I created this project for myself using AI, but I thought some other people might want to try it out too. Site available by [this address](https://whynotix.github.io/dualsense-touchpad-guitar/)

A virtual guitar you can play directly in your browser using your DualSense or DualSense Edge touchpad, mouse, or keyboard.

## Quick Start

1. Open the website in Chrome or Edge on your computer.
2. Connect your controller via USB or Bluetooth.
3. Click **Connect DualSense** and select your controller from the browser's device list.
4. Slide your finger across the touchpad. The string you're playing will light up on the fretboard.

**Note:** Controller connectivity requires HTTPS or localhost. Your browser may require an initial click on a string or the playing area to enable audio.

## How to Play

- **Touchpad** — Slide vertically to switch between strings. Slide horizontally to select a fret from 0 to 12 in Free Play mode.
- **Mouse or Touchscreen** — Click or touch the playing area and drag to play. You can also click individual strings on the fretboard to select a fret.
- **Keyboard** — Use `A`, `S`, `D`, `F`, `G`, and `H` to play strings from lowest to highest. Press `0–9` to select a fret.

## Sound Settings

- **Tone** — Choose from Acoustic Guitar, Clean Electric Guitar, and Soft String.
- **Chord** — Select Em, Am, C, G, or D and strum across the strings. Chord mode uses predefined fingerings and skips muted strings.
- **Volume** — Adjust the output volume to your preference.

## Troubleshooting

**My controller doesn't appear in the device list.**  
Check your controller connection and use Chrome or Edge. If Bluetooth doesn't work, try a USB data cable. Compatibility depends on your operating system and browser.

**The touchpad doesn't produce sound.**  
Make sure you've selected your controller in the connection dialog. Check your volume settings, then disconnect and reconnect the controller on the website.

**I can't hear any sound, even when clicking strings.**  
Click a string to activate browser audio. Check your browser tab, system volume, and audio output device.

**WebHID is unavailable.**  
You can still play using your mouse, touchscreen, or keyboard.

## Local Development

To run the project locally, install Node.js and execute the following command from the project directory.

```bash
npm start
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

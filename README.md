# Wedding Invitation Site

Static wedding invitation website built with HTML, CSS, and vanilla JavaScript.

The current public version uses Lorem Ipsum placeholder copy throughout the page. Replace the placeholder text, links, map, date, images, and video before using it for a real event.

## Structure

```text
wedding-site/
|-- index.html
|-- css/
|   `-- style.css
|-- js/
|   `-- scroll-video.js
`-- assets/
    |-- favicon.svg
    |-- images/
    `-- video/
```

## Open Locally

Open `index.html` directly in a browser, or serve the folder with any static server.

## Video

The hero video path is `assets/video/wedding-bg.mp4`.

For smooth scroll-controlled playback, encode the video with every frame as a keyframe:

```bash
ffmpeg -i input.mp4 -an -c:v libx264 -g 1 -keyint_min 1 -preset ultrafast -crf 18 assets/video/wedding-bg.mp4
```

If no video is present, the site keeps a visual fallback.

## Customization

- Replace Lorem Ipsum copy in `index.html`.
- Update `weddingDate` in `js/scroll-video.js`.
- Replace gallery assets in `assets/images/`.
- Replace the map iframe URL in the details section.
- Add the final video at `assets/video/wedding-bg.mp4`.

## Features

- Cinematic letter intro.
- Scroll-controlled hero video on desktop.
- Mobile and reduced-motion fallbacks.
- Responsive story, gallery, details, countdown, RSVP, gifts, and footer sections.

# Showcase media

This folder is reserved for the five supplied illustrations and two supplied video demos. No generated placeholder artwork is included in the repository.

## Expected files

Place these images in `assets/artwork/`:

- `rainy-noir-under-amber-streetlight.webp`
- `rugged-bearded-man-in-dramatic-brushstrokes.webp`
- `inkstorm-engine-comic-banner.webp`
- `neon-rain-shadow-alley.webp`
- `sunset-sentinel-above-the-city.webp`

Place these videos in `assets/videos/`:

- `inkstorm-artwork-reveal.mp4`
- `inkstorm-title-demo.mp4`

## Add the media

Download the `inkstorm-media-for-github.zip` bundle provided with this project. Extract it at the repository root and merge its `assets` folder with the existing one. Then run:

```bash
git add assets/artwork assets/videos
git status
git commit -m "Add Inkstorm showcase artwork and demo videos"
git push origin main
```

The archive already contains the correct `assets/artwork/` and `assets/videos/` folder structure. Keep the filenames unchanged: the `examples/image-reveal.json` scene refers to the Rainy Noir image.

Each media file is below GitHub's 100 MB per-file limit, so Git LFS is not required for this bundle.

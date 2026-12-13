# House of Drip Asset Audit

**Status:** Initial audit completed

## Current Approved/Usable Assets

- Homepage hero image: `client/public/images/editorial/wide-editorial.png`
- About hero image: `client/public/images/editorial/craftsmanship.png`
- Lookbook carousel: `client/public/images/lookbook/s1.jpg` through `s9.jpg`
- Craft gallery: `client/public/images/editorial/`
- Product images: `client/public/products/1.jpg` through `10.jpg`, plus existing product SVG/PNG assets
- Logos: `client/public/logo/`

## Still Requiring Replacement

- `client/public/videos/` is empty; no hero or campaign video is available.
- `client/public/images/about/team-placeholder.jpg` is placeholder team imagery.
- `client/public/images/products/pants-placeholder.svg` and `default-placeholder.svg` are fallback placeholders.
- The team and testimonial content is generic and should be replaced with approved names, roles, images, and verified customer wording.
- Several product assets are currently illustrative SVG placeholders rather than final photography.

## Code Fallbacks to Replace or Rename

- Product cards use `pants-placeholder.svg`.
- Product detail and cart views use `default-placeholder.svg`.
- Admin seed rows use placeholder product imagery.
- The media and craft sections currently use editorial assets where final approved campaign photography may differ.

## Homepage Fashion Video

- File: `client/public/videos/denim-fashion.mp4`
- Source: Pexels video ID `6770044`
- Source page: `https://www.pexels.com/video/people-wearing-denim-jacket-while-posing-6770044/`
- License: Pexels License, free for commercial use with the Pexels terms and restrictions
- Poster fallback: `client/public/images/editorial/wide-editorial.png`
- Replace later: place a new MP4 in `client/public/videos/`, then update the `src` and `poster` values in `client/src/components/Hero.jsx`.

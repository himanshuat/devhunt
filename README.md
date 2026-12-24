<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="images/logo-light.svg">
    <img alt="devhunt GitHub Developer Search" src="images/logo-light.svg" width="800">
  </picture>
</p>

<p align="center">
  Fast, accessible GitHub developer search with adaptive light and dark themes.
</p>

<p align="center">
  <a href="https://himanshuat.github.io/devhunt/">Live Site</a>
</p>

## Overview

devhunt is a refactored solution inspired by the Frontend Mentor [GitHub user search app](https://www.frontendmentor.io/challenges/github-user-search-app-Q09YOgaH6) challenge. Enter any GitHub username to inspect their profile avatar, bio, join date, repository and follower counts, and external links inside a compact single-screen layout.

## Features

- Live GitHub profile lookup via the GitHub REST Users API with request cancellation for rapid searches
- Automatic light and dark theme detection using `prefers-color-scheme` with manual toggle and `localStorage` persistence
- WCAG AA calibrated light and dark palettes, keyboard focus indicators, semantic landmarks, and ARIA live announcements
- Clickable repository, follower, and following stat tiles, X (`x.com`) links, and normalized website URLs
- Loading skeleton state, inline client-side username validation, clean in-card not-found view, and dismissible API error toasts
- Local SVG icon sprite (`images/icons.svg`) and adaptive browser-tab favicon (`images/favicon.svg`) with zero third-party icon dependencies

## Tech Stack

- Semantic HTML5
- Modern CSS3 (custom properties, logical properties, CSS Grid, Flexbox, `prefers-reduced-motion`)
- Vanilla JavaScript (ES modules, Fetch API, `AbortController`, `Intl`)
- Custom standalone SVG assets

## Credits

- Challenge design inspired by [Frontend Mentor](https://www.frontendmentor.io/challenges/github-user-search-app-Q09YOgaH6)
- Profile data powered by the public [GitHub REST Users API](https://docs.github.com/en/rest/users/users#get-a-user) (subject to GitHub's unauthenticated rate limit of 60 requests per hour per IP)
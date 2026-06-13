# Local Prospect Finder

A lightweight website for identifying underserved local businesses that are good
prospects for web design, SEO, listings cleanup, and digital marketing services.

## What it does

- Accepts a city/location and business category.
- Generates 15 or 20 directory-style prospects.
- Scores each business by opportunity signals:
  - no website
  - broken, parked, placeholder, or outdated website
  - weak social presence
  - low review count
  - missing business hours
  - no public email
- Sorts results by prospect quality.
- Creates a top-five outreach priority list.
- Exports the report as CSV.

## Run locally

Open `index.html` in a browser, or serve the folder with any static server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Production data integrations

This repository currently contains a front-end MVP with a local scoring engine
and generated sample data. A production version should add a backend that calls
approved business directory and enrichment providers, such as Google Places API,
Apple Business Connect exports, Yelp Fusion, website metadata checks, and email
verification/enrichment APIs.

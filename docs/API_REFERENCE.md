# API Reference

## Public

- `GET /` checks service status
- `GET /health` checks API health
- `GET /model/info` returns model metadata and performance
- `GET /diseases` returns disease library data

## Auth

- `POST /auth/register`
- `POST /auth/login`

## Dogs

- `GET /dogs?user_id=<id>`
- `POST /dogs`

## Screenings

- `POST /screenings`
- `GET /screenings?user_id=<id>`
- `GET /screenings` for admin view

## Reminders

- `POST /reminders`
- `GET /reminders?user_id=<id>`

## Admin

- `GET /analytics/admin`

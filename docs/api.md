# API Setup

This project uses [json-server](https://github.com/typicode/json-server) as a mock REST API for development.

## Running the API

The API runs automatically when you run `pnpm dev`. It starts on `http://localhost:3001`.

You can also run it separately:

```bash
pnpm dev:api
```

## API Endpoints

- `GET /contracts/:id` - Fetch a contract by ID
- `PUT /contracts/:id` - Update a contract

## Database File

The API uses `db.json` as its database. This file is automatically watched and updated when you make changes through the API.

## Environment Variables

You can configure the API URL by setting `VITE_API_URL` in a `.env` file:

```
VITE_API_URL=http://localhost:3001
```

If not set, it defaults to `http://localhost:3001`.

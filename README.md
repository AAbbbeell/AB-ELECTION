Secure online voting platform for institutions, enabling verified voting via matric numbers with restricted access and an admin dashboard for transparency and real-time monitoring.

## API Documentation

This repository includes an OpenAPI (Swagger) specification for the custom Supabase function exposed by the project.

- File: `openapi.yaml`
- Purpose: Document the `invite-users` Supabase function endpoint used by the admin invitation flow.

### Local Swagger UI

A local Swagger UI page is available at:

- `http://localhost:5173/swagger.html`

Start the app with:

```bash
npm run dev
```

Then open the URL above to view the API documentation interactively.

### How to use

1. Open `openapi.yaml` in a Swagger UI-compatible tool or visit the local Swagger page.
2. Set the server URL to your Supabase Functions endpoint, for example:
   - `https://<your-supabase-project-ref>.functions.supabase.co`
   - or `http://localhost:54321/functions/v1` for local development.
3. Use the `POST /invite-users` operation to invite users by email.

### Request body example

```json
{
  "emails": [
    "user1@example.com",
    "user2@example.com"
  ]
}
```

### Response example

```json
{
  "results": [
    { "email": "user1@example.com", "success": true },
    { "email": "user2@example.com", "success": false, "error": "..." }
  ]
}
```

### Security

The spec includes Supabase authentication headers:

- `Authorization: Bearer <token>`
- `apikey: <anon-key>`

Use these headers when invoking the function through Swagger UI or a similar client.

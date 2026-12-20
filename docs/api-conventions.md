# API conventions

Base path: `/api/v1`

Production host: `https://api.pucit.app`

## Responses

Successful responses return the resource or a small result object.

Errors use one shape:

```json
{
  "error": {
    "code": "invalid_credentials",
    "message": "Email or password is incorrect.",
    "details": null
  }
}
```

## Pagination

List endpoints will use cursor pagination. A page never returns the full collection.

## Auth

- Access tokens are short-lived JWTs.
- Refresh tokens rotate on every refresh and are revoked on logout and password reset.
- Protected routes require `Authorization: Bearer <access_token>`.

## IDs

Exposed resource IDs are UUIDs.

## Time

Timestamps are stored in UTC.

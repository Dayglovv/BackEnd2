# Assignment 2 - Web Application Architecture with Express

The contacts API from Assignment 1, rebuilt with **Express 5** in an MVC-style structure with custom middleware. Data is stored in `data/contacts.json`.

## Student

| | |
|---|---|
| Full name | Your Full Name |
| Group | Your Group |
| Last digit of student ID | 8 |
| Variant | 8 - Contacts, `/api/contacts`, filter by `group` |

## Install and run

Requires Node.js 22 or newer.

```bash
npm install      # installs Express 5, the only runtime dependency
npm start        # node src/server.js
npm run dev      # node --watch src/server.js, restarts on file changes
```

The server listens on `process.env.PORT`, or on port 3000 if it is not set.

## Endpoints

| Method | Path | Middleware | Success | Errors |
|---|---|---|---|---|
| GET | `/` | | 200, API info | |
| GET | `/api/contacts` | | 200, list; optional `?group=<value>` | |
| GET | `/api/contacts/:id` | | 200 | 404 |
| POST | `/api/contacts` | validation | 201 + `Location` | 400 |
| PUT | `/api/contacts/:id` | validation (all fields) | 200 | 400, 404 |
| PATCH | `/api/contacts/:id` | validation (fields sent) | 200 | 400, 404 |
| DELETE | `/api/contacts/:id` | | 204, empty body | 404 |

An unsupported method on a known path returns 405 with an `Allow` header. An unknown path returns 404. Validation runs before the controller, so an invalid body returns 400 even when the id does not exist.

Contact fields: `name` (non-empty string), `email` (string containing `@`), `phone` (non-empty string), `group` (`family`, `friends` or `work`). The fields `id`, `createdAt` and `updatedAt` are set by the server only.

## Project structure

```
src/
  app.js                         creates the app, registers middleware and routes
  server.js                      reads PORT and starts the app
  config.js                      student info and resource path
  routes/contacts.routes.js      maps method + path to middleware and a controller function
  controllers/                   read req, call the model, choose the status, send JSON
    contacts.controller.js
    info.controller.js
  models/contacts.model.js       data access with fs/promises and the validation rules
  middleware/
    requestId.js                 req.id and the X-Request-Id header
    logger.js                    request log with the short request ID
    validate.js                  reusable body validation, uses the model's rules
    methodNotAllowed.js          405 with the Allow header
    notFound.js                  404 for unknown paths
    errorHandler.js              the single error-handling middleware
  utils/HttpError.js             error with an HTTP status
data/contacts.json               sample data (6 records)
postman/assignment2.postman_collection.json
```

## Architecture

Every request first passes through the request ID middleware, the logger and `express.json()`, which are registered in `app.js` in this order. Express then matches the path: `GET /` goes to the info controller, and everything under `/api/contacts` goes to the router in `contacts.routes.js`. The route connects the method and path to the validation middleware (for POST, PUT and PATCH) and to a controller function, and contains no logic itself. The controller reads `req`, calls the model, which reads or writes `data/contacts.json` and knows nothing about `req` or `res`, and then chooses the status code and sends the JSON response. Unknown paths reach the not-found middleware, and any error, including one thrown in async code, reaches the error handler, which is registered last.

## What Express replaced

| In Assignment 1 I wrote by hand | In Assignment 2 Express does it |
|---|---|
| Reading the body from the request stream (`data` and `end` events) and `JSON.parse` | `express.json()` fills `req.body` |
| Parsing `req.url` with `new URL` and reading query parameters | `req.query` and `req.params` |
| Matching method and path with regular expressions and extracting `:id` | `express.Router()` with `router.route('/:id')` |
| `res.writeHead(...)` and `res.end(JSON.stringify(...))` | `res.status(...).json(...)` and `res.set(...)` |
| Building the 405 response and the `Allow` list in my own router | `router.route(path).all(...)` falls through to a 405 middleware |
| `try/catch` around every handler and a top-level catch in the server | rejected promises from async handlers are passed to the error handler automatically |

## Testing with Postman

Import `postman/assignment2.postman_collection.json` (Collection v2.1). It has one request for each endpoint plus a filter request, and 5 error cases: invalid JSON, validation error, record not found (404), unsupported method (405) and unknown path (404). Run the "Endpoints" folder in order: the POST request saves the new `id` for the following requests.

## AI usage statement

I used Claude (Anthropic) to generate the initial implementation and the documentation, and I then reviewed, tested and can explain the code. <!-- Edit this statement so that it is true for your own work. -->

# Margin Reading Tracker — API Contract

> **Single source of truth** for both the React frontend and the FastAPI backend.
> Every endpoint, request/response shape, and convention is defined here.
> Both tiers MUST read this file before generating code.

---

## 1. Global Conventions

| Item | Value |
| ---- | ----- |
| **Base path** | `/api/v1` (all resource endpoints) |
| **Health path** | `/api/health` (outside versioned prefix) |
| **Trailing slashes** | **NONE** — backend routers use empty-string paths (`@router.get("")`); clients never append `/` |
| **Authentication** | None (single-user, privacy-first app) |
| **CORS allowed origin** | `http://localhost:5173` (Vite dev server) |
| **Content-Type** | `application/json` (except CSV upload: `multipart/form-data`) |
| **Date format** | ISO 8601 — dates `YYYY-MM-DD`, datetimes `YYYY-MM-DDTHH:MM:SSZ` |
| **ID type** | `integer` (SQLite autoincrement) |

### Environment Variables

| Variable | Tier | Default |
| -------- | ---- | ------- |
| `VITE_API_URL` | Frontend | `http://localhost:8000` |
| `DATABASE_URL` | Backend | `sqlite+aiosqlite:///./data/margin.db` |
| `ALLOWED_ORIGINS` | Backend | `http://localhost:5173` |

### Pagination Wrapper

Every **list** endpoint returns this shape:

```jsonc
{
  "items": [],       // T[]
  "total": 0,        // int — total matching records
  "page": 1,         // int — current page (1-based)
  "page_size": 20    // int — items per page
}
```

| Param | Query key | Type | Default | Min | Max |
| ----- | --------- | ---- | ------- | --- | --- |
| Page | `page` | int | `1` | `1` | — |
| Page size | `page_size` | int | `20` | `1` | `100` |

The frontend MUST NOT request `page_size > 100`; the backend rejects it with `422`.

### Error Format

All errors return:

```json
{ "detail": "Human-readable error message" }
```

Standard status codes: `400` (bad request / validation), `404` (not found), `409` (conflict / duplicate), `422` (unprocessable entity), `500` (internal).

---

## 2. Health Check

### `GET /api/health`

Returns backend + database status.

**Response `200 OK`:**

```json
{
  "status": "healthy",
  "database": "connected"
}
```

---

## 3. Books

### 3.1 `GET /api/v1/books`

List books with optional search/filter. **Paginated.**

**Query Parameters:**

| Param | Type | Required | Description |
| ----- | ---- | -------- | ----------- |
| `page` | int | No | Page number (default `1`) |
| `page_size` | int | No | Items per page (default `20`, max `100`) |
| `search` | string | No | Search by title or author (case-insensitive LIKE) |
| `shelf_id` | int | No | Filter by shelf |
| `tag_id` | int | No | Filter by tag |

**Response `200 OK`:**

```json
{
  "items": [
    {
      "id": 1,
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald",
      "isbn": "9780743273565",
      "cover_url": "https://covers.openlibrary.org/b/id/7222246-L.jpg",
      "total_pages": 180,
      "current_page": 90,
      "progress_percent": 50,
      "shelves": [
        { "id": 1, "name": "Reading" }
      ],
      "tags": [
        { "id": 1, "name": "Classic" }
      ],
      "rating": 4,
      "created_at": "2024-06-01T12:34:56Z",
      "updated_at": "2024-06-02T08:00:00Z"
    }
  ],
  "total": 42,
  "page": 1,
  "page_size": 20
}
```

### 3.2 `GET /api/v1/books/{book_id}`

Get a single book by ID.

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `book_id` | int | Yes |

**Response `200 OK`:**

```json
{
  "id": 1,
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "isbn": "9780743273565",
  "cover_url": "https://covers.openlibrary.org/b/id/7222246-L.jpg",
  "total_pages": 180,
  "current_page": 90,
  "progress_percent": 50,
  "shelves": [
    { "id": 1, "name": "Reading" }
  ],
  "tags": [
    { "id": 1, "name": "Classic" }
  ],
  "rating": 4,
  "created_at": "2024-06-01T12:34:56Z",
  "updated_at": "2024-06-02T08:00:00Z"
}
```

**Error `404`:** `{ "detail": "Book not found" }`

### 3.3 `POST /api/v1/books`

Manually add a book.

**Request Body:**

```json
{
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "isbn": "9780743273565",
  "cover_url": "https://covers.openlibrary.org/b/id/7222246-L.jpg",
  "total_pages": 180
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `title` | string | Yes | Non-empty, max 500 chars |
| `author` | string | Yes | Non-empty, max 500 chars |
| `isbn` | string | No | Max 20 chars |
| `cover_url` | string | No | Valid URL |
| `total_pages` | int | No | >= 1 |

**Response `201 Created`:**

```json
{
  "id": 42,
  "title": "The Great Gatsby",
  "author": "F. Scott Fitzgerald",
  "isbn": "9780743273565",
  "cover_url": "https://covers.openlibrary.org/b/id/7222246-L.jpg",
  "total_pages": 180,
  "current_page": 0,
  "progress_percent": 0,
  "shelves": [],
  "tags": [],
  "rating": null,
  "created_at": "2024-06-01T12:34:56Z",
  "updated_at": null
}
```

**Error `400`:** `{ "detail": "Title is required" }`
**Error `409`:** `{ "detail": "A book with this ISBN already exists" }`

### 3.4 `POST /api/v1/books/import`

Import books from a Goodreads CSV file.

**Request:** `multipart/form-data`

| Field | Type | Required |
| ----- | ---- | -------- |
| `file` | file (CSV) | Yes |

**Response `201 Created`:**

```json
{
  "imported_count": 15,
  "skipped_count": 2,
  "errors": [
    "Row 7: Missing title"
  ]
}
```

**Error `400`:** `{ "detail": "Invalid CSV file" }`

### 3.5 `PUT /api/v1/books/{book_id}`

Update a book's metadata.

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `book_id` | int | Yes |

**Request Body (partial update — all fields optional):**

```json
{
  "title": "Updated Title",
  "author": "Updated Author",
  "isbn": "9780743273565",
  "cover_url": "https://example.com/cover.jpg",
  "total_pages": 200
}
```

**Response `200 OK`:** Full book object (same shape as `GET /api/v1/books/{book_id}`).

**Error `404`:** `{ "detail": "Book not found" }`

### 3.6 `DELETE /api/v1/books/{book_id}`

Delete a book and all associated data (sessions, highlights, ratings, reviews, shelf/tag associations).

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `book_id` | int | Yes |

**Response `204 No Content`:** Empty body.

**Error `404`:** `{ "detail": "Book not found" }`

### 3.7 `GET /api/v1/books/search`

Search external APIs (Open Library, Google Books) for books to add.

**Query Parameters:**

| Param | Type | Required | Description |
| ----- | ---- | -------- | ----------- |
| `q` | string | Yes | Search query (title, author, ISBN) |

**Response `200 OK`:**

```json
{
  "results": [
    {
      "title": "The Great Gatsby",
      "author": "F. Scott Fitzgerald",
      "isbn": "9780743273565",
      "cover_url": "https://covers.openlibrary.org/b/id/7222246-L.jpg",
      "total_pages": 180,
      "source": "open_library"
    }
  ]
}
```

**Error `400`:** `{ "detail": "Search query is required" }`

---

## 4. Shelves

### 4.1 `GET /api/v1/shelves`

List all shelves. **Not paginated** (expected count is small).

**Response `200 OK`:**

```json
[
  {
    "id": 1,
    "name": "Want to Read",
    "is_default": true,
    "book_count": 12,
    "created_at": "2024-01-01T00:00:00Z"
  },
  {
    "id": 2,
    "name": "Reading",
    "is_default": true,
    "book_count": 3,
    "created_at": "2024-01-01T00:00:00Z"
  },
  {
    "id": 3,
    "name": "Finished",
    "is_default": true,
    "book_count": 27,
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

### 4.2 `POST /api/v1/shelves`

Create a custom shelf.

**Request Body:**

```json
{
  "name": "Favorites"
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `name` | string | Yes | Non-empty, max 32 chars, unique |

**Response `201 Created`:**

```json
{
  "id": 4,
  "name": "Favorites",
  "is_default": false,
  "book_count": 0,
  "created_at": "2024-06-01T12:00:00Z"
}
```

**Error `409`:** `{ "detail": "A shelf with this name already exists" }`

### 4.3 `PUT /api/v1/shelves/{shelf_id}`

Rename a shelf (custom shelves only).

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `shelf_id` | int | Yes |

**Request Body:**

```json
{
  "name": "All-Time Favorites"
}
```

**Response `200 OK`:** Full shelf object.

**Error `400`:** `{ "detail": "Cannot rename a default shelf" }`
**Error `404`:** `{ "detail": "Shelf not found" }`
**Error `409`:** `{ "detail": "A shelf with this name already exists" }`

### 4.4 `DELETE /api/v1/shelves/{shelf_id}`

Delete a custom shelf (default shelves cannot be deleted).

**Response `204 No Content`:** Empty body.

**Error `400`:** `{ "detail": "Cannot delete a default shelf" }`
**Error `404`:** `{ "detail": "Shelf not found" }`

### 4.5 `POST /api/v1/books/{book_id}/shelves`

Assign a book to one or more shelves (replaces current shelf assignments).

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `book_id` | int | Yes |

**Request Body:**

```json
{
  "shelf_ids": [1, 4]
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `shelf_ids` | int[] | Yes | Non-empty array of valid shelf IDs |

**Response `200 OK`:**

```json
{
  "book_id": 1,
  "shelf_ids": [1, 4]
}
```

**Error `404`:** `{ "detail": "Book not found" }` or `{ "detail": "Shelf not found" }`

---

## 5. Tags

### 5.1 `GET /api/v1/tags`

List all tags. **Not paginated** (expected count is small).

**Response `200 OK`:**

```json
[
  {
    "id": 1,
    "name": "Classic",
    "book_count": 8,
    "created_at": "2024-01-15T10:00:00Z"
  }
]
```

### 5.2 `POST /api/v1/tags`

Create a new tag.

**Request Body:**

```json
{
  "name": "Science Fiction"
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `name` | string | Yes | Non-empty, max 32 chars, unique |

**Response `201 Created`:**

```json
{
  "id": 5,
  "name": "Science Fiction",
  "book_count": 0,
  "created_at": "2024-06-01T12:00:00Z"
}
```

**Error `409`:** `{ "detail": "A tag with this name already exists" }`

### 5.3 `DELETE /api/v1/tags/{tag_id}`

Delete a tag (removes association from all books).

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `tag_id` | int | Yes |

**Response `204 No Content`:** Empty body.

**Error `404`:** `{ "detail": "Tag not found" }`

### 5.4 `POST /api/v1/books/{book_id}/tags`

Assign tags to a book (replaces current tag assignments).

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `book_id` | int | Yes |

**Request Body:**

```json
{
  "tag_ids": [1, 5]
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `tag_ids` | int[] | Yes | Non-empty array of valid tag IDs |

**Response `200 OK`:**

```json
{
  "book_id": 1,
  "tag_ids": [1, 5]
}
```

**Error `404`:** `{ "detail": "Book not found" }` or `{ "detail": "Tag not found" }`

---

## 6. Reading Sessions

### 6.1 `POST /api/v1/books/{book_id}/sessions`

Log a reading session.

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `book_id` | int | Yes |

**Request Body:**

```json
{
  "date": "2024-06-01",
  "duration_minutes": 30,
  "pages_read": 25,
  "notes": ""
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `date` | string (YYYY-MM-DD) | Yes | Valid date |
| `duration_minutes` | int | Yes | >= 1 |
| `pages_read` | int | Yes | >= 1 |
| `notes` | string | No | Max 2000 chars |

**Response `201 Created`:**

```json
{
  "id": 123,
  "book_id": 42,
  "date": "2024-06-01",
  "duration_minutes": 30,
  "pages_read": 25,
  "notes": "",
  "created_at": "2024-06-01T13:00:00Z"
}
```

**Error `404`:** `{ "detail": "Book not found" }`
**Error `400`:** `{ "detail": "duration_minutes must be >= 1" }`

### 6.2 `GET /api/v1/books/{book_id}/sessions`

List reading sessions for a book. **Paginated.**

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `book_id` | int | Yes |

**Query Parameters:**

| Param | Type | Required | Description |
| ----- | ---- | -------- | ----------- |
| `page` | int | No | Default `1` |
| `page_size` | int | No | Default `20`, max `100` |

**Response `200 OK`:**

```json
{
  "items": [
    {
      "id": 123,
      "book_id": 42,
      "date": "2024-06-01",
      "duration_minutes": 30,
      "pages_read": 25,
      "notes": "",
      "created_at": "2024-06-01T13:00:00Z"
    }
  ],
  "total": 5,
  "page": 1,
  "page_size": 20
}
```

**Error `404`:** `{ "detail": "Book not found" }`

---

## 7. Reading Progress

### 7.1 `POST /api/v1/books/{book_id}/progress`

Update a book's reading progress (current page / percentage).

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `book_id` | int | Yes |

**Request Body:**

```json
{
  "current_page": 100,
  "progress_percent": 55
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `current_page` | int | No | >= 0 |
| `progress_percent` | int | No | 0–100 |

At least one of `current_page` or `progress_percent` must be provided.

**Response `200 OK`:**

```json
{
  "book_id": 42,
  "current_page": 100,
  "progress_percent": 55,
  "updated_at": "2024-06-01T14:00:00Z"
}
```

**Error `404`:** `{ "detail": "Book not found" }`
**Error `400`:** `{ "detail": "Provide at least current_page or progress_percent" }`

---

## 8. Highlights

### 8.1 `POST /api/v1/books/{book_id}/highlights`

Capture a highlight or quote.

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `book_id` | int | Yes |

**Request Body:**

```json
{
  "text": "So we beat on, boats against the current...",
  "page": 180
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `text` | string | Yes | Non-empty, max 5000 chars |
| `page` | int | No | >= 1 |

**Response `201 Created`:**

```json
{
  "id": 10,
  "book_id": 42,
  "text": "So we beat on, boats against the current...",
  "page": 180,
  "created_at": "2024-06-01T15:00:00Z"
}
```

**Error `404`:** `{ "detail": "Book not found" }`

### 8.2 `GET /api/v1/books/{book_id}/highlights`

List highlights for a book. **Paginated.**

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `book_id` | int | Yes |

**Query Parameters:**

| Param | Type | Required | Description |
| ----- | ---- | -------- | ----------- |
| `page` | int | No | Default `1` |
| `page_size` | int | No | Default `20`, max `100` |

**Response `200 OK`:**

```json
{
  "items": [
    {
      "id": 10,
      "book_id": 42,
      "text": "So we beat on, boats against the current...",
      "page": 180,
      "created_at": "2024-06-01T15:00:00Z"
    }
  ],
  "total": 3,
  "page": 1,
  "page_size": 20
}
```

**Error `404`:** `{ "detail": "Book not found" }`

---

## 9. Ratings

### 9.1 `POST /api/v1/books/{book_id}/rating`

Set or update a book's rating (upsert — one rating per book).

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `book_id` | int | Yes |

**Request Body:**

```json
{
  "rating": 4
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `rating` | int | Yes | 1–5 |

**Response `200 OK`:**

```json
{
  "id": 7,
  "book_id": 42,
  "rating": 4,
  "created_at": "2024-06-01T16:00:00Z"
}
```

**Error `404`:** `{ "detail": "Book not found" }`
**Error `400`:** `{ "detail": "Rating must be between 1 and 5" }`

### 9.2 `GET /api/v1/books/{book_id}/rating`

Get a book's rating.

**Response `200 OK`:**

```json
{
  "id": 7,
  "book_id": 42,
  "rating": 4,
  "created_at": "2024-06-01T16:00:00Z"
}
```

Returns `null` body with `200` if no rating exists:

```json
null
```

**Error `404`:** `{ "detail": "Book not found" }`

---

## 10. Reviews

### 10.1 `POST /api/v1/books/{book_id}/review`

Set or update a book's private review/notes (upsert — one review per book).

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `book_id` | int | Yes |

**Request Body:**

```json
{
  "review": "A masterpiece of American literature. The symbolism of the green light..."
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `review` | string | Yes | Non-empty, max 10000 chars |

**Response `200 OK`:**

```json
{
  "id": 3,
  "book_id": 42,
  "review": "A masterpiece of American literature. The symbolism of the green light...",
  "created_at": "2024-06-01T17:00:00Z"
}
```

**Error `404`:** `{ "detail": "Book not found" }`

### 10.2 `GET /api/v1/books/{book_id}/review`

Get a book's review.

**Response `200 OK`:**

```json
{
  "id": 3,
  "book_id": 42,
  "review": "A masterpiece of American literature. The symbolism of the green light...",
  "created_at": "2024-06-01T17:00:00Z"
}
```

Returns `null` body with `200` if no review exists:

```json
null
```

**Error `404`:** `{ "detail": "Book not found" }`

---

## 11. Goals

### 11.1 `GET /api/v1/goals`

List all reading goals. **Not paginated** (one per year).

**Response `200 OK`:**

```json
[
  {
    "id": 1,
    "year": 2024,
    "target_books": 20,
    "books_read": 7,
    "progress_percent": 35,
    "created_at": "2024-01-01T00:00:00Z"
  }
]
```

### 11.2 `POST /api/v1/goals`

Create a yearly reading goal.

**Request Body:**

```json
{
  "year": 2024,
  "target_books": 20
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `year` | int | Yes | >= 2000 |
| `target_books` | int | Yes | >= 1 |

**Response `201 Created`:**

```json
{
  "id": 1,
  "year": 2024,
  "target_books": 20,
  "books_read": 0,
  "progress_percent": 0,
  "created_at": "2024-01-01T00:00:00Z"
}
```

**Error `409`:** `{ "detail": "A goal for this year already exists" }`

### 11.3 `PUT /api/v1/goals/{goal_id}`

Update a reading goal.

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `goal_id` | int | Yes |

**Request Body:**

```json
{
  "target_books": 25
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `target_books` | int | Yes | >= 1 |

**Response `200 OK`:** Full goal object.

**Error `404`:** `{ "detail": "Goal not found" }`

---

## 12. Streak

### 12.1 `GET /api/v1/streak`

Get the current reading streak info.

**Response `200 OK`:**

```json
{
  "current_streak": 12,
  "longest_streak": 28,
  "last_read_date": "2024-06-10"
}
```

If no sessions exist:

```json
{
  "current_streak": 0,
  "longest_streak": 0,
  "last_read_date": null
}
```

---

## 13. Reminders

### 13.1 `GET /api/v1/reminder`

Get the current reminder configuration.

**Response `200 OK`:**

```json
{
  "id": 1,
  "reminder_time": "21:00",
  "enabled": true,
  "created_at": "2024-01-01T00:00:00Z"
}
```

Returns `null` with `200` if no reminder is configured:

```json
null
```

### 13.2 `POST /api/v1/reminder`

Create a daily reading reminder.

**Request Body:**

```json
{
  "reminder_time": "21:00",
  "enabled": true
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `reminder_time` | string | Yes | `HH:MM` 24-hour format |
| `enabled` | bool | No | Default `true` |

**Response `201 Created`:**

```json
{
  "id": 1,
  "reminder_time": "21:00",
  "enabled": true,
  "created_at": "2024-06-01T00:00:00Z"
}
```

**Error `409`:** `{ "detail": "A reminder already exists. Use PUT to update." }`

### 13.3 `PUT /api/v1/reminder/{reminder_id}`

Update a reminder.

**Path Parameters:**

| Param | Type | Required |
| ----- | ---- | -------- |
| `reminder_id` | int | Yes |

**Request Body:**

```json
{
  "reminder_time": "22:00",
  "enabled": false
}
```

| Field | Type | Required | Constraints |
| ----- | ---- | -------- | ----------- |
| `reminder_time` | string | No | `HH:MM` 24-hour format |
| `enabled` | bool | No | — |

**Response `200 OK`:** Full reminder object.

**Error `404`:** `{ "detail": "Reminder not found" }`

---

## 14. Stats

### 14.1 `GET /api/v1/stats`

Get reading statistics for a given year.

**Query Parameters:**

| Param | Type | Required | Description |
| ----- | ---- | -------- | ----------- |
| `year` | int | Yes | e.g. `2024` |

**Response `200 OK`:**

```json
{
  "year": 2024,
  "total_books_read": 22,
  "total_pages_read": 6500,
  "total_reading_minutes": 9800,
  "books_read_over_time": [
    { "month": "2024-01", "count": 2 }
  ],
  "pages_read_over_time": [
    { "month": "2024-01", "count": 580 }
  ],
  "genre_distribution": [
    { "genre": "Fantasy", "count": 5 }
  ],
  "ratings_distribution": [
    { "rating": 5, "count": 2 },
    { "rating": 4, "count": 4 },
    { "rating": 3, "count": 1 },
    { "rating": 2, "count": 0 },
    { "rating": 1, "count": 0 }
  ],
  "streak_heatmap": [
    { "date": "2024-01-01", "sessions": 1 },
    { "date": "2024-01-02", "sessions": 0 }
  ]
}
```

**Error `400`:** `{ "detail": "year query parameter is required" }`

---

## 15. Year in Review

### 15.1 `GET /api/v1/year-in-review`

Get a year-in-review summary.

**Query Parameters:**

| Param | Type | Required | Description |
| ----- | ---- | -------- | ----------- |
| `year` | int | Yes | e.g. `2024` |

**Response `200 OK`:**

```json
{
  "year": 2024,
  "total_books_read": 22,
  "total_pages_read": 6500,
  "total_reading_minutes": 9800,
  "top_genres": ["Fantasy", "Nonfiction", "Classic"],
  "average_rating": 4.2,
  "longest_streak": 28,
  "total_highlights": 45,
  "favorite_book": {
    "id": 12,
    "title": "Project Hail Mary",
    "author": "Andy Weir",
    "rating": 5
  },
  "monthly_breakdown": [
    { "month": "2024-01", "books": 2, "pages": 580 }
  ]
}
```

**Error `400`:** `{ "detail": "year query parameter is required" }`

---

## 16. Endpoint Summary Table

| # | Method | Path | Description | Paginated | Status Codes |
| - | ------ | ---- | ----------- | --------- | ------------ |
| 1 | `GET` | `/api/health` | Health check | No | 200 |
| 2 | `GET` | `/api/v1/books` | List/search books | **Yes** | 200 |
| 3 | `GET` | `/api/v1/books/{book_id}` | Get book detail | No | 200, 404 |
| 4 | `POST` | `/api/v1/books` | Add book manually | No | 201, 400, 409 |
| 5 | `POST` | `/api/v1/books/import` | Import Goodreads CSV | No | 201, 400 |
| 6 | `PUT` | `/api/v1/books/{book_id}` | Update book | No | 200, 404 |
| 7 | `DELETE` | `/api/v1/books/{book_id}` | Delete book | No | 204, 404 |
| 8 | `GET` | `/api/v1/books/search` | External book search | No | 200, 400 |
| 9 | `GET` | `/api/v1/shelves` | List shelves | No | 200 |
| 10 | `POST` | `/api/v1/shelves` | Create shelf | No | 201, 409 |
| 11 | `PUT` | `/api/v1/shelves/{shelf_id}` | Update shelf | No | 200, 400, 404, 409 |
| 12 | `DELETE` | `/api/v1/shelves/{shelf_id}` | Delete shelf | No | 204, 400, 404 |
| 13 | `POST` | `/api/v1/books/{book_id}/shelves` | Assign shelves to book | No | 200, 404 |
| 14 | `GET` | `/api/v1/tags` | List tags | No | 200 |
| 15 | `POST` | `/api/v1/tags` | Create tag | No | 201, 409 |
| 16 | `DELETE` | `/api/v1/tags/{tag_id}` | Delete tag | No | 204, 404 |
| 17 | `POST` | `/api/v1/books/{book_id}/tags` | Assign tags to book | No | 200, 404 |
| 18 | `POST` | `/api/v1/books/{book_id}/sessions` | Log reading session | No | 201, 400, 404 |
| 19 | `GET` | `/api/v1/books/{book_id}/sessions` | List sessions for book | **Yes** | 200, 404 |
| 20 | `POST` | `/api/v1/books/{book_id}/progress` | Update reading progress | No | 200, 400, 404 |
| 21 | `POST` | `/api/v1/books/{book_id}/highlights` | Add highlight | No | 201, 404 |
| 22 | `GET` | `/api/v1/books/{book_id}/highlights` | List highlights for book | **Yes** | 200, 404 |
| 23 | `POST` | `/api/v1/books/{book_id}/rating` | Set/update rating | No | 200, 400, 404 |
| 24 | `GET` | `/api/v1/books/{book_id}/rating` | Get rating | No | 200, 404 |
| 25 | `POST` | `/api/v1/books/{book_id}/review` | Set/update review | No | 200, 404 |
| 26 | `GET` | `/api/v1/books/{book_id}/review` | Get review | No | 200, 404 |
| 27 | `GET` | `/api/v1/goals` | List goals | No | 200 |
| 28 | `POST` | `/api/v1/goals` | Create goal | No | 201, 409 |
| 29 | `PUT` | `/api/v1/goals/{goal_id}` | Update goal | No | 200, 404 |
| 30 | `GET` | `/api/v1/streak` | Get streak | No | 200 |
| 31 | `GET` | `/api/v1/reminder` | Get reminder | No | 200 |
| 32 | `POST` | `/api/v1/reminder` | Create reminder | No | 201, 409 |
| 33 | `PUT` | `/api/v1/reminder/{reminder_id}` | Update reminder | No | 200, 404 |
| 34 | `GET` | `/api/v1/stats` | Get yearly stats | No | 200, 400 |
| 35 | `GET` | `/api/v1/year-in-review` | Year-in-review summary | No | 200, 400 |

---

## 17. Router → Prefix Mapping (Backend)

Each FastAPI router file sets **no prefix** on `APIRouter()`. The prefix is set **once** in `app/main.py` via `include_router()`.

| Router file | `include_router` prefix | Tags |
| ----------- | ----------------------- | ---- |
| `routers/books.py` | `/api/v1/books` | `["Books"]` |
| `routers/shelves.py` | `/api/v1/shelves` | `["Shelves"]` |
| `routers/tags.py` | `/api/v1/tags` | `["Tags"]` |
| `routers/goals.py` | `/api/v1/goals` | `["Goals"]` |
| `routers/streak.py` | `/api/v1/streak` | `["Streak"]` |
| `routers/reminder.py` | `/api/v1/reminder` | `["Reminder"]` |
| `routers/stats.py` | `/api/v1/stats` | `["Stats"]` |
| `routers/year_in_review.py` | `/api/v1/year-in-review` | `["Year in Review"]` |
| `routers/health.py` | `/api` | `["Health"]` |

Decorator paths inside each router are relative to the prefix:
- Collection: `@router.get("")` → e.g. `GET /api/v1/books`
- Detail: `@router.get("/{book_id}")` → e.g. `GET /api/v1/books/42`
- Sub-resource: `@router.post("/{book_id}/sessions")` → e.g. `POST /api/v1/books/42/sessions`

---

## 18. Frontend API Client Convention

```typescript
// frontend/src/api/client.ts
const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...init?.headers },
    ...init,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail ?? "Unknown error");
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}
```

All frontend calls use paths exactly as listed above (e.g. `/api/v1/books`, `/api/health`). No trailing slashes.

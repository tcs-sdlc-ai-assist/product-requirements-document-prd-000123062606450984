// ---------------------------------------------------------------------------
// Margin Reading Tracker — Shared TypeScript Types
// Matches the API contract: code/contract/API_CONTRACT.md
// ---------------------------------------------------------------------------

// ---- Pagination wrapper (all list endpoints) ----

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}

// ---- Error ----

export interface ApiError {
  detail: string;
}

// ---- Books ----

/** Shelf reference embedded inside a Book response (minimal shape). */
export interface BookShelfRef {
  id: number;
  name: string;
}

/** Tag reference embedded inside a Book response (minimal shape). */
export interface BookTagRef {
  id: number;
  name: string;
}

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string | null;
  cover_url: string | null;
  total_pages: number | null;
  current_page: number;
  progress_percent: number;
  shelves: BookShelfRef[];
  tags: BookTagRef[];
  rating: number | null;
  created_at: string;
  updated_at: string | null;
}

export interface BookCreate {
  title: string;
  author: string;
  isbn?: string;
  cover_url?: string;
  total_pages?: number;
}

export interface BookUpdate {
  title?: string;
  author?: string;
  isbn?: string;
  cover_url?: string;
  total_pages?: number;
}

export interface BookSearchResult {
  title: string;
  author: string;
  isbn: string | null;
  cover_url: string | null;
  total_pages: number | null;
  source: string;
}

export interface BookSearchResponse {
  results: BookSearchResult[];
}

// ---- Import ----

export interface ImportResult {
  imported_count: number;
  skipped_count: number;
  errors: string[];
}

// ---- Shelves ----

export interface Shelf {
  id: number;
  name: string;
  is_default: boolean;
  book_count: number;
  created_at: string;
}

export interface ShelfCreate {
  name: string;
}

export interface ShelfUpdate {
  name: string;
}

export interface BookShelvesAssignment {
  book_id: number;
  shelf_ids: number[];
}

// ---- Tags ----

export interface Tag {
  id: number;
  name: string;
  book_count: number;
  created_at: string;
}

export interface TagCreate {
  name: string;
}

export interface BookTagsAssignment {
  book_id: number;
  tag_ids: number[];
}

// ---- Reading Sessions ----

export interface ReadingSession {
  id: number;
  book_id: number;
  date: string;
  duration_minutes: number;
  pages_read: number;
  notes: string;
  created_at: string;
}

export interface ReadingSessionCreate {
  date: string;
  duration_minutes: number;
  pages_read: number;
  notes?: string;
}

// ---- Reading Progress ----

export interface ProgressUpdate {
  current_page?: number;
  progress_percent?: number;
}

export interface ProgressResponse {
  book_id: number;
  current_page: number;
  progress_percent: number;
  updated_at: string;
}

// ---- Highlights ----

export interface Highlight {
  id: number;
  book_id: number;
  text: string;
  page: number | null;
  created_at: string;
}

export interface HighlightCreate {
  text: string;
  page?: number;
}

// ---- Ratings ----

export interface Rating {
  id: number;
  book_id: number;
  rating: number;
  created_at: string;
}

export interface RatingCreate {
  rating: number;
}

// ---- Reviews ----

export interface Review {
  id: number;
  book_id: number;
  review: string;
  created_at: string;
}

export interface ReviewCreate {
  review: string;
}

// ---- Goals ----

export interface Goal {
  id: number;
  year: number;
  target_books: number;
  books_read: number;
  progress_percent: number;
  created_at: string;
}

export interface GoalCreate {
  year: number;
  target_books: number;
}

export interface GoalUpdate {
  target_books: number;
}

// ---- Streak ----

export interface Streak {
  current_streak: number;
  longest_streak: number;
  last_read_date: string | null;
}

// ---- Reminders ----

export interface Reminder {
  id: number;
  reminder_time: string;
  enabled: boolean;
  created_at: string;
}

export interface ReminderCreate {
  reminder_time: string;
  enabled?: boolean;
}

export interface ReminderUpdate {
  reminder_time?: string;
  enabled?: boolean;
}

// ---- Stats ----

export interface MonthlyCount {
  month: string;
  count: number;
}

export interface GenreCount {
  genre: string;
  count: number;
}

export interface RatingCount {
  rating: number;
  count: number;
}

export interface HeatmapEntry {
  date: string;
  sessions: number;
}

export interface Stats {
  year: number;
  total_books_read: number;
  total_pages_read: number;
  total_reading_minutes: number;
  books_read_over_time: MonthlyCount[];
  pages_read_over_time: MonthlyCount[];
  genre_distribution: GenreCount[];
  ratings_distribution: RatingCount[];
  streak_heatmap: HeatmapEntry[];
}

// ---- Year in Review ----

export interface FavoriteBook {
  id: number;
  title: string;
  author: string;
  rating: number;
}

export interface MonthlyBreakdown {
  month: string;
  books: number;
  pages: number;
}

export interface YearInReview {
  year: number;
  total_books_read: number;
  total_pages_read: number;
  total_reading_minutes: number;
  top_genres: string[];
  average_rating: number;
  longest_streak: number;
  total_highlights: number;
  favorite_book: FavoriteBook | null;
  monthly_breakdown: MonthlyBreakdown[];
}

// ---- Health ----

export interface HealthStatus {
  status: string;
  database: string;
}

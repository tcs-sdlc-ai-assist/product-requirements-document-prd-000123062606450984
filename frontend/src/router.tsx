import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import LibraryPage from './pages/LibraryPage';
import BookDetailPage from './pages/BookDetailPage';
import AddBookPage from './pages/AddBookPage';
import ShelvesPage from './pages/ShelvesPage';
import GoalsPage from './pages/GoalsPage';
import StatsDashboardPage from './pages/StatsDashboardPage';
import YearInReviewPage from './pages/YearInReviewPage';

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, element: <Navigate to="/library" replace /> },
      { path: 'library', element: <LibraryPage /> },
      { path: 'books/add', element: <AddBookPage /> },
      { path: 'books/:bookId', element: <BookDetailPage /> },
      { path: 'shelves', element: <ShelvesPage /> },
      { path: 'goals', element: <GoalsPage /> },
      { path: 'stats', element: <StatsDashboardPage /> },
      { path: 'year-in-review', element: <YearInReviewPage /> },
      {
        path: '*',
        element: (
          <div className="flex flex-col items-center justify-center py-20">
            <h1 className="text-2xl font-semibold text-foreground">404</h1>
            <p className="text-foreground-muted mt-2">Page not found</p>
          </div>
        ),
      },
    ],
  },
]);

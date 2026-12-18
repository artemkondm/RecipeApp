import { Link, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from './components/ProtectedRoute.tsx'
import { MainLayout } from './layouts/MainLayout.tsx'
import { AdminPage } from './pages/AdminPage.tsx'
import { FavoritesPage } from './pages/FavoritesPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { ProfilePage } from './pages/ProfilePage.tsx'
import { RecipeCreatePage } from './pages/RecipeCreatePage.tsx'
import { RecipeEditPage } from './pages/RecipeEditPage.tsx'
import { RecipePage } from './pages/RecipePage.tsx'
import { RecipesPage } from './pages/RecipesPage.tsx'
import { RegisterPage } from './pages/RegisterPage.tsx'

function NotFoundPage() {
  return (
    <div>
      <h1 className="mb-2 text-2xl font-bold">Страница не найдена</h1>
      <p className="mb-3 text-sm">Проверь адрес или вернись на главную.</p>
      <Link to="/" className="text-sm text-primary hover:underline">
        На главную
      </Link>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/recipes" element={<RecipesPage />} />
        <Route
          path="/recipes/new"
          element={
            <ProtectedRoute>
              <RecipeCreatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/recipes/:id/edit"
          element={
            <ProtectedRoute>
              <RecipeEditPage />
            </ProtectedRoute>
          }
        />
        <Route path="/recipes/:id" element={<RecipePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/favorites"
          element={
            <ProtectedRoute>
              <FavoritesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute admin>
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

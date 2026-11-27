import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { CategoryProvider } from './context/CategoryContext';
import { ToastProvider } from './context/ToastContext';
import ProductListPage from './pages/ProductListPage';
import ProductFormPage from './pages/ProductFormPage';

export default function App() {
  return (
    <CategoryProvider>
      <ToastProvider>
        <div className="app-shell">
          <header className="app-header">
            <div className="header-inner">
              <Link to="/products" className="app-brand">
                OfficeMart Admin
              </Link>
            </div>
          </header>

          <main className="container">
            <Routes>
              <Route path="/" element={<Navigate to="/products" replace />} />
              <Route path="/products" element={<ProductListPage />} />
              <Route path="/products/new" element={<ProductFormPage />} />
              <Route path="/products/:id/edit" element={<ProductFormPage />} />
              <Route path="*" element={<Navigate to="/products" replace />} />
            </Routes>
          </main>
        </div>
      </ToastProvider>
    </CategoryProvider>
  );
}

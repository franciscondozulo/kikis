import { BrowserRouter, Route, Routes as Switch, Link, Navigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ToastContainer } from '@/components/Toasts';
import { HomePage } from '@/pages/HomePage';
import { CatalogPage } from '@/pages/CatalogPage';
import { ProductPage } from '@/pages/ProductPage';
import { CartPage } from '@/pages/CartPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import {
  AccountPage,
  AccountOrdersPage,
  AccountSettingsPage,
  AccountWishlistPage,
} from '@/pages/AccountPage';
import { SellerPage } from '@/pages/SellerPage';
import { AdminPage } from '@/pages/AdminPage';
import { CourierPage } from '@/pages/CourierPage';
import { StoreProvider } from '@/store/StoreContext';
import {
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  EmailVerificationPage,
} from '@/pages/AuthPages';

function NotFound() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-24 text-center">
      <p className="text-6xl font-extrabold text-neutral-200">404</p>
      <h1 className="text-2xl font-bold">Página não encontrada</h1>
      <p className="text-neutral-500">O endereço que procuras não existe ou foi movido.</p>
      <Link
        to="/"
        className="mt-2 rounded-full bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-primary-700"
      >
        Voltar ao início
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <div className="flex min-h-screen flex-col">
          <Header />
          <main className="flex-1">
            <Switch>
              <Route path="/" element={<HomePage />} />
              <Route path="/produtos" element={<CatalogPage />} />
              <Route path="/produto/:productId" element={<ProductPage />} />
              <Route path="/carrinho" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/conta" element={<AccountPage />} />
              <Route path="/conta/encomendas" element={<AccountOrdersPage />} />
              <Route path="/conta/favoritos" element={<AccountWishlistPage />} />
              <Route path="/conta/definicoes" element={<AccountSettingsPage />} />
              <Route path="/vendedor" element={<SellerPage />} />
              <Route path="/administracao" element={<AdminPage />} />
              <Route path="/entregador" element={<CourierPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/registo" element={<RegisterPage />} />
              <Route path="/recuperar-password" element={<ForgotPasswordPage />} />
              <Route path="/redefinir-password" element={<ResetPasswordPage />} />
              <Route path="/verificar-email" element={<EmailVerificationPage />} />
              {/* Endereços usados nos e-mails enviados pela API */}
              <Route path="/email-verification" element={<EmailVerificationPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/orders/:number" element={<Navigate to="/conta/encomendas" replace />} />
              <Route path="*" element={<NotFound />} />
            </Switch>
          </main>
          <Footer />
          <ToastContainer />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}

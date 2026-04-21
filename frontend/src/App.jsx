import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import { AppProvider, useAppData } from "./lib/AppContext";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import ItemsPage from "./pages/ItemsPage";
import ContactSellerPage from "./pages/ContactSellerPage";
import ItemMessagesPage from "./pages/ItemMessagesPage";
import DashboardPage from "./pages/DashboardPage";
import RequestPage from "./pages/RequestPage";
import RewardsPage from "./pages/RewardsPage";
import EnterCodePage from "./pages/EnterCodePage";
import AdminPage from "./pages/AdminPage";
import StatusPage from "./pages/StatusPage";

function ProtectedRoute({ children, adminOnly = false }) {
  const { currentUser } = useAppData();

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && currentUser.role !== "admin") {
    return <Navigate to="/home" replace />;
  }

  return <AppLayout user={currentUser}>{children}</AppLayout>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/items"
        element={
          <ProtectedRoute>
            <ItemsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/items/:itemId/contact"
        element={
          <ProtectedRoute>
            <ContactSellerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/items/:itemId/messages"
        element={
          <ProtectedRoute>
            <ItemMessagesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/request"
        element={
          <ProtectedRoute>
            <RequestPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/status"
        element={
          <ProtectedRoute>
            <StatusPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rewards"
        element={
          <ProtectedRoute>
            <RewardsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/enter-code"
        element={
          <ProtectedRoute>
            <EnterCodePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <AdminPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}

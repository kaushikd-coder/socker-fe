import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import { DashboardPage } from "./pages/DashboardPage";
import BrandsPage from "./pages/BrandsPage";
import { RequireAuth } from "./features/auth/RequireAuth";
import DashboardShell from "./layout/DashboardShell";
import { AuthPage } from "./pages/AuthPage";


const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-[#0F1624] text-gray-900 dark:text-gray-100">
      <Routes>
        {/* Public route */}
        <Route path="/auth" element={<AuthPage />} />

        {/* Protected: /dashboard */}
        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <DashboardShell>
                <DashboardPage />
              </DashboardShell>
            </RequireAuth>
          }
        />

        {/* Protected: /brands */}
        <Route
          path="/brands"
          element={
            <RequireAuth>
              <DashboardShell>
                <BrandsPage />
              </DashboardShell>
            </RequireAuth>
          }
        />

        {/* Fallback routes */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    </div>
  );
};

export default App;

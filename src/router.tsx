import { createBrowserRouter } from "react-router-dom";

import { DashboardPage } from "./pages/DashboardPage";
import { RequireAuth } from "./features/auth/RequireAuth";
import { ProtectedAuth } from "./features/auth/ProtectedAuth";
import { AuthPage } from "./pages/AuthPage";

export const router = createBrowserRouter([
    {
        path: "/auth",
        element: (
            <ProtectedAuth>
                <AuthPage />
            </ProtectedAuth>
        ),
    },
    {
        path: "/dashboard",
        element: (
            <RequireAuth>
                <DashboardPage />
            </RequireAuth>
        ),
    },
    // {
    //     path: "*",
    //     element: <AuthPage />,
    // },
]);

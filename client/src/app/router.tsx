import type { ReactNode } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";

import { getAuthToken } from "../api/authToken";
import EditorPage from "../pages/EditorPage";
import LoginPage from "../pages/LoginPage";
import NotFoundPage from "../pages/NotFoundPage";

function RequireAuth({ children }: { children: ReactNode }) {
  return getAuthToken() ? children : <Navigate to="/login" replace />;
}

function GuestOnly({ children }: { children: ReactNode }) {
  return getAuthToken() ? <Navigate to="/editor" replace /> : children;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" replace />,
  },
  {
    path: "/login",
    element: (
      <GuestOnly>
        <LoginPage />
      </GuestOnly>
    ),
  },
  {
    path: "/editor",
    element: (
      <RequireAuth>
        <EditorPage />
      </RequireAuth>
    ),
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

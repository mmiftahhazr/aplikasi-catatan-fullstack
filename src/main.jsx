import React from "react";
import ReactDOM from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";

// 1. IMPORT EditorProvider DARI LIBRARY BARU
import { EditorProvider } from "react-simple-wysiwyg";

// Halaman (impor lainnya)
import App from "./App.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import "./index.css"; // atau App.css

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        path: "/",
        element: (
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        ),
      },
      { path: "/login", element: <LoginPage /> },
      { path: "/signup", element: <SignupPage /> },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  // 2. BUNGKUS SEMUANYA DENGAN EditorProvider
  // (Pastikan kamu sudah menghapus <React.StrictMode> dari langkah sebelumnya)
  <EditorProvider>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </EditorProvider>
);

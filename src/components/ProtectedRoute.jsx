import React from "react";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

function ProtectedRoute({ children }) {
  const { currentUser } = useAuth();

  if (!currentUser) {
    // Jika tidak ada user, tendang ke halaman login
    return <Navigate to="/login" />;
  }
  // Jika ada user, tampilkan halaman (children)
  return children;
}

export default ProtectedRoute;


import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== passwordConfirm) {
      return setError("Password tidak cocok");
    }
    try {
      setError("");
      setLoading(true);
      await signup(email, password);
      navigate("/"); // Redirect ke home
    } catch (e) {
      setError("Gagal membuat akun. (Password min. 6 karakter)");
    }
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h2>Daftar Akun</h2>
        {error && <p className="auth-error">{error}</p>}
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Konfirmasi Password</label>
          <input
            type="password"
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            required
          />
        </div>
        <button disabled={loading} type="submit" className="auth-button">
          {loading ? "Mendaftar..." : "Daftar"}
        </button>
        <div className="auth-switch">
          Sudah punya akun? <Link to="/login">Login di sini</Link>
        </div>
      </form>
    </div>
  );
}

export default SignupPage;

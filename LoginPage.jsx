import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <section className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-5">
          <div className="card recipe-card">
            <div className="card-body p-4">
              <h3 className="card-title mb-3">Welcome Back</h3>
              <form onSubmit={submit}>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input className="form-control" type="email" required onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input className="form-control" type="password" required onChange={(e) => setForm({ ...form, password: e.target.value })} />
                </div>
                <button className="btn btn-primary-style w-100" type="submit">Login Securely</button>
              </form>
              {error && <p className="text-danger mt-3 mb-2">{error}</p>}
              <p className="mt-3 mb-0"><Link to="/forgot-password">Forgot Password?</Link></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

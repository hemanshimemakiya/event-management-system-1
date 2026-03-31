import { useState } from "react";
import api from "../api/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const { data } = await api.post("/auth/forgot-password", { email });
    setMessage(data.message);
  };

  return (
    <section className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-5">
          <div className="card recipe-card">
            <div className="card-body p-4">
              <h3 className="card-title mb-3">Forgot Password</h3>
              <form onSubmit={submit}>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input className="form-control" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <button className="btn btn-primary-style w-100" type="submit">Send Reset Link</button>
              </form>
              {message && <p className="mt-3 mb-0">{message}</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

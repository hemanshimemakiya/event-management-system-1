import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function SignupPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "attendee" });
  const navigate = useNavigate();
  const { signup } = useAuth();

  const submit = async (e) => {
    e.preventDefault();
    await signup(form);
    navigate("/login");
  };

  return (
    <section className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-6">
          <div className="card recipe-card">
            <div className="card-body p-4">
              <h3 className="card-title mb-3">Create Account</h3>
              <form onSubmit={submit}>
                <div className="mb-3">
                  <label className="form-label">Name</label>
                  <input className="form-control" required onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input className="form-control" type="email" required onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input className="form-control" type="password" required onChange={(e) => setForm({ ...form, password: e.target.value })} />
                </div>
                <div className="mb-3">
                  <label className="form-label">Role</label>
                  <select className="form-select" onChange={(e) => setForm({ ...form, role: e.target.value })}>
                    <option value="attendee">Attendee</option>
                    <option value="organizer">Organizer</option>
                  </select>
                </div>
                <button className="btn btn-primary-style w-100" type="submit">Sign Up</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

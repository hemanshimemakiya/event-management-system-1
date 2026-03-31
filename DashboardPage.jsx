import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const endpoint = user?.role === "admin" ? "/admin/analytics" : user?.role === "organizer" ? "/organizer/analytics" : "/bookings/me";
    api.get(endpoint).then((res) => setData(res.data));
  }, [user?.role]);

  return (
    <section className="container py-5">
      <div className="card recipe-card">
        <div className="card-body p-4">
          <h3 className="card-title mb-2">{user?.role?.toUpperCase()} Dashboard</h3>
          <p className="recipe-info">Role-aware analytics and booking summaries</p>
          <pre className="mb-0" style={{ overflowX: "auto", whiteSpace: "pre-wrap" }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BookingStepper from "../components/BookingStepper";
import api from "../api/client";

export default function BookingPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/events/${id}`).then((res) => setEvent(res.data.event));
  }, [id]);

  const createBooking = async (payload) => {
    setProcessing(true);
    try {
      const { data: order } = await api.post("/payments/create-order", { amount: payload.total });
      const paymentId = `pay_${Math.random().toString(36).slice(2, 11)}`;
      await api.post("/payments/verify", { orderId: order.orderId, paymentId, mock: true });
      await api.post("/bookings", { eventId: Number(id), ...payload, payment: { orderId: order.orderId, paymentId } });
      navigate("/dashboard");
    } finally {
      setProcessing(false);
    }
  };

  if (!event) return <div className="container py-5">Loading event...</div>;
  return (
    <section className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <BookingStepper event={event} onSubmit={createBooking} processing={processing} />
        </div>
      </div>
    </section>
  );
}

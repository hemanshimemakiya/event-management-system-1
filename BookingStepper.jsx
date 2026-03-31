import { useState } from "react";

export default function BookingStepper({ event, onSubmit, processing }) {
  const [step, setStep] = useState(1);
  const [qty, setQty] = useState(1);
  const [ticketType, setTicketType] = useState("general");
  const [details, setDetails] = useState({ fullName: "", phone: "" });
  const unitPrice = ticketType === "vip" ? event.price_max : event.price_min;
  const total = unitPrice * qty;

  return (
    <div className="card recipe-card">
      <div className="card-body p-4">
      <h3 className="card-title">Booking Steps</h3>
      <p className="recipe-info">{event.title} - {event.venue}</p>
      {step === 1 && (
        <div className="mb-3">
          <label className="form-label">Ticket Type</label>
          <select className="form-select" value={ticketType} onChange={(e) => setTicketType(e.target.value)}>
            <option value="general">General - Rs. {event.price_min}</option>
            <option value="vip">VIP - Rs. {event.price_max}</option>
          </select>
          <label className="form-label mt-3">Quantity</label>
          <input className="form-control" type="number" min={1} max={10} value={qty} onChange={(e) => setQty(Number(e.target.value))} />
        </div>
      )}
      {step === 2 && (
        <div className="mb-3">
          <label className="form-label">Full Name</label>
          <input className="form-control" value={details.fullName} onChange={(e) => setDetails({ ...details, fullName: e.target.value })} />
          <label className="form-label mt-3">Phone</label>
          <input className="form-control" value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} />
        </div>
      )}
      {step === 3 && (
        <div className="mb-3">
          <p>Event: {event.title}</p>
          <p><strong>Total: Rs. {total}</strong></p>
          <button className="btn btn-primary-style" disabled={processing} onClick={() => onSubmit({ qty, ticketType, details, total })}>
            {processing ? "Processing Payment..." : "Pay Securely (Razorpay Stub)"}
          </button>
        </div>
      )}
      <div className="d-flex gap-2 mt-3">
        <button className="btn btn-primary-style" disabled={step === 1} onClick={() => setStep((p) => p - 1)}>Previous</button>
        <button className="btn btn-primary-style" disabled={step === 3} onClick={() => setStep((p) => p + 1)}>Next</button>
      </div>
      </div>
    </div>
  );
}

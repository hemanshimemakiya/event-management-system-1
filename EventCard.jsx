import { Link } from "react-router-dom";

export default function EventCard({ event }) {
  return (
    <div className="card recipe-card h-100">
      <div className="card-overlay">{event.available_inventory} left</div>
      <img
        className="card-img-top"
        src={`https://via.placeholder.com/800x500/2D7D9A/FFFFFF?text=${encodeURIComponent(event.title)}`}
        alt={event.title}
      />
      <div className="card-body d-flex flex-column">
        <div className="recipe-info">
          <i className="fa-solid fa-calendar me-2" />
          {new Date(event.event_date).toLocaleString("en-IN")}
        </div>
        <h5 className="card-title">{event.title}</h5>
        <p className="card-text mb-2">
          <i className="fa-solid fa-location-dot me-2" />
          {event.venue}
        </p>
        <div className="mt-auto">
          <div className="mb-2">
            <span className="badge text-bg-primary me-2">₹{event.price_min}</span>
            <span className="badge text-bg-warning">₹{event.price_max}</span>
          </div>
          <Link className="btn btn-primary-style w-100" to={`/booking/${event.id}`}>Book Now</Link>
        </div>
      </div>
    </div>
  );
}

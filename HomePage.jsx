import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import EventCard from "../components/EventCard";
import api from "../api/client";

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");

  useEffect(() => {
    api.get(`/events?page=${page}&limit=6`).then((res) => {
      setEvents((prev) => [...prev, ...res.data.events]);
    });
  }, [page]);

  useEffect(() => {
    const socket = io(import.meta.env.VITE_SOCKET_URL || undefined);
    socket.on("inventory:update", ({ id, available_inventory }) => {
      setEvents((prev) => prev.map((e) => (e.id === id ? { ...e, available_inventory } : e)));
    });
    return () => socket.disconnect();
  }, []);

  const filtered = q
    ? events.filter((e) => `${e.title} ${e.venue}`.toLowerCase().includes(q.toLowerCase()))
    : events;

  return (
    <>
      <div className="container mt-4">
        <div className="carousel-container">
          <div id="kitchenCarousel" className="carousel slide h-100" data-bs-ride="carousel">
            <div className="carousel-indicators">
              <button type="button" data-bs-target="#kitchenCarousel" data-bs-slide-to="0" className="active" aria-current="true" aria-label="Slide 1" />
              <button type="button" data-bs-target="#kitchenCarousel" data-bs-slide-to="1" aria-label="Slide 2" />
              <button type="button" data-bs-target="#kitchenCarousel" data-bs-slide-to="2" aria-label="Slide 3" />
            </div>
            <div className="carousel-inner h-100">
              <div className="carousel-item active h-100">
                <img
                  src="https://via.placeholder.com/1600x900/2D7D9A/FFFFFF?text=Sabarmati+Riverfront+Events"
                  className="d-block w-100"
                  alt="Sabarmati Riverfront"
                />
                <div className="carousel-caption">
                  <h1>Welcome to EventCraft</h1>
                  <p>Discover concerts, workshops & festivals across Ahmedabad.</p>
                </div>
              </div>
              <div className="carousel-item h-100">
                <img
                  src="https://via.placeholder.com/1600x900/FF6B6B/FFFFFF?text=Gujarat+Fest+Nights"
                  className="d-block w-100"
                  alt="Gujarat Fest"
                />
                <div className="carousel-caption">
                  <h1>Book in INR</h1>
                  <p>Fast bookings with real-time ticket inventory updates.</p>
                </div>
              </div>
              <div className="carousel-item h-100">
                <img
                  src="https://via.placeholder.com/1600x900/A8DADC/1E5F7A?text=Startup+Meetups"
                  className="d-block w-100"
                  alt="Startup meetups"
                />
                <div className="carousel-caption">
                  <h1>Get confirmed</h1>
                  <p>Secure checkout flow and instant confirmations.</p>
                </div>
              </div>
            </div>
            <button className="carousel-control-prev" type="button" data-bs-target="#kitchenCarousel" data-bs-slide="prev">
              <span className="carousel-control-prev-icon" aria-hidden="true" />
              <span className="visually-hidden">Previous</span>
            </button>
            <button className="carousel-control-next" type="button" data-bs-target="#kitchenCarousel" data-bs-slide="next">
              <span className="carousel-control-next-icon" aria-hidden="true" />
              <span className="visually-hidden">Next</span>
            </button>
          </div>
        </div>

        <div className="row justify-content-center mb-4">
          <div className="col-lg-8">
            <div className="input-group">
              <span className="input-group-text">
                <i className="fa-solid fa-magnifying-glass" />
              </span>
              <input
                id="recipe-search-input"
                className="form-control"
                placeholder="Search events by title or venue..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <button className="btn btn-primary-style" type="button">Search</button>
            </div>
          </div>
        </div>

        <h1 className="text-center mb-4">Explore Ahmedabad Events</h1>
        <div className="row g-4">
          {filtered.map((event) => (
            <div key={event.id} className="col-lg-4 col-md-6">
              <EventCard event={event} />
            </div>
          ))}
        </div>

        <div className="text-center mt-4">
          <button id="loadMoreBtn" type="button" onClick={() => setPage((p) => p + 1)}>
            Load More Events ⬇️
          </button>
        </div>
      </div>
    </>
  );
}

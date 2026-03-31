CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('attendee', 'organizer', 'admin')),
  reset_token TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events (
  id SERIAL PRIMARY KEY,
  organizer_id INT REFERENCES users(id),
  title VARCHAR(160) NOT NULL,
  description TEXT,
  venue VARCHAR(160) NOT NULL,
  event_date TIMESTAMP NOT NULL,
  price_min INT NOT NULL,
  price_max INT NOT NULL,
  total_inventory INT NOT NULL DEFAULT 100,
  available_inventory INT NOT NULL DEFAULT 100,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tickets (
  id SERIAL PRIMARY KEY,
  event_id INT REFERENCES events(id) ON DELETE CASCADE,
  ticket_type VARCHAR(20) NOT NULL CHECK (ticket_type IN ('general', 'vip')),
  price INT NOT NULL,
  inventory INT NOT NULL
);

CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id),
  event_id INT REFERENCES events(id),
  ticket_type VARCHAR(20) NOT NULL,
  quantity INT NOT NULL,
  total_amount INT NOT NULL,
  payment_status VARCHAR(20) DEFAULT 'paid',
  attendee_name VARCHAR(100),
  attendee_phone VARCHAR(30),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date);
CREATE INDEX IF NOT EXISTS idx_events_venue ON events(venue);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_event ON bookings(event_id);

INSERT INTO users (name, email, password_hash, role)
VALUES
('Admin', 'admin@eventcraft.com', '$2b$10$wENfCJAMgA9Aqv/fv40d8OGna43EIBgzHuLlHotE5T7V6czS4QhIW', 'admin'),
('Organiser One', 'organizer@eventcraft.com', '$2b$10$wENfCJAMgA9Aqv/fv40d8OGna43EIBgzHuLlHotE5T7V6czS4QhIW', 'organizer')
ON CONFLICT (email) DO NOTHING;

INSERT INTO events (organizer_id, title, description, venue, event_date, price_min, price_max, total_inventory, available_inventory)
VALUES
((SELECT id FROM users WHERE email='organizer@eventcraft.com'), 'Gujarat Music Fest', 'Live music by local artists.', 'Sabarmati Riverfront, Ahmedabad', '2026-04-15 19:00:00', 300, 1000, 300, 300),
((SELECT id FROM users WHERE email='organizer@eventcraft.com'), 'Sabarmati Cultural Night', 'Culture and food fusion night.', 'Sabarmati Riverfront, Ahmedabad', '2026-04-22 18:30:00', 300, 900, 250, 250),
((SELECT id FROM users WHERE email='organizer@eventcraft.com'), 'Gujarat Startup Fest', 'Networking and startup showcases.', 'Gujarat University Convention Hall', '2026-05-03 10:00:00', 500, 1000, 500, 500)
ON CONFLICT DO NOTHING;

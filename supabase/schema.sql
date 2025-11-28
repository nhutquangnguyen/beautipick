-- BeautiPick Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Categories table (for salon types: Hair Salon, Spa, Fitness center, etc.)
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  slug VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Salons table
CREATE TABLE salons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,

  -- Category
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  category_name VARCHAR(100), -- Denormalized for quick access (e.g., "Fitness center")

  -- Location
  address VARCHAR(500) NOT NULL,
  city VARCHAR(100),
  district VARCHAR(100), -- For areas like "Quận 1", "Phường Tân Định"
  state VARCHAR(100),
  country VARCHAR(100),
  postal_code VARCHAR(20),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),

  -- Contact
  phone VARCHAR(50),
  email VARCHAR(255),
  website TEXT, -- Changed to TEXT for longer URLs

  -- External links
  google_maps_url TEXT, -- Store the Google Maps URL
  source_url TEXT, -- Original source URL if scraped
  place_id VARCHAR(100), -- Google Place ID for future API calls

  -- Ratings
  rating DECIMAL(2, 1) DEFAULT 0,
  review_count INTEGER DEFAULT 0,

  -- Display
  price_range INTEGER DEFAULT 2 CHECK (price_range BETWEEN 1 AND 4),
  featured BOOLEAN DEFAULT FALSE,
  verified BOOLEAN DEFAULT FALSE,
  cover_image TEXT, -- Changed to TEXT for longer URLs
  logo TEXT,

  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Salon images table
CREATE TABLE salon_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  url TEXT NOT NULL, -- Changed to TEXT for long Google image URLs
  alt VARCHAR(255),
  "order" INTEGER DEFAULT 0,
  is_cover BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Service categories table (for services within a salon)
CREATE TABLE service_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  "order" INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Services table
CREATE TABLE services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  category_id UUID REFERENCES service_categories(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  duration_minutes INTEGER, -- Made nullable for cases where duration is unknown
  price_from DECIMAL(10, 2),
  price_to DECIMAL(10, 2),
  price_currency VARCHAR(10) DEFAULT 'USD',
  featured BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Staff table
CREATE TABLE staff (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  title VARCHAR(100),
  bio TEXT,
  avatar TEXT,
  rating DECIMAL(2, 1) DEFAULT 0,
  review_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Opening hours table
CREATE TABLE opening_hours (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  open_time TIME,
  close_time TIME,
  is_closed BOOLEAN DEFAULT FALSE,
  is_24_hours BOOLEAN DEFAULT FALSE, -- For 24-hour gyms
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(salon_id, day_of_week)
);

-- Reviews table
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  staff_id UUID REFERENCES staff(id) ON DELETE SET NULL,

  -- Reviewer info
  user_name VARCHAR(255) NOT NULL,
  user_avatar TEXT,

  -- Review content
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,

  -- Time info
  review_time_text VARCHAR(100), -- Store relative time like "a week ago", "3 months ago"
  reviewed_at TIMESTAMP WITH TIME ZONE, -- Actual review date if available

  -- Metadata
  source VARCHAR(50), -- 'google', 'yelp', 'internal', etc.
  external_id VARCHAR(255), -- ID from external source
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Amenities table
CREATE TABLE amenities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  icon VARCHAR(50),
  category VARCHAR(50), -- 'facility', 'service', 'payment', etc.
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Salon amenities junction table
CREATE TABLE salon_amenities (
  salon_id UUID NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  amenity_id UUID NOT NULL REFERENCES amenities(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  PRIMARY KEY (salon_id, amenity_id)
);

-- Create indexes for better query performance
CREATE INDEX idx_salons_city ON salons(city);
CREATE INDEX idx_salons_country ON salons(country);
CREATE INDEX idx_salons_category ON salons(category_id);
CREATE INDEX idx_salons_category_name ON salons(category_name);
CREATE INDEX idx_salons_rating ON salons(rating DESC);
CREATE INDEX idx_salons_featured ON salons(featured) WHERE featured = TRUE;
CREATE INDEX idx_salons_slug ON salons(slug);
CREATE INDEX idx_salons_place_id ON salons(place_id);
CREATE INDEX idx_services_salon ON services(salon_id);
CREATE INDEX idx_services_category ON services(category_id);
CREATE INDEX idx_staff_salon ON staff(salon_id);
CREATE INDEX idx_reviews_salon ON reviews(salon_id);
CREATE INDEX idx_reviews_rating ON reviews(rating);
CREATE INDEX idx_opening_hours_salon ON opening_hours(salon_id);
CREATE INDEX idx_salon_images_salon ON salon_images(salon_id);

-- Full text search index on salon name and description
CREATE INDEX idx_salons_search ON salons USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- Function to update salon rating when reviews change
CREATE OR REPLACE FUNCTION update_salon_rating()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE salons
  SET
    rating = (SELECT COALESCE(ROUND(AVG(rating)::numeric, 1), 0) FROM reviews WHERE salon_id = COALESCE(NEW.salon_id, OLD.salon_id)),
    review_count = (SELECT COUNT(*) FROM reviews WHERE salon_id = COALESCE(NEW.salon_id, OLD.salon_id)),
    updated_at = NOW()
  WHERE id = COALESCE(NEW.salon_id, OLD.salon_id);
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger to update salon rating
CREATE TRIGGER trigger_update_salon_rating
AFTER INSERT OR UPDATE OR DELETE ON reviews
FOR EACH ROW EXECUTE FUNCTION update_salon_rating();

-- Function to update staff rating when reviews change
CREATE OR REPLACE FUNCTION update_staff_rating()
RETURNS TRIGGER AS $$
BEGIN
  IF COALESCE(NEW.staff_id, OLD.staff_id) IS NOT NULL THEN
    UPDATE staff
    SET
      rating = (SELECT COALESCE(ROUND(AVG(rating)::numeric, 1), 0) FROM reviews WHERE staff_id = COALESCE(NEW.staff_id, OLD.staff_id)),
      review_count = (SELECT COUNT(*) FROM reviews WHERE staff_id = COALESCE(NEW.staff_id, OLD.staff_id)),
      updated_at = NOW()
    WHERE id = COALESCE(NEW.staff_id, OLD.staff_id);
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger to update staff rating
CREATE TRIGGER trigger_update_staff_rating
AFTER INSERT OR UPDATE OR DELETE ON reviews
FOR EACH ROW EXECUTE FUNCTION update_staff_rating();

-- Function to generate slug from name
CREATE OR REPLACE FUNCTION generate_slug(name TEXT, city TEXT DEFAULT NULL)
RETURNS TEXT AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
  counter INTEGER := 0;
BEGIN
  -- Create base slug from name and optional city
  base_slug := lower(regexp_replace(
    unaccent(name || COALESCE('-' || city, '')),
    '[^a-z0-9]+', '-', 'g'
  ));
  base_slug := trim(both '-' from base_slug);

  final_slug := base_slug;

  -- Check for uniqueness and append number if needed
  WHILE EXISTS (SELECT 1 FROM salons WHERE slug = final_slug) LOOP
    counter := counter + 1;
    final_slug := base_slug || '-' || counter;
  END LOOP;

  RETURN final_slug;
END;
$$ LANGUAGE plpgsql;

-- Enable unaccent extension for slug generation (removes Vietnamese accents, etc.)
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE salons ENABLE ROW LEVEL SECURITY;
ALTER TABLE salon_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE opening_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE amenities ENABLE ROW LEVEL SECURITY;
ALTER TABLE salon_amenities ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Allow public read access on categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Allow public read access on salons" ON salons FOR SELECT USING (true);
CREATE POLICY "Allow public read access on salon_images" ON salon_images FOR SELECT USING (true);
CREATE POLICY "Allow public read access on service_categories" ON service_categories FOR SELECT USING (true);
CREATE POLICY "Allow public read access on services" ON services FOR SELECT USING (true);
CREATE POLICY "Allow public read access on staff" ON staff FOR SELECT USING (true);
CREATE POLICY "Allow public read access on opening_hours" ON opening_hours FOR SELECT USING (true);
CREATE POLICY "Allow public read access on reviews" ON reviews FOR SELECT USING (true);
CREATE POLICY "Allow public read access on amenities" ON amenities FOR SELECT USING (true);
CREATE POLICY "Allow public read access on salon_amenities" ON salon_amenities FOR SELECT USING (true);

-- Insert default categories
INSERT INTO categories (name, slug, icon) VALUES
  ('Hair Salon', 'hair-salon', 'scissors'),
  ('Spa & Wellness', 'spa-wellness', 'sparkles'),
  ('Nail Studio', 'nail-studio', 'hand'),
  ('Barbershop', 'barbershop', 'users'),
  ('Fitness Center', 'fitness-center', 'dumbbell'),
  ('Beauty Salon', 'beauty-salon', 'heart'),
  ('Massage', 'massage', 'hand-heart'),
  ('Skincare', 'skincare', 'droplet'),
  ('Yoga Studio', 'yoga-studio', 'flower'),
  ('Tattoo & Piercing', 'tattoo-piercing', 'pen-tool');

-- Insert default amenities
INSERT INTO amenities (name, icon, category) VALUES
  ('Free WiFi', 'wifi', 'facility'),
  ('Parking', 'car', 'facility'),
  ('Air Conditioning', 'snowflake', 'facility'),
  ('Card Payment', 'credit-card', 'payment'),
  ('Wheelchair Accessible', 'accessibility', 'facility'),
  ('Refreshments', 'coffee', 'service'),
  ('Locker Room', 'lock', 'facility'),
  ('Shower', 'droplets', 'facility'),
  ('24 Hours', 'clock', 'hours'),
  ('Online Booking', 'calendar', 'service'),
  ('Walk-ins Welcome', 'door-open', 'service'),
  ('Kids Friendly', 'baby', 'service');

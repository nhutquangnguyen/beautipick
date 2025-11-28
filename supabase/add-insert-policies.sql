-- Add insert policies for bulk data import
-- Run this if you want to use the anon key for import (not recommended for production)
-- Better option: use SUPABASE_SERVICE_ROLE_KEY in .env.local

-- Allow public insert on categories (for adding new categories during import)
CREATE POLICY "Allow public insert on categories" ON categories FOR INSERT WITH CHECK (true);

-- Allow public insert on salons
CREATE POLICY "Allow public insert on salons" ON salons FOR INSERT WITH CHECK (true);

-- Allow public insert on salon_images
CREATE POLICY "Allow public insert on salon_images" ON salon_images FOR INSERT WITH CHECK (true);

-- Allow public insert on reviews
CREATE POLICY "Allow public insert on reviews" ON reviews FOR INSERT WITH CHECK (true);

-- Allow public insert on service_categories
CREATE POLICY "Allow public insert on service_categories" ON service_categories FOR INSERT WITH CHECK (true);

-- Allow public insert on services
CREATE POLICY "Allow public insert on services" ON services FOR INSERT WITH CHECK (true);

-- Allow public insert on staff
CREATE POLICY "Allow public insert on staff" ON staff FOR INSERT WITH CHECK (true);

-- Allow public insert on opening_hours
CREATE POLICY "Allow public insert on opening_hours" ON opening_hours FOR INSERT WITH CHECK (true);

-- Allow public insert on salon_amenities
CREATE POLICY "Allow public insert on salon_amenities" ON salon_amenities FOR INSERT WITH CHECK (true);

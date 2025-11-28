-- Fix Google Maps URLs for all salons
-- Run this in Supabase SQL Editor

UPDATE salons
SET google_maps_url = 'https://www.google.com/maps/search/?api=1&query=' ||
    replace(replace(replace(
        name || ', ' || address,
        ' ', '%20'
    ), ',', '%2C'), '&', '%26')
WHERE google_maps_url LIKE '%/data=!%' OR google_maps_url IS NULL;

-- Verify the update
SELECT name, google_maps_url FROM salons LIMIT 5;

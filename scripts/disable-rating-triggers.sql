-- Disable the rating calculation triggers in Supabase
-- Run this in your Supabase SQL Editor

-- Drop salon rating triggers
DROP TRIGGER IF EXISTS trigger_update_salon_rating ON reviews;

-- Drop staff rating triggers (if you also want to disable these)
DROP TRIGGER IF EXISTS trigger_update_staff_rating ON reviews;

-- Drop the functions (CASCADE will remove any remaining triggers using them)
DROP FUNCTION IF EXISTS update_salon_rating() CASCADE;
DROP FUNCTION IF EXISTS update_staff_rating() CASCADE;

-- Verify triggers are removed
SELECT
  trigger_name,
  event_manipulation,
  action_statement
FROM information_schema.triggers
WHERE event_object_table = 'reviews';

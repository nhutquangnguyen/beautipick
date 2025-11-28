-- BeautiPick Sample Data
-- Run this AFTER schema.sql to populate with sample data
-- Note: Categories and amenities are already inserted by schema.sql

-- Get category IDs for reference
DO $$
DECLARE
  hair_salon_id UUID;
  spa_id UUID;
  nail_id UUID;
  barber_id UUID;
  fitness_id UUID;
BEGIN
  SELECT id INTO hair_salon_id FROM categories WHERE slug = 'hair-salon';
  SELECT id INTO spa_id FROM categories WHERE slug = 'spa-wellness';
  SELECT id INTO nail_id FROM categories WHERE slug = 'nail-studio';
  SELECT id INTO barber_id FROM categories WHERE slug = 'barbershop';
  SELECT id INTO fitness_id FROM categories WHERE slug = 'fitness-center';

  -- Insert sample salons
  INSERT INTO salons (id, name, slug, description, category_id, category_name, address, district, city, country, postal_code, latitude, longitude, phone, email, rating, review_count, price_range, featured, cover_image, google_maps_url) VALUES
    (
      's1000000-0000-0000-0000-000000000001',
      'Luxe Hair Studio',
      'luxe-hair-studio-singapore',
      'Luxe Hair Studio has been providing exceptional hair services for over 15 years. Our team of experienced stylists specializes in cutting-edge techniques and personalized consultations to help you achieve your perfect look.',
      hair_salon_id,
      'Hair Salon',
      '123 Orchard Road, #05-01 Ngee Ann City',
      'Orchard',
      'Singapore',
      'Singapore',
      '238873',
      1.3048,
      103.8318,
      '+65 6123 4567',
      'hello@luxehairstudio.sg',
      4.8,
      342,
      3,
      TRUE,
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800',
      'https://www.google.com/maps/place/Ngee+Ann+City'
    ),
    (
      's1000000-0000-0000-0000-000000000002',
      'Glow Beauty Spa',
      'glow-beauty-spa-singapore',
      'Experience ultimate relaxation at Glow Beauty Spa. We offer a comprehensive range of facial treatments, body massages, and wellness services in a tranquil environment.',
      spa_id,
      'Spa & Wellness',
      '456 Marina Boulevard, #02-15 Marina Bay Financial Centre',
      'Marina Bay',
      'Singapore',
      'Singapore',
      '018982',
      1.2789,
      103.8536,
      '+65 6234 5678',
      'info@glowspa.sg',
      4.9,
      518,
      4,
      TRUE,
      'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800',
      NULL
    ),
    (
      's1000000-0000-0000-0000-000000000003',
      'Urban Nails & Beauty',
      'urban-nails-beauty-singapore',
      'Urban Nails & Beauty is your go-to destination for nail art, manicures, pedicures, and beauty treatments. We use only premium products and maintain the highest hygiene standards.',
      nail_id,
      'Nail Studio',
      '789 Somerset Road, #03-22 313@Somerset',
      'Somerset',
      'Singapore',
      'Singapore',
      '238164',
      1.3006,
      103.8389,
      '+65 6345 6789',
      'book@urbannails.sg',
      4.7,
      256,
      2,
      TRUE,
      'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800',
      NULL
    ),
    (
      's1000000-0000-0000-0000-000000000004',
      'The Barber House',
      'the-barber-house-singapore',
      'Traditional barbershop with a modern twist. Expert haircuts, beard grooming, and hot towel shaves in a classic gentleman''s atmosphere.',
      barber_id,
      'Barbershop',
      '321 Tanjong Pagar Road, #01-05',
      'Tanjong Pagar',
      'Singapore',
      'Singapore',
      '088758',
      1.2769,
      103.8456,
      '+65 6456 7890',
      'appointments@barberhouse.sg',
      4.6,
      189,
      2,
      FALSE,
      'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800',
      NULL
    ),
    (
      's1000000-0000-0000-0000-000000000005',
      'Serenity Wellness Center',
      'serenity-wellness-center-singapore',
      'A holistic wellness center offering massage therapy, aromatherapy, and traditional healing treatments. Find your inner peace with us.',
      spa_id,
      'Spa & Wellness',
      '555 Bukit Timah Road, #04-10 Coronation Plaza',
      'Bukit Timah',
      'Singapore',
      'Singapore',
      '269695',
      1.3253,
      103.8073,
      '+65 6567 8901',
      'wellness@serenity.sg',
      4.9,
      423,
      3,
      TRUE,
      'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800',
      NULL
    ),
    (
      's1000000-0000-0000-0000-000000000006',
      'ANYTIME FITNESS VO THI SAU',
      'anytime-fitness-vo-thi-sau-hcmc',
      'Anytime Fitness provides 24-hour access to fitness equipment and training. Clean facilities with friendly staff.',
      fitness_id,
      'Fitness Center',
      '80 Võ Thị Sáu, Phường Tân Định',
      'Quận 1',
      'Thành phố Hồ Chí Minh',
      'Vietnam',
      '70000',
      10.7888662,
      106.6927519,
      '+84 815 852 505',
      NULL,
      4.2,
      71,
      2,
      FALSE,
      'https://lh3.googleusercontent.com/gps-cs-s/AG0ilSx7QO1R04kxp5VPK6hD3-0OXCH7wHtBgo9sEfVwUxZl-2TIdfBhlozMkgtjuoYvVrqnRs0ASZ__8EQDRY94W-hOyJh488flAlGeFpRj2HvY1PfwpWrq4xp0Jk6DQqwEvdLjT82_=w1200-h1200-k-no',
      'https://www.google.com/maps/place/ANYTIME+FITNESS+VO+THI+SAU/data=!4m7!3m6!1s0x31752f2ecef93ae7:0xa7a4f3482438426d!8m2!3d10.7888662!4d106.6927519!16s%2Fg%2F11s5454125!19sChIJ5zr5zi4vdTERbUI4JEjzpKc?authuser=0&hl=en&rclk=1'
    );
END $$;

-- Insert salon images
INSERT INTO salon_images (salon_id, url, alt, "order", is_cover) VALUES
  -- Luxe Hair Studio
  ('s1000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800', 'Luxe Hair Studio Interior', 0, TRUE),
  ('s1000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=800', 'Styling Station', 1, FALSE),
  ('s1000000-0000-0000-0000-000000000001', 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800', 'Hair Treatment Area', 2, FALSE),
  -- Glow Beauty Spa
  ('s1000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800', 'Glow Spa Reception', 0, TRUE),
  ('s1000000-0000-0000-0000-000000000002', 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=800', 'Treatment Room', 1, FALSE),
  -- Urban Nails
  ('s1000000-0000-0000-0000-000000000003', 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800', 'Nail Station', 0, TRUE),
  ('s1000000-0000-0000-0000-000000000003', 'https://images.unsplash.com/photo-1607779097040-26e80aa78e66?w=800', 'Nail Art Display', 1, FALSE),
  -- Anytime Fitness
  ('s1000000-0000-0000-0000-000000000006', 'https://lh3.googleusercontent.com/gps-cs-s/AG0ilSx7QO1R04kxp5VPK6hD3-0OXCH7wHtBgo9sEfVwUxZl-2TIdfBhlozMkgtjuoYvVrqnRs0ASZ__8EQDRY94W-hOyJh488flAlGeFpRj2HvY1PfwpWrq4xp0Jk6DQqwEvdLjT82_=w1200-h1200-k-no', 'Gym Interior', 0, TRUE),
  ('s1000000-0000-0000-0000-000000000006', 'https://lh3.googleusercontent.com/p/AF1QipMrNsjmtoPM9Rii23pW0Gy5ZA0jg34z1YGzo6u8=w1200-h1200-k-no', 'Equipment Area', 1, FALSE),
  ('s1000000-0000-0000-0000-000000000006', 'https://lh3.googleusercontent.com/gps-cs-s/AG0ilSw9N-feomPsEyM0H-kg2hzaevAgdBStkFViAUCubXDAcFQ6p4n0mYWyDl0Og0yyB-KBj162zf1j-01MJZFO9t4PSdzPBPHjq-WafJ7Q6FkdTBvWaHH95w1gkmosP9jEA2SxUUQ=w1200-h1200-k-no', 'Cardio Section', 2, FALSE),
  ('s1000000-0000-0000-0000-000000000006', 'https://lh3.googleusercontent.com/gps-cs-s/AG0ilSxorPVsJ1-YWkxFhkHF3R0f0j_OBKEVGkoqeVJQCvixNcX9gPS8PZVQW4MGGsq-Xu4-TJo-nM8bfJohyjngB45laWkXaSvX84LdBMJOBl_h_un6fBzIrBnLbtpOl0_87SgxqiO9=w1200-h1200-k-no', 'Weight Room', 3, FALSE);

-- Insert service categories
INSERT INTO service_categories (id, salon_id, name, description, "order") VALUES
  ('c1000000-0000-0000-0000-000000000001', 's1000000-0000-0000-0000-000000000001', 'Haircuts', 'Professional cutting services', 0),
  ('c1000000-0000-0000-0000-000000000002', 's1000000-0000-0000-0000-000000000001', 'Color & Highlights', 'Hair coloring services', 1),
  ('c1000000-0000-0000-0000-000000000003', 's1000000-0000-0000-0000-000000000001', 'Treatments', 'Hair treatments and conditioning', 2),
  ('c1000000-0000-0000-0000-000000000004', 's1000000-0000-0000-0000-000000000002', 'Facials', 'Facial treatments', 0),
  ('c1000000-0000-0000-0000-000000000005', 's1000000-0000-0000-0000-000000000002', 'Massage', 'Body massage services', 1),
  ('c1000000-0000-0000-0000-000000000006', 's1000000-0000-0000-0000-000000000003', 'Manicure', 'Hand and nail care', 0),
  ('c1000000-0000-0000-0000-000000000007', 's1000000-0000-0000-0000-000000000003', 'Pedicure', 'Foot and nail care', 1);

-- Insert services
INSERT INTO services (salon_id, category_id, name, description, duration_minutes, price_from, price_to, price_currency, featured) VALUES
  -- Luxe Hair Studio services
  ('s1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Women''s Haircut & Style', 'Consultation, shampoo, cut, and blow-dry', 60, 65.00, 95.00, 'SGD', TRUE),
  ('s1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Men''s Haircut', 'Classic cut with styling', 30, 35.00, 50.00, 'SGD', FALSE),
  ('s1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000001', 'Kids Haircut', 'For children under 12', 30, 25.00, NULL, 'SGD', FALSE),
  ('s1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000002', 'Full Color', 'Single process color application', 90, 120.00, 180.00, 'SGD', TRUE),
  ('s1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000002', 'Highlights', 'Partial or full highlights', 120, 150.00, 280.00, 'SGD', FALSE),
  ('s1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000002', 'Balayage', 'Hand-painted highlights for natural look', 150, 200.00, 350.00, 'SGD', TRUE),
  ('s1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000003', 'Keratin Treatment', 'Smoothing treatment for frizz-free hair', 180, 280.00, 450.00, 'SGD', TRUE),
  ('s1000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000003', 'Deep Conditioning', 'Intensive moisture treatment', 45, 50.00, 80.00, 'SGD', FALSE),

  -- Glow Beauty Spa services
  ('s1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000004', 'Classic Facial', 'Deep cleansing and hydration', 60, 98.00, NULL, 'SGD', FALSE),
  ('s1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000004', 'Anti-Aging Facial', 'Advanced treatment with collagen boost', 90, 168.00, 228.00, 'SGD', TRUE),
  ('s1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000004', 'Hydrafacial', 'Multi-step treatment for radiant skin', 75, 188.00, NULL, 'SGD', TRUE),
  ('s1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000005', 'Swedish Massage', 'Relaxing full body massage', 60, 108.00, 148.00, 'SGD', FALSE),
  ('s1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000005', 'Deep Tissue Massage', 'Therapeutic massage for muscle tension', 90, 148.00, 198.00, 'SGD', TRUE),
  ('s1000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000005', 'Hot Stone Massage', 'Relaxation with heated stones', 90, 168.00, NULL, 'SGD', FALSE),

  -- Urban Nails services
  ('s1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000006', 'Classic Manicure', 'Nail shaping, cuticle care, and polish', 30, 28.00, NULL, 'SGD', FALSE),
  ('s1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000006', 'Gel Manicure', 'Long-lasting gel polish', 45, 45.00, NULL, 'SGD', TRUE),
  ('s1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000006', 'Nail Art', 'Custom nail art designs', 60, 60.00, 120.00, 'SGD', TRUE),
  ('s1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000007', 'Classic Pedicure', 'Complete foot care and polish', 45, 38.00, NULL, 'SGD', FALSE),
  ('s1000000-0000-0000-0000-000000000003', 'c1000000-0000-0000-0000-000000000007', 'Spa Pedicure', 'Luxurious pedicure with mask', 60, 58.00, NULL, 'SGD', TRUE);

-- Insert staff
INSERT INTO staff (id, salon_id, name, title, bio, avatar, rating, review_count) VALUES
  ('st100000-0000-0000-0000-000000000001', 's1000000-0000-0000-0000-000000000001', 'Michelle Tan', 'Creative Director', '20 years of experience in hair styling', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200', 4.9, 156),
  ('st100000-0000-0000-0000-000000000002', 's1000000-0000-0000-0000-000000000001', 'David Lee', 'Senior Stylist', 'Color specialist with 12 years experience', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200', 4.8, 98),
  ('st100000-0000-0000-0000-000000000003', 's1000000-0000-0000-0000-000000000001', 'Sarah Chen', 'Stylist', 'Specializes in Asian hair textures', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200', 4.7, 67),
  ('st100000-0000-0000-0000-000000000004', 's1000000-0000-0000-0000-000000000002', 'Dr. Amanda Wong', 'Spa Director', 'Certified aesthetician and wellness expert', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200', 4.9, 203),
  ('st100000-0000-0000-0000-000000000005', 's1000000-0000-0000-0000-000000000002', 'James Liu', 'Senior Therapist', 'Specialized in therapeutic massage', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200', 4.8, 145),
  ('st100000-0000-0000-0000-000000000006', 's1000000-0000-0000-0000-000000000003', 'Nina Park', 'Lead Nail Artist', 'Award-winning nail art specialist', 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200', 4.9, 112);

-- Insert opening hours for salons
INSERT INTO opening_hours (salon_id, day_of_week, open_time, close_time, is_closed, is_24_hours) VALUES
  -- Luxe Hair Studio (Mon-Sat 10-20, Sun 11-18)
  ('s1000000-0000-0000-0000-000000000001', 0, '11:00', '18:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000001', 1, '10:00', '20:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000001', 2, '10:00', '20:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000001', 3, '10:00', '20:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000001', 4, '10:00', '20:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000001', 5, '10:00', '20:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000001', 6, '10:00', '20:00', FALSE, FALSE),

  -- Glow Beauty Spa (Daily 10-21)
  ('s1000000-0000-0000-0000-000000000002', 0, '10:00', '21:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000002', 1, '10:00', '21:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000002', 2, '10:00', '21:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000002', 3, '10:00', '21:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000002', 4, '10:00', '21:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000002', 5, '10:00', '21:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000002', 6, '10:00', '21:00', FALSE, FALSE),

  -- Urban Nails (Mon closed, Tue-Sun 10-19)
  ('s1000000-0000-0000-0000-000000000003', 0, '10:00', '19:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000003', 1, NULL, NULL, TRUE, FALSE),
  ('s1000000-0000-0000-0000-000000000003', 2, '10:00', '19:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000003', 3, '10:00', '19:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000003', 4, '10:00', '19:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000003', 5, '10:00', '19:00', FALSE, FALSE),
  ('s1000000-0000-0000-0000-000000000003', 6, '10:00', '19:00', FALSE, FALSE),

  -- Anytime Fitness (24 hours)
  ('s1000000-0000-0000-0000-000000000006', 0, NULL, NULL, FALSE, TRUE),
  ('s1000000-0000-0000-0000-000000000006', 1, NULL, NULL, FALSE, TRUE),
  ('s1000000-0000-0000-0000-000000000006', 2, NULL, NULL, FALSE, TRUE),
  ('s1000000-0000-0000-0000-000000000006', 3, NULL, NULL, FALSE, TRUE),
  ('s1000000-0000-0000-0000-000000000006', 4, NULL, NULL, FALSE, TRUE),
  ('s1000000-0000-0000-0000-000000000006', 5, NULL, NULL, FALSE, TRUE),
  ('s1000000-0000-0000-0000-000000000006', 6, NULL, NULL, FALSE, TRUE);

-- Insert reviews (note: these won't trigger the rating update since we set rating directly on salon)
INSERT INTO reviews (salon_id, staff_id, user_name, user_avatar, rating, comment, review_time_text, source, created_at) VALUES
  -- Luxe Hair Studio reviews
  ('s1000000-0000-0000-0000-000000000001', 'st100000-0000-0000-0000-000000000001', 'Jessica L.', NULL, 5, 'Michelle is absolutely amazing! She understood exactly what I wanted and delivered beyond my expectations. The salon has a wonderful atmosphere.', '2 days ago', 'internal', NOW() - INTERVAL '2 days'),
  ('s1000000-0000-0000-0000-000000000001', 'st100000-0000-0000-0000-000000000002', 'Andrew K.', NULL, 5, 'David did an incredible job with my balayage. The color is perfect and looks so natural. Will definitely be coming back!', '5 days ago', 'internal', NOW() - INTERVAL '5 days'),
  ('s1000000-0000-0000-0000-000000000001', 'st100000-0000-0000-0000-000000000003', 'Rachel T.', NULL, 4, 'Good haircut, though had to wait a bit longer than expected. Sarah was very friendly and skilled.', '1 week ago', 'internal', NOW() - INTERVAL '1 week'),

  -- Glow Beauty Spa reviews
  ('s1000000-0000-0000-0000-000000000002', 'st100000-0000-0000-0000-000000000004', 'Emily W.', NULL, 5, 'The Hydrafacial was absolutely divine! My skin has never looked better. Dr. Wong is so knowledgeable and made me feel completely at ease.', '3 days ago', 'internal', NOW() - INTERVAL '3 days'),
  ('s1000000-0000-0000-0000-000000000002', 'st100000-0000-0000-0000-000000000005', 'Michael C.', NULL, 5, 'Best deep tissue massage I''ve ever had. James really knows how to work out the knots. The spa is so peaceful and relaxing.', '1 week ago', 'internal', NOW() - INTERVAL '1 week'),

  -- Urban Nails reviews
  ('s1000000-0000-0000-0000-000000000003', 'st100000-0000-0000-0000-000000000006', 'Sophia H.', NULL, 5, 'Nina is a true artist! My nail art design was exactly what I envisioned. Love this place!', '4 days ago', 'internal', NOW() - INTERVAL '4 days'),
  ('s1000000-0000-0000-0000-000000000003', NULL, 'Lisa M.', NULL, 4, 'Great gel manicure, lasted over 3 weeks without chipping. Will come back for sure.', '2 weeks ago', 'internal', NOW() - INTERVAL '2 weeks'),

  -- Anytime Fitness reviews (from your data)
  ('s1000000-0000-0000-0000-000000000006', NULL, 'Joe Smuch', NULL, 1, 'False advertising. They act like you get a free day pass then refuse to give it. DO NOT FEED THEM YOUR INFO!', 'a week ago', 'google', NOW() - INTERVAL '1 week'),
  ('s1000000-0000-0000-0000-000000000006', NULL, 'Elvira Peiris', NULL, 5, 'I really enjoyed visiting the gym. I was traveling to Ho Chi Minh for few days and went to workout. Clean gym, has a lot of equipment that is enough for a workout. I bought a towel for 100K which is very affordable. Location is very good. There are many cafes in the area.', '3 weeks ago', 'google', NOW() - INTERVAL '3 weeks'),
  ('s1000000-0000-0000-0000-000000000006', NULL, 'Derrick Hau', NULL, 2, 'Current promo 12,500,000 for 18 months. As others have said, this is high compared to other gyms. I tried one day free trial. Gym was small, felt crowded even with few people. Only a few bench/squat racks, one deadlift, free weight area can comfortably fit 5-6 people, same with cardio. Aircon was at max but felt warm on a cool day. On a positive note, the people were very nice, especially Sally who spoke perfect English.', 'a month ago', 'google', NOW() - INTERVAL '1 month'),
  ('s1000000-0000-0000-0000-000000000006', NULL, 'chip chip', NULL, 5, 'good gym, friendly and sociable trainer (Jayden)', '2 months ago', 'google', NOW() - INTERVAL '2 months'),
  ('s1000000-0000-0000-0000-000000000006', NULL, 'Trương Tấn Hoàng', NULL, 5, 'About anytime fitness D1, I have been practicing here for a short time, I feel very comfortable here. The staff here are very enthusiastic, the people I know who practice here are very friendly.', '2 months ago', 'google', NOW() - INTERVAL '2 months'),
  ('s1000000-0000-0000-0000-000000000006', NULL, 'Ena Quijano', NULL, 5, 'Clean gym, great vibes, and super friendly staff! Anytime Fitness Vo Thi Sau kept me on track during my week in HCMC. Highly recommended!', '3 months ago', 'google', NOW() - INTERVAL '3 months');

-- Link salons with amenities
DO $$
DECLARE
  wifi_id UUID;
  parking_id UUID;
  ac_id UUID;
  card_id UUID;
  accessible_id UUID;
  refreshments_id UUID;
  locker_id UUID;
  shower_id UUID;
  h24_id UUID;
BEGIN
  SELECT id INTO wifi_id FROM amenities WHERE name = 'Free WiFi';
  SELECT id INTO parking_id FROM amenities WHERE name = 'Parking';
  SELECT id INTO ac_id FROM amenities WHERE name = 'Air Conditioning';
  SELECT id INTO card_id FROM amenities WHERE name = 'Card Payment';
  SELECT id INTO accessible_id FROM amenities WHERE name = 'Wheelchair Accessible';
  SELECT id INTO refreshments_id FROM amenities WHERE name = 'Refreshments';
  SELECT id INTO locker_id FROM amenities WHERE name = 'Locker Room';
  SELECT id INTO shower_id FROM amenities WHERE name = 'Shower';
  SELECT id INTO h24_id FROM amenities WHERE name = '24 Hours';

  -- Luxe Hair Studio
  INSERT INTO salon_amenities (salon_id, amenity_id) VALUES
    ('s1000000-0000-0000-0000-000000000001', wifi_id),
    ('s1000000-0000-0000-0000-000000000001', ac_id),
    ('s1000000-0000-0000-0000-000000000001', card_id),
    ('s1000000-0000-0000-0000-000000000001', refreshments_id);

  -- Glow Beauty Spa
  INSERT INTO salon_amenities (salon_id, amenity_id) VALUES
    ('s1000000-0000-0000-0000-000000000002', wifi_id),
    ('s1000000-0000-0000-0000-000000000002', parking_id),
    ('s1000000-0000-0000-0000-000000000002', ac_id),
    ('s1000000-0000-0000-0000-000000000002', card_id),
    ('s1000000-0000-0000-0000-000000000002', accessible_id),
    ('s1000000-0000-0000-0000-000000000002', refreshments_id);

  -- Urban Nails
  INSERT INTO salon_amenities (salon_id, amenity_id) VALUES
    ('s1000000-0000-0000-0000-000000000003', wifi_id),
    ('s1000000-0000-0000-0000-000000000003', ac_id),
    ('s1000000-0000-0000-0000-000000000003', card_id);

  -- Anytime Fitness
  INSERT INTO salon_amenities (salon_id, amenity_id) VALUES
    ('s1000000-0000-0000-0000-000000000006', wifi_id),
    ('s1000000-0000-0000-0000-000000000006', ac_id),
    ('s1000000-0000-0000-0000-000000000006', card_id),
    ('s1000000-0000-0000-0000-000000000006', locker_id),
    ('s1000000-0000-0000-0000-000000000006', shower_id),
    ('s1000000-0000-0000-0000-000000000006', h24_id);
END $$;

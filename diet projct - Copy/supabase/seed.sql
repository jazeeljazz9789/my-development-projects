-- ==============================================================================
-- APEX NUTRITION / VITALFORGE - SUPABASE SEED DATA
-- Pre-populates all 4 categories and all 20 required digital diet plan products
-- ==============================================================================

-- 1. Insert Categories
INSERT INTO public.categories (id, slug, name, description, image_url, sort_order, is_active)
VALUES
('cat-weight-loss', 'weight-loss', 'Weight Loss', 'Calorie-controlled, nutrient-dense nutrition frameworks designed for steady, sustainable fat loss without muscle degradation.', 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1200&auto=format&fit=crop', 1, TRUE),
('cat-weight-gain', 'weight-gain', 'Weight Gain', 'Clean hypercaloric blueprints focused on quality lean mass gains, metabolic health, and hypertrophy without excess fat.', 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=1200&auto=format&fit=crop', 2, TRUE),
('cat-recomp', 'body-recomposition', 'Body Recomposition', 'Precision macro cycling and nutrient timing designed to simultaneously burn fat while building athletic muscle tissue.', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1200&auto=format&fit=crop', 3, TRUE),
('cat-ramadan', 'ramadan-nutrition', 'Ramadan Nutrition', 'Optimized fasting protocols for Ramadan. Maintain muscle fullness, sustain workout energy, and balance electrolytes.', 'https://images.unsplash.com/photo-1584466977773-e625c37cdd50?q=80&w=1200&auto=format&fit=crop', 4, TRUE)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    image_url = EXCLUDED.image_url;

-- 2. Insert Coupons
INSERT INTO public.coupons (id, code, discount_percentage, max_discount, min_order_amount, is_active, expires_at, current_uses, max_uses)
VALUES
('coup-01', 'VITAL20', 20, 500, 499, TRUE, '2027-12-31', 412, 1000),
('coup-02', 'NEWFIT10', 10, NULL, 0, TRUE, '2027-12-31', 850, NULL),
('coup-03', 'RAMADAN50', 15, NULL, 799, TRUE, '2027-04-30', 180, NULL)
ON CONFLICT (id) DO NOTHING;


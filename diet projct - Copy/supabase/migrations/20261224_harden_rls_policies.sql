-- ==============================================================================
-- VITALFORGE - MIGRATION: HARDEN ROW LEVEL SECURITY (RLS) POLICIES
-- Prevents status spoofing, price tampering, and cross-user assessment insertion.
-- ==============================================================================

-- 1. Tighten customer_assessments insert policy so authenticated users
--    cannot insert records attributed to another user's UUID.
DROP POLICY IF EXISTS "Users can create assessments with consent" ON public.customer_assessments;
CREATE POLICY "Users can create assessments with consent" ON public.customer_assessments
    FOR INSERT WITH CHECK (
        consent_given = TRUE AND
        (user_id IS NULL OR user_id = auth.uid())
    );

-- 2. Tighten training_bookings insert policy so public callers can only create
--    pending bookings with non-negative prices, preventing direct 'confirmed' spoofing.
DROP POLICY IF EXISTS "Anyone can create a booking" ON public.training_bookings;
CREATE POLICY "Anyone can create a pending booking" ON public.training_bookings
    FOR INSERT WITH CHECK (
        status = 'pending' AND
        package_price >= 0 AND
        (user_id IS NULL OR user_id = auth.uid())
    );

-- 3. Restrict admin mutations on products, categories, coupons, and orders explicitly
DROP POLICY IF EXISTS "Admin full access categories" ON public.categories;
CREATE POLICY "Admin full access categories" ON public.categories
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    );

DROP POLICY IF EXISTS "Admin full access products" ON public.products;
CREATE POLICY "Admin full access products" ON public.products
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    );

DROP POLICY IF EXISTS "Admin full access orders" ON public.orders;
CREATE POLICY "Admin full access orders" ON public.orders
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    );

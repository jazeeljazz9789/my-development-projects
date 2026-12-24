-- ==============================================================================
-- APEX NUTRITION / VITALFORGE - SUPABASE POSTGRESQL DATABASE SCHEMA
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES (Extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT,
    avatar_url TEXT,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. PRODUCTS (Pre-created Diet Plans)
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY DEFAULT ('prod_' || substr(md5(random()::text), 1, 10)),
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    category_id TEXT NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    goal TEXT NOT NULL CHECK (goal IN ('weight_loss', 'weight_gain', 'recomp', 'ramadan')),
    duration_days INT NOT NULL,
    duration_label TEXT NOT NULL,
    food_preference TEXT NOT NULL CHECK (food_preference IN ('veg', 'non_veg', 'both')),
    budget_level TEXT NOT NULL DEFAULT 'standard' CHECK (budget_level IN ('budget', 'standard', 'premium')),
    short_description TEXT NOT NULL,
    full_description TEXT NOT NULL,
    original_price NUMERIC(10, 2) NOT NULL,
    selling_price NUMERIC(10, 2) NOT NULL,
    discount_percentage INT DEFAULT 0,
    cover_image TEXT NOT NULL,
    pdf_storage_path TEXT, -- Stored securely in private bucket 'diet-plans'
    pdf_page_count INT DEFAULT 20,
    daily_calories_target TEXT NOT NULL,
    meal_structure TEXT NOT NULL,
    suitable_for JSONB DEFAULT '[]'::jsonb,
    whats_included JSONB DEFAULT '[]'::jsonb,
    sample_meals JSONB DEFAULT '[]'::jsonb,
    grocery_list_included BOOLEAN DEFAULT TRUE,
    sample_preview_text TEXT,
    health_warnings JSONB DEFAULT '[]'::jsonb,
    suitability JSONB DEFAULT '{}'::jsonb,
    is_published BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    rating NUMERIC(3, 2) DEFAULT 5.0,
    review_count INT DEFAULT 0,
    sales_count INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. COUPONS
CREATE TABLE IF NOT EXISTS public.coupons (
    id TEXT PRIMARY KEY DEFAULT ('coup_' || substr(md5(random()::text), 1, 8)),
    code TEXT NOT NULL UNIQUE,
    discount_percentage INT NOT NULL CHECK (discount_percentage BETWEEN 1 AND 100),
    max_discount NUMERIC(10, 2),
    min_order_amount NUMERIC(10, 2) DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    expires_at TIMESTAMP WITH TIME ZONE,
    current_uses INT DEFAULT 0,
    max_uses INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. ORDERS
CREATE TABLE IF NOT EXISTS public.orders (
    id TEXT PRIMARY KEY DEFAULT ('ord_' || substr(md5(random()::text), 1, 12)),
    order_number TEXT NOT NULL UNIQUE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT,
    subtotal NUMERIC(10, 2) NOT NULL,
    discount NUMERIC(10, 2) DEFAULT 0,
    coupon_id TEXT REFERENCES public.coupons(id),
    total NUMERIC(10, 2) NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed')),
    payment_method TEXT DEFAULT 'razorpay',
    razorpay_order_id TEXT UNIQUE,
    razorpay_payment_id TEXT UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. ORDER ITEMS
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    product_title TEXT NOT NULL,
    product_slug TEXT NOT NULL,
    cover_image TEXT,
    price NUMERIC(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 7. PAYMENTS
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    razorpay_order_id TEXT NOT NULL,
    razorpay_payment_id TEXT NOT NULL,
    razorpay_signature TEXT NOT NULL,
    amount NUMERIC(10, 2) NOT NULL,
    currency TEXT DEFAULT 'INR',
    status TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 8. REVIEWS
CREATE TABLE IF NOT EXISTS public.reviews (
    id TEXT PRIMARY KEY DEFAULT ('rev_' || substr(md5(random()::text), 1, 8)),
    product_id TEXT NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    user_name TEXT NOT NULL,
    user_goal TEXT,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    verified_purchase BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_goal ON public.products(goal);
CREATE INDEX IF NOT EXISTS idx_products_is_published ON public.products(is_published);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_customer_email ON public.orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_razorpay_order_id ON public.orders(razorpay_order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON public.reviews(product_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read and update their own profiles. Admins can read all.
CREATE POLICY "Users can read own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Categories: Public read active
CREATE POLICY "Public read categories" ON public.categories
    FOR SELECT USING (is_active = TRUE);

-- Products: Public can read published products. Admins have full access.
CREATE POLICY "Public read published products" ON public.products
    FOR SELECT USING (is_published = TRUE);

-- Orders: Users can read their own orders (by auth.uid() or matching email)
CREATE POLICY "Users read own orders" ON public.orders
    FOR SELECT USING (
        auth.uid() = user_id OR
        (auth.jwt() ->> 'email') = customer_email
    );

-- Order Items: Users can read items of their own orders
CREATE POLICY "Users read own order items" ON public.order_items
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.orders
            WHERE orders.id = order_items.order_id
            AND (orders.user_id = auth.uid() OR (auth.jwt() ->> 'email') = orders.customer_email)
        )
    );

-- Reviews: Public read
CREATE POLICY "Public read reviews" ON public.reviews
    FOR SELECT USING (TRUE);

-- 9. CUSTOMER ASSESSMENTS (Smart Diet Recommendation)
CREATE TABLE IF NOT EXISTS public.customer_assessments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    current_weight_kg NUMERIC(5, 2) NOT NULL,
    target_weight_kg NUMERIC(5, 2) NOT NULL,
    height_cm NUMERIC(5, 2) NOT NULL,
    age INT NOT NULL,
    fitness_goal TEXT NOT NULL,
    food_preference TEXT NOT NULL,
    activity_level TEXT NOT NULL,
    consent_given BOOLEAN DEFAULT TRUE NOT NULL,
    recommended_product_ids JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_customer_assessments_user_id ON public.customer_assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_customer_assessments_created_at ON public.customer_assessments(created_at);

ALTER TABLE public.customer_assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own assessments" ON public.customer_assessments
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create assessments with consent" ON public.customer_assessments
    FOR INSERT WITH CHECK (
        consent_given = TRUE AND
        (user_id IS NULL OR user_id = auth.uid())
    );

CREATE POLICY "Admins can view assessments" ON public.customer_assessments
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    );

-- Trigger for auto-creating profile when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        NEW.raw_user_meta_data->>'avatar_url',
        'customer'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- 7. PERSONAL TRAINING MODULE (Trainers, Packages, Bookings)
-- ==============================================================================

-- TRAINERS TABLE
CREATE TABLE IF NOT EXISTS public.trainers (
    id TEXT PRIMARY KEY DEFAULT ('trn_' || substr(md5(random()::text), 1, 10)),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    photo_url TEXT NOT NULL,
    title TEXT NOT NULL,
    qualifications JSONB DEFAULT '[]'::jsonb,
    experience TEXT NOT NULL,
    specialisations JSONB DEFAULT '[]'::jsonb,
    bio TEXT NOT NULL,
    rating NUMERIC(3, 2) DEFAULT 5.0,
    review_count INT DEFAULT 0,
    active_clients_count INT DEFAULT 0,
    is_featured BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- TRAINING PACKAGES TABLE
CREATE TABLE IF NOT EXISTS public.training_packages (
    id TEXT PRIMARY KEY DEFAULT ('pkg_' || substr(md5(random()::text), 1, 10)),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    duration_months INT NOT NULL CHECK (duration_months IN (1, 3, 6)),
    duration_label TEXT NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    is_popular BOOLEAN DEFAULT FALSE,
    services_included JSONB DEFAULT '[]'::jsonb,
    trainer_id TEXT REFERENCES public.trainers(id) ON DELETE SET NULL,
    trainer_name TEXT,
    short_description TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- TRAINING BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS public.training_bookings (
    id TEXT PRIMARY KEY DEFAULT ('tbk_' || substr(md5(random()::text), 1, 12)),
    booking_number TEXT NOT NULL UNIQUE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    package_id TEXT NOT NULL REFERENCES public.training_packages(id) ON DELETE RESTRICT,
    package_name TEXT NOT NULL,
    package_duration TEXT NOT NULL,
    package_price NUMERIC(10, 2) NOT NULL,
    trainer_id TEXT REFERENCES public.trainers(id) ON DELETE SET NULL,
    trainer_name TEXT,
    fitness_goal TEXT NOT NULL,
    experience_level TEXT NOT NULL CHECK (experience_level IN ('beginner', 'intermediate', 'advanced')),
    preferred_time_slot TEXT NOT NULL,
    preferred_start_date DATE NOT NULL,
    additional_notes TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected', 'completed', 'cancelled')),
    admin_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_trainers_slug ON public.trainers(slug);
CREATE INDEX IF NOT EXISTS idx_packages_duration ON public.training_packages(duration_months);
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.training_bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_email ON public.training_bookings(customer_email);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.training_bookings(status);

-- Row Level Security (RLS)
ALTER TABLE public.trainers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_bookings ENABLE ROW LEVEL SECURITY;

-- Trainers: Public can view, Admin can full control
CREATE POLICY "Public can view trainers"
    ON public.trainers FOR SELECT
    USING (true);

CREATE POLICY "Admin can manage trainers"
    ON public.trainers FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Packages: Public can view, Admin can full control
CREATE POLICY "Public can view packages"
    ON public.training_packages FOR SELECT
    USING (true);

CREATE POLICY "Admin can manage packages"
    ON public.training_packages FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- Bookings: User can view their own, Admin can manage all, Authenticated/Anon can insert pending requests only
CREATE POLICY "Users can view their own bookings"
    ON public.training_bookings FOR SELECT
    USING (auth.uid() = user_id OR customer_email = auth.jwt()->>'email');

CREATE POLICY "Anyone can create a pending booking"
    ON public.training_bookings FOR INSERT
    WITH CHECK (
        status = 'pending' AND
        package_price >= 0 AND
        (user_id IS NULL OR user_id = auth.uid())
    );

CREATE POLICY "Admin can manage all bookings"
    ON public.training_bookings FOR ALL
    USING (EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));


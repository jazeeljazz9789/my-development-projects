-- ==============================================================================
-- APEX NUTRITION / VITALFORGE - MIGRATION: PRODUCT SUITABILITY & ASSESSMENTS
-- ==============================================================================

-- 1. Extend products table with suitability metadata JSONB
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS suitability JSONB DEFAULT '{}'::jsonb;

-- Create index on suitability for faster json querying
CREATE INDEX IF NOT EXISTS idx_products_suitability ON public.products USING gin(suitability);

-- 2. Create customer assessments table to securely store customer goal assessment submissions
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

-- Index for user lookups
CREATE INDEX IF NOT EXISTS idx_customer_assessments_user_id ON public.customer_assessments(user_id);
CREATE INDEX IF NOT EXISTS idx_customer_assessments_created_at ON public.customer_assessments(created_at);

-- 3. Row Level Security (RLS) - strict privacy preservation:
-- Do not expose one customer's assessment information to another customer.
ALTER TABLE public.customer_assessments ENABLE ROW LEVEL SECURITY;

-- Customers can only read their own assessments
CREATE POLICY "Users can read own assessments" ON public.customer_assessments
    FOR SELECT USING (auth.uid() = user_id);

-- Customers can insert assessments only with consent
CREATE POLICY "Users can create assessments with consent" ON public.customer_assessments
    FOR INSERT WITH CHECK (consent_given = TRUE);

-- Admins can view assessments for aggregate analytics
CREATE POLICY "Admins can view assessments" ON public.customer_assessments
    FOR ALL USING (
        EXISTS (SELECT 1 FROM public.profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
    );


-- 1. Add is_archived column
ALTER TABLE public.menu_categories ADD COLUMN is_archived BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.menu_items ADD COLUMN is_archived BOOLEAN NOT NULL DEFAULT false;

-- 2. Archive Momos and Nuggets
UPDATE public.menu_items 
SET is_archived = true, is_available = false 
WHERE name IN ('Veg Momos (6 pcs)', 'Chicken Momos (6 pcs)', 'Chicken Nuggets', 'Veg Momos', 'Chicken Momos');

-- 3. Archive empty category (Quick Heat & Serve) if it has no active items
UPDATE public.menu_categories 
SET is_archived = true 
WHERE name = 'Quick Heat & Serve';

-- 4. Add 'Rolls' category
DO $$
DECLARE
    v_cat_rolls UUID;
BEGIN
    -- Check if Rolls exists first to make it idempotent
    SELECT id INTO v_cat_rolls FROM public.menu_categories WHERE name = 'Rolls';
    
    IF v_cat_rolls IS NULL THEN
        INSERT INTO public.menu_categories (name, sort_order) VALUES ('Rolls', 6) RETURNING id INTO v_cat_rolls;
    END IF;

    -- 5. Insert New Rolls
    INSERT INTO public.menu_items (category_id, name, hostel_price, midnight_price, stock_quantity)
    VALUES 
    (v_cat_rolls, 'Egg Roll', 59, 79, 30),
    (v_cat_rolls, 'Double Egg Roll', 69, 89, 30),
    (v_cat_rolls, 'Chicken Roll', 99, 129, 30),
    (v_cat_rolls, 'Double Chicken Roll', 139, 179, 30);
END $$;

-- 6. Storage Bucket for Food Images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('food_images', 'food_images', true)
ON CONFLICT (id) DO NOTHING;

-- 7. Storage Policies
CREATE POLICY "Public Access" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'food_images');

CREATE POLICY "Admin Insert Access" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'food_images' AND auth.role() = 'authenticated');

CREATE POLICY "Admin Update Access" 
ON storage.objects FOR UPDATE 
USING (bucket_id = 'food_images' AND auth.role() = 'authenticated');

CREATE POLICY "Admin Delete Access" 
ON storage.objects FOR DELETE 
USING (bucket_id = 'food_images' AND auth.role() = 'authenticated');

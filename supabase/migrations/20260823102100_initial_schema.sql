-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table: settings
CREATE TABLE IF NOT EXISTS public.settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hk_start_time TIME NOT NULL DEFAULT '19:00:00',
    hk_end_time TIME NOT NULL DEFAULT '22:00:00',
    mk_start_time TIME NOT NULL DEFAULT '22:00:00',
    mk_end_time TIME NOT NULL DEFAULT '03:00:00',
    force_mode VARCHAR(20) NOT NULL DEFAULT 'automatic' CHECK (force_mode IN ('automatic', 'hostel', 'midnight', 'closed')),
    low_stock_threshold INTEGER NOT NULL DEFAULT 5,
    restaurant_name VARCHAR(255) NOT NULL DEFAULT 'Hostel Kitchen',
    hk_tagline VARCHAR(255) NOT NULL DEFAULT 'Good Food. Great Vibes.',
    mk_tagline VARCHAR(255) NOT NULL DEFAULT 'Late Nights. Big Bites.',
    contact_phone VARCHAR(20) NOT NULL DEFAULT '+919999999999',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: menu_categories
CREATE TABLE IF NOT EXISTS public.menu_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: menu_items
CREATE TABLE IF NOT EXISTS public.menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID NOT NULL REFERENCES public.menu_categories(id) ON DELETE RESTRICT,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    hostel_price DECIMAL(10, 2) NOT NULL,
    midnight_price DECIMAL(10, 2) NOT NULL,
    stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    is_available BOOLEAN NOT NULL DEFAULT true,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: orders
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number VARCHAR(50) NOT NULL UNIQUE,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    delivery_location VARCHAR(50) NOT NULL CHECK (delivery_location IN ('NBH', 'SBH')),
    room_number VARCHAR(50),
    mode VARCHAR(20) NOT NULL CHECK (mode IN ('hostel', 'midnight')),
    status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled')),
    subtotal DECIMAL(10, 2) NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: order_items
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    menu_item_id UUID REFERENCES public.menu_items(id) ON DELETE SET NULL,
    item_name VARCHAR(255) NOT NULL,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL
);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers to update updated_at
DROP TRIGGER IF EXISTS update_settings_updated_at ON public.settings;
CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON public.settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_menu_items_updated_at ON public.menu_items;
CREATE TRIGGER update_menu_items_updated_at BEFORE UPDATE ON public.menu_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- RPC Function to safely place an order and deduct stock atomically
CREATE OR REPLACE FUNCTION place_order(
    p_order_number VARCHAR,
    p_customer_name VARCHAR,
    p_customer_phone VARCHAR,
    p_delivery_location VARCHAR,
    p_room_number VARCHAR,
    p_mode VARCHAR,
    p_subtotal DECIMAL,
    p_total_amount DECIMAL,
    p_items JSONB
) RETURNS UUID AS $$
DECLARE
    v_order_id UUID;
    v_item JSONB;
    v_menu_item_id UUID;
    v_qty INTEGER;
    v_current_stock INTEGER;
BEGIN
    -- 1. Create the order record
    INSERT INTO public.orders (order_number, customer_name, customer_phone, delivery_location, room_number, mode, subtotal, total_amount)
    VALUES (p_order_number, p_customer_name, p_customer_phone, p_delivery_location, p_room_number, p_mode, p_subtotal, p_total_amount)
    RETURNING id INTO v_order_id;

    -- 2. Process each item in the order
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_menu_item_id := (v_item->>'menu_item_id')::UUID;
        v_qty := (v_item->>'quantity')::INTEGER;
        
        -- Lock the row and check stock
        SELECT stock_quantity INTO v_current_stock 
        FROM public.menu_items 
        WHERE id = v_menu_item_id 
        FOR UPDATE;
        
        IF v_current_stock IS NULL THEN
            RAISE EXCEPTION 'Item % not found', v_menu_item_id;
        END IF;

        IF v_current_stock < v_qty THEN
            RAISE EXCEPTION 'Not enough stock for item %', v_menu_item_id;
        END IF;

        -- Deduct stock
        UPDATE public.menu_items 
        SET stock_quantity = stock_quantity - v_qty
        WHERE id = v_menu_item_id;

        -- Insert order item
        INSERT INTO public.order_items (order_id, menu_item_id, item_name, quantity, unit_price, total_price)
        VALUES (
            v_order_id, 
            v_menu_item_id, 
            v_item->>'item_name', 
            v_qty, 
            (v_item->>'unit_price')::DECIMAL, 
            (v_item->>'total_price')::DECIMAL
        );
    END LOOP;

    RETURN v_order_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- Set up Row Level Security (RLS)

-- 1. Enable RLS
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- 2. Public Read Access
CREATE POLICY "Public can view settings" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Public can view categories" ON public.menu_categories FOR SELECT USING (true);
CREATE POLICY "Public can view active menu items" ON public.menu_items FOR SELECT USING (true);

-- 3. Public Insert Access for Orders (using our RPC function bypassing RLS, but just in case we insert directly via service role, let's keep it tight)
-- Note: the RPC function `place_order` has `SECURITY DEFINER` so it executes with admin privileges. We don't actually need public insert policies for the tables if we use RPC.
-- But we'll add it for simplicity if we decide to use supabase-js direct inserts later.
CREATE POLICY "Public can insert orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can insert order items" ON public.order_items FOR INSERT WITH CHECK (true);

-- 4. Admin Access (authenticated users can do everything)
CREATE POLICY "Admins have full access to settings" ON public.settings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admins have full access to categories" ON public.menu_categories FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admins have full access to menu items" ON public.menu_items FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admins have full access to orders" ON public.orders FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Admins have full access to order items" ON public.order_items FOR ALL USING (auth.role() = 'authenticated');

-- Insert initial settings if none exist
INSERT INTO public.settings (force_mode)
SELECT 'automatic'
WHERE NOT EXISTS (SELECT 1 FROM public.settings);

-- 1. Add user_id to orders
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- 2. Create admin check function for convenience
CREATE OR REPLACE FUNCTION is_admin() RETURNS BOOLEAN AS $$
BEGIN
  RETURN (auth.jwt() ->> 'email' = 'harshakkumarbm@gmail.com');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Drop existing permissive 'authenticated' policies
DROP POLICY IF EXISTS "Admins have full access to settings" ON public.settings;
DROP POLICY IF EXISTS "Admins have full access to categories" ON public.menu_categories;
DROP POLICY IF EXISTS "Admins have full access to menu items" ON public.menu_items;
DROP POLICY IF EXISTS "Admins have full access to orders" ON public.orders;
DROP POLICY IF EXISTS "Admins have full access to order items" ON public.order_items;

-- 4. Re-create Admin policies using is_admin()
CREATE POLICY "Admins have full access to settings" ON public.settings FOR ALL USING (is_admin());
CREATE POLICY "Admins have full access to categories" ON public.menu_categories FOR ALL USING (is_admin());
CREATE POLICY "Admins have full access to menu items" ON public.menu_items FOR ALL USING (is_admin());
CREATE POLICY "Admins have full access to orders" ON public.orders FOR ALL USING (is_admin());
CREATE POLICY "Admins have full access to order items" ON public.order_items FOR ALL USING (is_admin());

-- 5. Add Customer policy for viewing their own orders
CREATE POLICY "Users can view their own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can view their own order items" ON public.order_items FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.orders o 
    WHERE o.id = order_items.order_id 
    AND o.user_id = auth.uid()
  )
);

-- 6. Update place_order RPC to accept p_user_id
CREATE OR REPLACE FUNCTION place_order(
    p_order_number VARCHAR,
    p_customer_name VARCHAR,
    p_customer_phone VARCHAR,
    p_delivery_location VARCHAR,
    p_room_number VARCHAR,
    p_mode VARCHAR,
    p_payment_method VARCHAR,
    p_user_id UUID,
    p_items JSONB
) RETURNS JSONB AS $$
DECLARE
    v_order_id UUID;
    v_item JSONB;
    v_menu_item_id UUID;
    v_item_name VARCHAR;
    v_qty INTEGER;
    v_current_stock INTEGER;
    v_unit_price DECIMAL;
    v_item_total DECIMAL;
    v_calculated_subtotal DECIMAL := 0;
BEGIN
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_menu_item_id := (v_item->>'menu_item_id')::UUID;
        v_qty := (v_item->>'quantity')::INTEGER;
        
        SELECT stock_quantity, name, CASE WHEN p_mode = 'midnight' THEN midnight_price ELSE hostel_price END 
        INTO v_current_stock, v_item_name, v_unit_price
        FROM public.menu_items WHERE id = v_menu_item_id FOR UPDATE;
        
        IF v_current_stock IS NULL THEN RAISE EXCEPTION 'Item % not found', v_menu_item_id; END IF;
        IF v_current_stock < v_qty THEN RAISE EXCEPTION 'Not enough stock for item %', v_item_name; END IF;

        v_calculated_subtotal := v_calculated_subtotal + (v_unit_price * v_qty);
    END LOOP;

    INSERT INTO public.orders (order_number, customer_name, customer_phone, delivery_location, room_number, mode, payment_method, user_id, subtotal, total_amount, payment_status)
    VALUES (p_order_number, p_customer_name, p_customer_phone, p_delivery_location, p_room_number, p_mode, p_payment_method, p_user_id, v_calculated_subtotal, v_calculated_subtotal, 'pending_payment')
    RETURNING id INTO v_order_id;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_menu_item_id := (v_item->>'menu_item_id')::UUID;
        v_qty := (v_item->>'quantity')::INTEGER;
        
        SELECT name, CASE WHEN p_mode = 'midnight' THEN midnight_price ELSE hostel_price END 
        INTO v_item_name, v_unit_price FROM public.menu_items WHERE id = v_menu_item_id;

        v_item_total := v_unit_price * v_qty;
        UPDATE public.menu_items SET stock_quantity = stock_quantity - v_qty WHERE id = v_menu_item_id;

        INSERT INTO public.order_items (order_id, menu_item_id, item_name, quantity, unit_price, total_price)
        VALUES (v_order_id, v_menu_item_id, v_item_name, v_qty, v_unit_price, v_item_total);
    END LOOP;

    RETURN json_build_object('order_id', v_order_id, 'calculated_total', v_calculated_subtotal);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

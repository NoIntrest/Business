-- Add Razorpay tracking columns to orders table
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS payment_status VARCHAR(20) NOT NULL DEFAULT 'pending_payment' CHECK (payment_status IN ('pending_payment', 'paid', 'failed')),
ADD COLUMN IF NOT EXISTS razorpay_order_id VARCHAR(100),
ADD COLUMN IF NOT EXISTS razorpay_payment_id VARCHAR(100);

-- Update the place_order RPC to calculate total amounts securely on the server side
-- By fetching the prices directly from the menu_items table, we prevent any frontend manipulation.
CREATE OR REPLACE FUNCTION place_order(
    p_order_number VARCHAR,
    p_customer_name VARCHAR,
    p_customer_phone VARCHAR,
    p_delivery_location VARCHAR,
    p_room_number VARCHAR,
    p_mode VARCHAR,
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
    -- Pass 1: Lock the rows, verify stock, and calculate the true subtotal
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_menu_item_id := (v_item->>'menu_item_id')::UUID;
        v_qty := (v_item->>'quantity')::INTEGER;
        
        -- Lock the row for this item to prevent race conditions and get the actual price
        SELECT 
            stock_quantity, 
            name,
            CASE WHEN p_mode = 'midnight' THEN midnight_price ELSE hostel_price END 
        INTO v_current_stock, v_item_name, v_unit_price
        FROM public.menu_items 
        WHERE id = v_menu_item_id 
        FOR UPDATE;
        
        IF v_current_stock IS NULL THEN
            RAISE EXCEPTION 'Item % not found', v_menu_item_id;
        END IF;

        IF v_current_stock < v_qty THEN
            RAISE EXCEPTION 'Not enough stock for item %', v_item_name;
        END IF;

        -- Calculate the secure running total for this order
        v_calculated_subtotal := v_calculated_subtotal + (v_unit_price * v_qty);
    END LOOP;

    -- 2. Create the order record with the SECURELY calculated total and default pending payment status
    INSERT INTO public.orders (
        order_number, 
        customer_name, 
        customer_phone, 
        delivery_location, 
        room_number, 
        mode, 
        subtotal, 
        total_amount,
        payment_status
    )
    VALUES (
        p_order_number, 
        p_customer_name, 
        p_customer_phone, 
        p_delivery_location, 
        p_room_number, 
        p_mode, 
        v_calculated_subtotal, 
        v_calculated_subtotal,
        'pending_payment'
    )
    RETURNING id INTO v_order_id;

    -- 3. Pass 2: Deduct stock and insert order items using the verified prices
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_menu_item_id := (v_item->>'menu_item_id')::UUID;
        v_qty := (v_item->>'quantity')::INTEGER;
        
        -- Get the price again (since we didn't store it in an array in Pass 1)
        SELECT 
            name,
            CASE WHEN p_mode = 'midnight' THEN midnight_price ELSE hostel_price END 
        INTO v_item_name, v_unit_price
        FROM public.menu_items 
        WHERE id = v_menu_item_id;

        v_item_total := v_unit_price * v_qty;

        -- Deduct stock
        UPDATE public.menu_items 
        SET stock_quantity = stock_quantity - v_qty
        WHERE id = v_menu_item_id;

        -- Insert order item
        INSERT INTO public.order_items (order_id, menu_item_id, item_name, quantity, unit_price, total_price)
        VALUES (
            v_order_id, 
            v_menu_item_id, 
            v_item_name, 
            v_qty, 
            v_unit_price, 
            v_item_total
        );
    END LOOP;

    -- Return order ID and the true calculated total so the backend can create a Razorpay order for this exact amount
    RETURN json_build_object('order_id', v_order_id, 'calculated_total', v_calculated_subtotal);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create Categories
DO $$
DECLARE
    v_cat_quick_bites UUID;
    v_cat_rice_bowls UUID;
    v_cat_fried_bites UUID;
    v_cat_heat_serve UUID;
    v_cat_addons UUID;
BEGIN
    INSERT INTO public.menu_categories (name, sort_order) VALUES ('Quick Bites', 1) RETURNING id INTO v_cat_quick_bites;
    INSERT INTO public.menu_categories (name, sort_order) VALUES ('Rice Bowls', 2) RETURNING id INTO v_cat_rice_bowls;
    INSERT INTO public.menu_categories (name, sort_order) VALUES ('Crispy Deep-Fried Bites', 3) RETURNING id INTO v_cat_fried_bites;
    INSERT INTO public.menu_categories (name, sort_order) VALUES ('Rolls', 4) RETURNING id INTO v_cat_heat_serve;
    INSERT INTO public.menu_categories (name, sort_order) VALUES ('Add-ons', 5) RETURNING id INTO v_cat_addons;

    -- Insert Quick Bites
    INSERT INTO public.menu_items (category_id, name, hostel_price, midnight_price, stock_quantity) VALUES 
    (v_cat_quick_bites, 'Plain Maggi', 49, 69, 50),
    (v_cat_quick_bites, 'Egg Maggi', 59, 79, 50),
    (v_cat_quick_bites, 'Masala Fries', 69, 89, 50),
    (v_cat_quick_bites, 'Egg Cheese Sandwich', 79, 119, 50);

    -- Insert Rice Bowls
    INSERT INTO public.menu_items (category_id, name, hostel_price, midnight_price, stock_quantity) VALUES 
    (v_cat_rice_bowls, 'Egg Rice Bowl', 79, 109, 30),
    (v_cat_rice_bowls, 'Chicken Rice Bowl', 119, 149, 30),
    (v_cat_rice_bowls, 'Double Chicken Rice Bowl', 159, 199, 30);

    -- Insert Fried Bites
    INSERT INTO public.menu_items (category_id, name, hostel_price, midnight_price, stock_quantity) VALUES 
    (v_cat_fried_bites, 'Chicken Popcorn', 79, 109, 40),
    (v_cat_fried_bites, 'French Fries', 59, 79, 40);

    -- Insert Rolls
    INSERT INTO public.menu_items (category_id, name, hostel_price, midnight_price, stock_quantity) VALUES 
    (v_cat_heat_serve, 'Egg Roll', 59, 79, 30),
    (v_cat_heat_serve, 'Double Egg Roll', 69, 89, 30),
    (v_cat_heat_serve, 'Chicken Roll', 99, 129, 30),
    (v_cat_heat_serve, 'Double Chicken Roll', 139, 179, 30);

    -- Insert Add-ons
    INSERT INTO public.menu_items (category_id, name, hostel_price, midnight_price, stock_quantity) VALUES 
    (v_cat_addons, 'Extra Egg', 15, 20, 100),
    (v_cat_addons, 'Extra Chicken', 40, 50, 100),
    (v_cat_addons, 'Extra Sauce', 10, 15, 100);
END $$;

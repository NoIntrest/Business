-- Fix sorting order for Rolls and Add-ons
UPDATE public.menu_categories SET sort_order = 4 WHERE name = 'Rolls';
UPDATE public.menu_categories SET sort_order = 5 WHERE name = 'Add-ons';

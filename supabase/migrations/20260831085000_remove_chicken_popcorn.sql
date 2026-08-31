-- Archive Chicken Popcorn
UPDATE public.menu_items 
SET is_archived = true, is_available = false 
WHERE name = 'Chicken Popcorn';

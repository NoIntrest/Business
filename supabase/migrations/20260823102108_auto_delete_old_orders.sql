-- Enable the pg_cron extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule a job to run every day at midnight
-- It will anonymize orders older than 1 month instead of deleting them,
-- preserving the order total and ID for revenue statistics.
SELECT cron.schedule(
  'anonymize-old-orders', -- Job name
  '0 0 * * *',            -- Cron schedule (every day at midnight)
  $$
    UPDATE public.orders
    SET 
      customer_name = 'Archived',
      customer_phone = 'Archived',
      delivery_location = 'Archived',
      room_number = NULL,
      status = 'archived'
    WHERE created_at < (now() - interval '1 month')
      AND status != 'archived';
  $$
);

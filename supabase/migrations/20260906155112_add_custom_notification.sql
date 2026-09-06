-- Migration to add custom notification fields to settings table

ALTER TABLE public.settings
ADD COLUMN custom_notice_text TEXT,
ADD COLUMN custom_notice_active BOOLEAN NOT NULL DEFAULT false;
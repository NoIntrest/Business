import { toZonedTime, format } from 'date-fns-tz';

export type Mode = 'hostel' | 'midnight' | 'closed';

export interface Settings {
  id: string;
  hk_start_time: string;
  hk_end_time: string;
  mk_start_time: string;
  mk_end_time: string;
  force_mode: 'automatic' | 'hostel' | 'midnight' | 'closed';
  low_stock_threshold: number;
  restaurant_name: string;
  hk_tagline: string;
  mk_tagline: string;
  contact_phone: string;
  custom_notice_text: string | null;
  custom_notice_active: boolean;
}

export function getCurrentMode(settings: Settings): Mode {
  if (settings.force_mode !== 'automatic') {
    return settings.force_mode as Mode;
  }

  const timeZone = 'Asia/Kolkata';
  const now = new Date();
  const zonedNow = toZonedTime(now, timeZone);
  const currentTime = format(zonedNow, 'HH:mm:ss');

  // Helper to check if current time is between start and end times
  const isBetween = (start: string, end: string, current: string) => {
    if (start < end) {
      return current >= start && current <= end;
    } else {
      // Handles overnight ranges like 22:00:00 to 03:00:00
      return current >= start || current <= end;
    }
  };

  if (isBetween(settings.hk_start_time, settings.hk_end_time, currentTime)) {
    return 'hostel';
  }

  if (isBetween(settings.mk_start_time, settings.mk_end_time, currentTime)) {
    return 'midnight';
  }

  return 'closed';
}

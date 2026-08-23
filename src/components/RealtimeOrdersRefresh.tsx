'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function RealtimeOrdersRefresh() {
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    const intervalId = setInterval(() => {
      router.refresh();
    }, 10000);

    return () => clearInterval(intervalId);
  }, [router]);

  return null;
}

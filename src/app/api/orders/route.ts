import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();
    // Check time restriction for SBH
    if (body.delivery_location === 'SBH') {
      const now = new Date();
      const istTime = new Date(now.toLocaleString("en-US", {timeZone: "Asia/Kolkata"}));
      const hours = istTime.getHours();
      const minutes = istTime.getMinutes();
      if (hours > 20 || (hours === 20 && minutes >= 30) || hours < 4) {
        return NextResponse.json({ error: 'Sorry, we are not accepting orders to SBH after 8:30 PM.' }, { status: 400 });
      }
    }

    // Generate order number
    const prefix = body.mode === 'midnight' ? 'MK' : 'HK';
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `${prefix}-${randomNum}`;
    
    // Call the RPC function to insert order and deduct stock atomically.
    const { data: rpcData, error } = await supabase.rpc('place_order', {
      p_order_number: orderNumber,
      p_customer_name: body.customer_name,
      p_customer_phone: body.customer_phone,
      p_delivery_location: body.delivery_location,
      p_room_number: body.room_number,
      p_mode: body.mode,
      p_payment_method: body.payment_method || 'CASH',
      p_user_id: body.user_id,
      p_items: body.items,
    });

    if (error) {
      console.error('Order creation error:', error);
      return NextResponse.json({ error: error.message || 'Failed to create order or out of stock' }, { status: 400 });
    }

    const orderId = rpcData.order_id;
    const calculatedTotal = parseFloat(rpcData.calculated_total);

    return NextResponse.json({ 
      success: true, 
      order: { 
        id: orderId, 
        order_number: orderNumber,
        amount: calculatedTotal,
      } 
    });
  } catch (err: any) {
    console.error('Order API error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}

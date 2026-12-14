-- 0013_restock_on_cancel.sql
-- Atomically update order status and restock daily_batches when cancelled
-- (or re-deduct if an order is restored from cancelled).

CREATE OR REPLACE FUNCTION public.update_order_status_atomic(
  p_order_id UUID,
  p_status TEXT,
  p_payment_status TEXT DEFAULT NULL
)
RETURNS TABLE (
  order_code TEXT,
  restocked BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_prev_status TEXT;
  v_order_code TEXT;
  v_item RECORD;
  v_restocked BOOLEAN := false;
  v_updated_batch UUID;
BEGIN
  SELECT o.status, o.order_code
    INTO v_prev_status, v_order_code
    FROM public.orders o
   WHERE o.id = p_order_id
     FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'ORDER_NOT_FOUND: Order not found.';
  END IF;

  IF v_prev_status <> 'cancelled' AND p_status = 'cancelled' THEN
    FOR v_item IN
      SELECT oi.batch_id, oi.weight_grams
        FROM public.order_items oi
       WHERE oi.order_id = p_order_id
       ORDER BY oi.batch_id ASC
    LOOP
      UPDATE public.daily_batches b
         SET remaining_grams = b.remaining_grams + v_item.weight_grams
       WHERE b.id = v_item.batch_id;
    END LOOP;
    v_restocked := true;
  ELSIF v_prev_status = 'cancelled' AND p_status <> 'cancelled' THEN
    FOR v_item IN
      SELECT oi.batch_id, oi.weight_grams
        FROM public.order_items oi
       WHERE oi.order_id = p_order_id
       ORDER BY oi.batch_id ASC
    LOOP
      UPDATE public.daily_batches b
         SET remaining_grams = b.remaining_grams - v_item.weight_grams
       WHERE b.id = v_item.batch_id
         AND b.remaining_grams >= v_item.weight_grams
       RETURNING b.id INTO v_updated_batch;

      IF NOT FOUND THEN
        RAISE EXCEPTION 'INSUFFICIENT_STOCK: Not enough remaining batch stock to restore this cancelled order.';
      END IF;
    END LOOP;
  END IF;

  UPDATE public.orders
     SET status = p_status,
         payment_status = COALESCE(p_payment_status, payment_status)
   WHERE id = p_order_id;

  RETURN QUERY SELECT v_order_code, v_restocked;
END;
$$;

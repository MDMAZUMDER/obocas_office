-- 06-test-orders-payments.sql
-- Orders, order items, payment transactions and events

WITH saudi_profile AS (
    SELECT p.id AS buyer_id FROM public.profiles p JOIN auth.users au ON au.id = p.id
    WHERE au.email = 'saudi.customer@example.com' LIMIT 1
),
saudi_gift AS (
    SELECT id AS gift_instance_id FROM public.gift_instances
    WHERE buyer_id = (SELECT p.id FROM public.profiles p JOIN auth.users au ON au.id = p.id
                      WHERE au.email = 'saudi.customer@example.com' LIMIT 1)
      AND status = 'published' ORDER BY created_at LIMIT 1
),
saudi_order AS (
    INSERT INTO public.orders (buyer_id, market_id, status, total_amount)
    SELECT sp.buyer_id, 'KSA', 'paid', 50.00
    FROM saudi_profile sp
    RETURNING id AS order_id
)
INSERT INTO public.order_items (order_id, gift_instance_id, unit_price)
SELECT so.order_id, sg.gift_instance_id, 50.00
FROM saudi_order so, saudi_gift sg;

WITH bd_profile AS (
    SELECT p.id AS buyer_id FROM public.profiles p JOIN auth.users au ON au.id = p.id
    WHERE au.email = 'bangladesh.customer@example.com' LIMIT 1
),
bd_gift AS (
    SELECT id AS gift_instance_id FROM public.gift_instances
    WHERE buyer_id = (SELECT p.id FROM public.profiles p JOIN auth.users au ON au.id = p.id
                      WHERE au.email = 'bangladesh.customer@example.com' LIMIT 1)
      AND status = 'published' ORDER BY created_at LIMIT 1
),
bd_order AS (
    INSERT INTO public.orders (buyer_id, market_id, status, total_amount)
    SELECT bp.buyer_id, 'BGD', 'pending', 1500.00
    FROM bd_profile bp
    RETURNING id AS order_id
)
INSERT INTO public.order_items (order_id, gift_instance_id, unit_price)
SELECT bo.order_id, bg.gift_instance_id, 1500.00
FROM bd_order bo, bd_gift bg;

WITH saudi_order AS (
    SELECT id AS order_id FROM public.orders
    WHERE buyer_id = (SELECT p.id FROM public.profiles p JOIN auth.users au ON au.id = p.id
                      WHERE au.email = 'saudi.customer@example.com' LIMIT 1)
      AND market_id = 'KSA' AND status = 'paid' ORDER BY created_at LIMIT 1
)
INSERT INTO public.payment_transactions (order_id, gateway_name, transaction_id, status)
SELECT so.order_id, 'stripe', 'txn_saudi_001', 'succeeded'
FROM saudi_order so;

WITH txn AS (
    SELECT id AS transaction_id FROM public.payment_transactions
    WHERE transaction_id = 'txn_saudi_001' LIMIT 1
)
INSERT INTO public.payment_events (transaction_id, event_type, raw_payload)
SELECT t.transaction_id, 'payment.succeeded',
       '{"event": "payment.succeeded", "amount": 5000, "currency": "sar"}'
FROM txn t;

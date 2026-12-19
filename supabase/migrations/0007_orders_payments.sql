-- 0007_orders_payments.sql
CREATE TABLE public.orders (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    buyer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
    market_id text REFERENCES public.countries(id) NOT NULL,
    status text DEFAULT 'pending',
    total_amount numeric(12,2) NOT NULL
);

CREATE TABLE public.order_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    gift_instance_id uuid REFERENCES public.gift_instances(id) UNIQUE NOT NULL,
    unit_price numeric(12,2) NOT NULL
);

CREATE TABLE public.payment_transactions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id uuid REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
    gateway_name text NOT NULL,
    transaction_id text UNIQUE NOT NULL,
    status text NOT NULL
);

CREATE TABLE public.payment_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id uuid REFERENCES public.payment_transactions(id) ON DELETE CASCADE NOT NULL,
    event_type text NOT NULL,
    raw_payload jsonb,
    created_at timestamptz DEFAULT now()
);

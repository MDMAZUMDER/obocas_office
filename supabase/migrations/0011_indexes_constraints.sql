-- 0011_indexes_constraints.sql
-- Indexes and Constraints Migration
-- Prerequisite: All migrations 0001 through 0010 must be applied
-- Purpose: Add database indexes and constraints for performance optimization

-- gift_instances indexes
CREATE INDEX IF NOT EXISTS idx_gift_instances_buyer_id
    ON public.gift_instances(buyer_id);

CREATE INDEX IF NOT EXISTS idx_gift_instances_template_id
    ON public.gift_instances(template_id);

CREATE INDEX IF NOT EXISTS idx_gift_instances_status
    ON public.gift_instances(status);

-- orders indexes
CREATE INDEX IF NOT EXISTS idx_orders_buyer_id
    ON public.orders(buyer_id);

CREATE INDEX IF NOT EXISTS idx_orders_status
    ON public.orders(status);

CREATE INDEX IF NOT EXISTS idx_orders_market_id
    ON public.orders(market_id);

-- order_items indexes
CREATE INDEX IF NOT EXISTS idx_order_items_order_id
    ON public.order_items(order_id);

CREATE INDEX IF NOT EXISTS idx_order_items_gift_instance_id
    ON public.order_items(gift_instance_id);

-- payment_transactions indexes
CREATE INDEX IF NOT EXISTS idx_payment_transactions_order_id
    ON public.payment_transactions(order_id);

CREATE INDEX IF NOT EXISTS idx_payment_transactions_status
    ON public.payment_transactions(status);

CREATE INDEX IF NOT EXISTS idx_payment_transactions_gateway_name
    ON public.payment_transactions(gateway_name);

-- payment_events indexes
CREATE INDEX IF NOT EXISTS idx_payment_events_transaction_id
    ON public.payment_events(transaction_id);

CREATE INDEX IF NOT EXISTS idx_payment_events_event_type
    ON public.payment_events(event_type);

CREATE INDEX IF NOT EXISTS idx_payment_events_created_at
    ON public.payment_events(created_at);

-- gift_access_logs indexes
CREATE INDEX IF NOT EXISTS idx_gift_access_logs_gift_instance_id
    ON public.gift_access_logs(gift_instance_id);

CREATE INDEX IF NOT EXISTS idx_gift_access_logs_accessed_at
    ON public.gift_access_logs(accessed_at);

-- admin_activity_logs indexes
CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_actor_id
    ON public.admin_activity_logs(actor_id);

CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_created_at
    ON public.admin_activity_logs(created_at);

CREATE INDEX IF NOT EXISTS idx_admin_activity_logs_action_type
    ON public.admin_activity_logs(action_type);

-- digital_gift_templates indexes
CREATE INDEX IF NOT EXISTS idx_digital_gift_templates_is_active
    ON public.digital_gift_templates(is_active);

CREATE INDEX IF NOT EXISTS idx_digital_gift_templates_category_id
    ON public.digital_gift_templates(category_id);

-- gift_categories indexes
CREATE INDEX IF NOT EXISTS idx_gift_categories_is_active
    ON public.gift_categories(is_active);

-- gift_media_assets indexes (also added in 0009, but included here for completeness)
CREATE INDEX IF NOT EXISTS idx_gift_media_assets_asset_type
    ON public.gift_media_assets(asset_type);

-- CHECK constraint on gift_instances.status (owner approved)
ALTER TABLE public.gift_instances
ADD CONSTRAINT chk_gift_instances_status
CHECK (status IN ('draft', 'published', 'delivered', 'expired', 'cancelled'));

-- CHECK constraint on orders.status (owner approved)
ALTER TABLE public.orders
ADD CONSTRAINT chk_orders_status
CHECK (status IN ('pending', 'confirmed', 'paid', 'cancelled', 'refunded'));

-- CHECK constraint on payment_transactions.status (owner approved)
ALTER TABLE public.payment_transactions
ADD CONSTRAINT chk_payment_transactions_status
CHECK (status IN ('pending', 'completed', 'failed', 'refunded', 'cancelled'));

-- FK constraint on gift_instances.order_id referencing orders(id) (owner approved)
ALTER TABLE public.gift_instances
ADD CONSTRAINT fk_gift_instances_order_id
FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE SET NULL;
-- 14-rls-security-tests.sql
-- RLS security tests (run as non-admin users to verify row-level isolation)

-- A buyer cannot see another buyer's orders
SET ROLE authenticated;
SET LOCAL role authenticated;

-- Attempt to select a gift instance owned by another user should return no rows
SELECT gi.id FROM public.gift_instances gi
WHERE gi.buyer_id = (SELECT p.id FROM public.profiles p JOIN auth.users au ON au.id = p.id
                     WHERE au.email = 'bangladesh.customer@example.com')
  AND auth.uid() = (SELECT p.id FROM public.profiles p JOIN auth.users au ON au.id = p.id
                    WHERE au.email = 'saudi.customer@example.com');

-- Own gifts are readable
SELECT gi.id FROM public.gift_instances gi
WHERE auth.uid() = gi.buyer_id;

-- Published gifts are publicly readable (recipient access via token)
SELECT gi.id, gi.access_slug_hash FROM public.gift_instances gi
WHERE gi.status = 'published';

-- Orders are only readable by their buyer
SELECT o.id FROM public.orders o WHERE auth.uid() = o.buyer_id;

RESET ROLE;

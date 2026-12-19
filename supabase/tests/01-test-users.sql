-- 01-test-users.sql
INSERT INTO auth.users (id, email) VALUES
(gen_random_uuid(), 'saudi.customer@example.com'),
(gen_random_uuid(), 'bangladesh.customer@example.com'),
(gen_random_uuid(), 'admin@obocas.com');
-- Note: Profiles are created via trigger after auth.users insertion

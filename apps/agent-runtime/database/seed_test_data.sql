-- Test data seed script
-- Run with: psql $DATABASE_URL -f database/seed_test_data.sql

BEGIN;

-- Tenant
INSERT INTO public.tenants (nano_id, name, slug, is_active)
VALUES ('test_tenant_001', 'Test Tenant', 'test-tenant', true)
ON CONFLICT (slug) DO NOTHING;

-- Admin user (belongs to tenant)
INSERT INTO public.users (nano_id, tenant_id, email, full_name, role, is_active)
VALUES (
    'test_user_001',
    (SELECT id FROM public.tenants WHERE slug = 'test-tenant'),
    'admin@test-tenant.com',
    'Test Admin',
    'admin',
    true
)
ON CONFLICT (tenant_id, email) DO NOTHING;

-- Publishable key
INSERT INTO public.tenant_publishable_keys (nano_id, tenant_id, publishable_key, name, environment, is_active)
VALUES (
    'test_pk_001',
    (SELECT id FROM public.tenants WHERE slug = 'test-tenant'),
    'pk_live_test_key_001',
    'Test Key',
    'dev',
    true
)
ON CONFLICT (publishable_key) DO NOTHING;

-- Auth provider (using a test OIDC issuer)
INSERT INTO public.tenant_auth_providers (
    nano_id, tenant_id, name, provider_type,
    issuer_url, jwks_url, audience,
    subject_claim, email_claim, name_claim,
    is_active
)
VALUES (
    'test_ap_001',
    (SELECT id FROM public.tenants WHERE slug = 'test-tenant'),
    'Test Auth Provider',
    'oidc',
    'https://dev-example.auth0.com/',
    'https://dev-example.auth0.com/.well-known/jwks.json',
    'https://api.test-tenant.com',
    'sub',
    'email',
    'name',
    true
)
ON CONFLICT (tenant_id, name) DO NOTHING;

-- End user (external user from tenant's app)
INSERT INTO public.end_users (nano_id, tenant_id, email, full_name, is_active)
VALUES (
    'test_eu_001',
    (SELECT id FROM public.tenants WHERE slug = 'test-tenant'),
    'enduser@example.com',
    'Test End User',
    true
)
ON CONFLICT DO NOTHING;

COMMIT;

-- Summary
SELECT 'tenants' AS table_name, id, nano_id, name FROM public.tenants WHERE slug = 'test-tenant'
UNION ALL
SELECT 'users', u.id, u.nano_id, u.email FROM public.users u JOIN public.tenants t ON u.tenant_id = t.id WHERE t.slug = 'test-tenant'
UNION ALL
SELECT 'publishable_keys', pk.id, pk.nano_id, pk.publishable_key FROM public.tenant_publishable_keys pk JOIN public.tenants t ON pk.tenant_id = t.id WHERE t.slug = 'test-tenant'
UNION ALL
SELECT 'auth_providers', ap.id, ap.nano_id, ap.issuer_url FROM public.tenant_auth_providers ap JOIN public.tenants t ON ap.tenant_id = t.id WHERE t.slug = 'test-tenant'
UNION ALL
SELECT 'end_users', eu.id, eu.nano_id, eu.email FROM public.end_users eu JOIN public.tenants t ON eu.tenant_id = t.id WHERE t.slug = 'test-tenant';

-- Migration: 003_grant_permissions
-- Description: Grant alba_app permissions on existing tables

-- Grant permissions on existing tables in "2026" schema
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA "2026" TO alba_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA "2026" TO alba_app;

-- Grant permissions on existing tables in "www" schema
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA "www" TO alba_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA "www" TO alba_app;
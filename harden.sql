-- Least-privilege permissions for the runtime role. Safe to re-run. Applied by `npm run db:harden`.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'mountainpick_app') THEN
    GRANT USAGE ON SCHEMA public TO mountainpick_app;
    REVOKE CREATE ON SCHEMA public FROM mountainpick_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO mountainpick_app;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO mountainpick_app;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO mountainpick_app;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO mountainpick_app;
    -- The audit log is append-only for the application.
    IF to_regclass('public.audit_log') IS NOT NULL THEN
      REVOKE UPDATE, DELETE, TRUNCATE ON TABLE public.audit_log FROM mountainpick_app;
    END IF;
  ELSE
    RAISE NOTICE 'Role mountainpick_app not found; skipping. (Fine for a single-role dev setup.)';
  END IF;
END $$;

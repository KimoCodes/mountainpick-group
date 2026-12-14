-- Least-privilege permissions for the runtime role. Safe to re-run. Applied by `npm run db:harden`.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'tensorafrica_app') THEN
    GRANT USAGE ON SCHEMA public TO tensorafrica_app;
    REVOKE CREATE ON SCHEMA public FROM tensorafrica_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO tensorafrica_app;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO tensorafrica_app;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO tensorafrica_app;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO tensorafrica_app;
    -- The audit log is append-only for the application.
    IF to_regclass('public.audit_log') IS NOT NULL THEN
      REVOKE UPDATE, DELETE, TRUNCATE ON TABLE public.audit_log FROM tensorafrica_app;
    END IF;
  ELSE
    RAISE NOTICE 'Role tensorafrica_app not found; skipping. (Fine for a single-role dev setup.)';
  END IF;
END $$;

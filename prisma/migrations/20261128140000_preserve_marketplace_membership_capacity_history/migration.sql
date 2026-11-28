DO $$
DECLARE
  foreign_key RECORD;
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'marketplace_account_members_account_id_fkey'
      AND conrelid = 'public.marketplace_account_members'::regclass
      AND confdeltype = 'r'
  ) THEN
    FOR foreign_key IN
      SELECT conname
      FROM pg_constraint
      WHERE contype = 'f'
        AND conrelid = 'public.marketplace_account_members'::regclass
        AND confrelid = 'public.marketplace_accounts'::regclass
    LOOP
      EXECUTE format(
        'ALTER TABLE public.marketplace_account_members DROP CONSTRAINT %I',
        foreign_key.conname
      );
    END LOOP;

    ALTER TABLE "marketplace_account_members"
      ADD CONSTRAINT "marketplace_account_members_account_id_fkey"
      FOREIGN KEY ("marketplace_account_id")
      REFERENCES "marketplace_accounts"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'marketplace_account_members_workspace_user_id_fkey'
      AND conrelid = 'public.marketplace_account_members'::regclass
      AND confdeltype = 'r'
  ) THEN
    FOR foreign_key IN
      SELECT conname
      FROM pg_constraint
      WHERE contype = 'f'
        AND conrelid = 'public.marketplace_account_members'::regclass
        AND confrelid = 'public.workspace_users'::regclass
    LOOP
      EXECUTE format(
        'ALTER TABLE public.marketplace_account_members DROP CONSTRAINT %I',
        foreign_key.conname
      );
    END LOOP;

    ALTER TABLE "marketplace_account_members"
      ADD CONSTRAINT "marketplace_account_members_workspace_user_id_fkey"
      FOREIGN KEY ("workspace_user_id")
      REFERENCES "workspace_users"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'marketplace_factory_capacity_entries_account_id_fkey'
      AND conrelid = 'public.marketplace_factory_capacity_entries'::regclass
      AND confdeltype = 'r'
  ) THEN
    FOR foreign_key IN
      SELECT conname
      FROM pg_constraint
      WHERE contype = 'f'
        AND conrelid = 'public.marketplace_factory_capacity_entries'::regclass
        AND confrelid = 'public.marketplace_accounts'::regclass
    LOOP
      EXECUTE format(
        'ALTER TABLE public.marketplace_factory_capacity_entries DROP CONSTRAINT %I',
        foreign_key.conname
      );
    END LOOP;

    ALTER TABLE "marketplace_factory_capacity_entries"
      ADD CONSTRAINT "marketplace_factory_capacity_entries_account_id_fkey"
      FOREIGN KEY ("marketplace_account_id")
      REFERENCES "marketplace_accounts"("id")
      ON DELETE RESTRICT ON UPDATE CASCADE;
  END IF;
END
$$;

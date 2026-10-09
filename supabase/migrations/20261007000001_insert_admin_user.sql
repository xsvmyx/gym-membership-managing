-- Migration: Seed initial administrator user in Supabase Auth
-- Email: admin@gym.com
-- Password: admin123456

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
DECLARE
    admin_id UUID := gen_random_uuid();
    admin_email TEXT := 'admin@gym.com';
    admin_password TEXT := 'admin123456';
    identity_data_json JSONB;
BEGIN
    -- Check if user already exists
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = admin_email) THEN
        identity_data_json := jsonb_build_object('sub', admin_id, 'email', admin_email);

        -- 1. Insert into auth.users
        INSERT INTO auth.users (
            instance_id,
            id,
            aud,
            role,
            email,
            encrypted_password,
            email_confirmed_at,
            recovery_sent_at,
            last_sign_in_at,
            raw_app_meta_data,
            raw_user_meta_data,
            created_at,
            updated_at,
            confirmation_token,
            email_change,
            email_change_token_new,
            recovery_token
        ) VALUES (
            '00000000-0000-0000-0000-000000000000',
            admin_id,
            'authenticated',
            'authenticated',
            admin_email,
            crypt(admin_password, gen_salt('bf')),
            now(),
            now(),
            now(),
            '{"provider":"email","providers":["email"]}'::jsonb,
            '{"role":"admin"}'::jsonb,
            now(),
            now(),
            '',
            '',
            '',
            ''
        );

        -- 2. Insert into auth.identities (handles both newer and older Supabase schemas)
        IF EXISTS (
            SELECT 1 
            FROM information_schema.columns 
            WHERE table_schema = 'auth' 
              AND table_name = 'identities' 
              AND column_name = 'provider_id'
        ) THEN
            EXECUTE format(
                'INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at) ' ||
                'VALUES (%L, %L, %L, %L, %L, now(), now(), now()) ON CONFLICT DO NOTHING',
                admin_id, admin_id, identity_data_json, 'email', admin_id::text
            );
        ELSE
            EXECUTE format(
                'INSERT INTO auth.identities (id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at) ' ||
                'VALUES (%L, %L, %L, %L, now(), now(), now()) ON CONFLICT DO NOTHING',
                admin_id, admin_id, identity_data_json, 'email'
            );
        END IF;

        RAISE NOTICE 'Administrator user % created successfully with ID %', admin_email, admin_id;
    ELSE
        RAISE NOTICE 'Administrator user % already exists, skipping.', admin_email;
    END IF;
END $$;

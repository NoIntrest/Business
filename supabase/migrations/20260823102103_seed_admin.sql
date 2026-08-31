-- Create a default admin user for testing purposes
-- Email: harshakkumarbm@gmail.com
-- Password: password123

DO $$
DECLARE
  v_user_id UUID := '11111111-1111-1111-1111-111111111111';
BEGIN
  -- Check if user already exists to avoid errors on multiple runs
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE email = 'harshakkumarbm@gmail.com') THEN
    INSERT INTO auth.users (
      id, 
      instance_id, 
      email, 
      encrypted_password, 
      email_confirmed_at, 
      raw_app_meta_data, 
      raw_user_meta_data, 
      aud, 
      role,
      created_at,
      updated_at
    )
    VALUES (
      v_user_id, 
      '00000000-0000-0000-0000-000000000000', 
      'harshakkumarbm@gmail.com', 
      crypt('password123', gen_salt('bf')),
      now(),
      '{"provider": "email", "providers": ["email"]}',
      '{}',
      'authenticated',
      'authenticated',
      now(),
      now()
    );

    INSERT INTO auth.identities (
      id, 
      user_id, 
      identity_data, 
      provider, 
      provider_id,
      last_sign_in_at, 
      created_at, 
      updated_at
    )
    VALUES (
      uuid_generate_v4(),
      v_user_id,
      format('{"sub":"%s","email":"%s"}', v_user_id::text, 'harshakkumarbm@gmail.com')::jsonb,
      'email',
      v_user_id::text,
      now(),
      now(),
      now()
    );
  END IF;
END $$;

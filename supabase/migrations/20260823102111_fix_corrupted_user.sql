-- Drop the manually created user because manual inserts into auth.users 
-- omit internal GoTrue fields which causes "Database error querying schema"
DELETE FROM auth.identities WHERE identity_data->>'email' = 'harshakkumarbm@gmail.com';
DELETE FROM auth.users WHERE email = 'harshakkumarbm@gmail.com';

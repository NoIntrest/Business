-- Update the admin check function to be case insensitive and robust
CREATE OR REPLACE FUNCTION is_admin() RETURNS BOOLEAN AS $$
BEGIN
  RETURN (LOWER(auth.jwt() ->> 'email') = 'harshakabhi12@gmail.com');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

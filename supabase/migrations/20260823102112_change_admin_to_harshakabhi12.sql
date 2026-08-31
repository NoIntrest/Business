-- Update the admin check function to use the new email
CREATE OR REPLACE FUNCTION is_admin() RETURNS BOOLEAN AS $$
BEGIN
  RETURN (auth.jwt() ->> 'email' = 'harshakabhi12@gmail.com');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update the admin check function to allow both known admin emails
CREATE OR REPLACE FUNCTION is_admin() RETURNS BOOLEAN AS $$
DECLARE
  user_email TEXT;
BEGIN
  user_email := LOWER(auth.jwt() ->> 'email');
  RETURN (user_email = 'harshakabhi12@gmail.com' OR user_email = 'harshakkumarbm@gmail.com');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

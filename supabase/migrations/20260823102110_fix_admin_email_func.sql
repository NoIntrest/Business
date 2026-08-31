-- 2. Create admin check function for convenience
CREATE OR REPLACE FUNCTION is_admin() RETURNS BOOLEAN AS $$
BEGIN
  RETURN (auth.jwt() ->> 'email' = 'harshakkumarbm@gmail.com');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

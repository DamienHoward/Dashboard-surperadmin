-- Delete the profile with this email to allow re-creation
DELETE FROM profiles WHERE email = 'issam.akhouche@gmail.com';

-- Also check if there is an organization linked to this email that might be half-created
-- (Optional, but good for cleanup)
DELETE FROM organizations WHERE billing_email = 'issam.akhouche@gmail.com';

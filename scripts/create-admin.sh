#!/bin/bash
# Create initial admin user
# Usage: ./scripts/create-admin.sh

API_URL="${API_URL:-http://localhost:8080}"

echo "Creating admin user..."
curl -s -X POST "${API_URL}/api/v1/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin",
    "email": "admin@yourdomain.com",
    "password": "changethispassword123"
  }' | python3 -m json.tool

echo ""
echo "Admin created! Now manually update the role in MongoDB:"
echo ""
echo "mongosh > use affiliate_platform"
echo "mongosh > db.users.updateOne({email: 'admin@yourdomain.com'}, {\$set: {role: 'admin'}})"

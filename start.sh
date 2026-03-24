#!/bin/sh
set -e

# Run migrations using the prisma binary from node_modules
echo "Running database migrations..."
./node_modules/.bin/prisma migrate deploy --schema ./prisma/schema.prisma || echo "Migrations skipped (prisma not found in standalone)"

echo "Starting Next.js..."
exec node server.js

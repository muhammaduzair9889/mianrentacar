#!/bin/sh
# Usage: set EMAIL environment variable then run this from project root on the server
DOMAIN="mianrentacar.app"
EMAIL="your-email@example.com"

if [ -z "$EMAIL" ] || [ "$EMAIL" = "your-email@example.com" ]; then
  echo "Please set EMAIL in this script to a valid address before running."
  exit 1
fi

echo "Requesting certificates for $DOMAIN and www.$DOMAIN"
docker-compose run --rm certbot certonly --webroot --webroot-path=/var/www/certbot \
  -d "$DOMAIN" -d "www.$DOMAIN" --email "$EMAIL" --agree-tos --no-eff-email

echo "Reloading nginx to pick up certificates..."
docker-compose exec nginx nginx -s reload || true

echo "Done. Certificates should be in ./nginx/certs/live/$DOMAIN"

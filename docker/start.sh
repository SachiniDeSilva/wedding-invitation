#!/bin/sh
set -e

export PORT="${PORT:-10000}"
echo "Listen ${PORT}" > /etc/apache2/ports.conf

php artisan migrate --force
php artisan config:cache
php artisan route:cache
php artisan view:cache

exec apache2-foreground

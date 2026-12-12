bash db-backup.sh && git pull && npm ci && npx prisma generate && npm run build && npx prisma migrate deploy && pm2 restart mountainpick

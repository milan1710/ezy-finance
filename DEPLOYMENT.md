# Ezy Finance Production Deployment

## App runtime

- Framework: Next.js 16 self-hosted Node server
- Process manager: PM2
- Reverse proxy: Nginx
- Domain: `ezyfinance.info`
- Internal app port: `3200`

## One-time server setup

```bash
cd /var/www/ezyfinance.info/ezy-finance
npm install
cp .env.production.example .env.production
```

Update `.env.production` as needed. The provided MongoDB URI targets the local MongoDB service already available on this server.

## Build and start

```bash
cd /var/www/ezyfinance.info/ezy-finance
npm run build
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd -u root --hp /root
```

`npm run build` now also copies `.next/static` and `public/` into the standalone runtime so CSS, JS, fonts, and public assets keep working after deploy.

## Nginx

```bash
cp /var/www/ezyfinance.info/ezy-finance/deploy/nginx/ezyfinance.info.conf /etc/nginx/sites-available/ezyfinance.info
ln -s /etc/nginx/sites-available/ezyfinance.info /etc/nginx/sites-enabled/ezyfinance.info
nginx -t
systemctl reload nginx
```

## SSL with Certbot

```bash
certbot --nginx -d ezyfinance.info
systemctl reload nginx
```

## Updates

```bash
cd /var/www/ezyfinance.info/ezy-finance
git pull
npm install
npm run build
pm2 restart ezy-finance --update-env
```

## Logs

```bash
pm2 logs ezy-finance
pm2 status ezy-finance
```

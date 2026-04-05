# Ezy News Production Deployment

## App runtime

- Framework: Next.js 16 self-hosted Node server
- Process manager: PM2
- Reverse proxy: Nginx
- Domain: `news.ezydigital.in`
- Internal app port: `3200`

## One-time server setup

```bash
cd /var/www/news.ezydigital.in/ezy-news
npm install
cp .env.production.example .env.production
```

Update `.env.production` as needed. The provided MongoDB URI targets the local MongoDB service already available on this server.

## Build and start

```bash
cd /var/www/news.ezydigital.in/ezy-news
npm run build
pm2 start ecosystem.config.js
pm2 save
pm2 startup systemd -u root --hp /root
```

`npm run build` now also copies `.next/static` and `public/` into the standalone runtime so CSS, JS, fonts, and public assets keep working after deploy.

## Nginx

```bash
cp /var/www/news.ezydigital.in/ezy-news/deploy/nginx/news.ezydigital.in.conf /etc/nginx/sites-available/news.ezydigital.in
ln -s /etc/nginx/sites-available/news.ezydigital.in /etc/nginx/sites-enabled/news.ezydigital.in
nginx -t
systemctl reload nginx
```

## SSL with Certbot

```bash
certbot --nginx -d news.ezydigital.in
systemctl reload nginx
```

## Updates

```bash
cd /var/www/news.ezydigital.in/ezy-news
git pull
npm install
npm run build
pm2 restart ezy-news --update-env
```

## Logs

```bash
pm2 logs ezy-news
pm2 status ezy-news
```

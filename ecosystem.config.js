module.exports = {
  apps: [
    {
      name: "ezy-news",
      cwd: "/var/www/news.ezydigital.in",
      script: "node_modules/next/dist/bin/next",
      args: "start",
      env: {
        NODE_ENV: "production",
        PORT: 3100
      }
    }
  ]
};
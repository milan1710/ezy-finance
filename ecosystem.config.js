module.exports = {
  apps: [
    {
      name: "ezy-news",
      cwd: "/var/www/news.ezydigital.in/ezy-news",
      script: "node",
      args: ".next/standalone/server.js",
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      max_memory_restart: "500M",
      env: {
        NODE_ENV: "production",
        HOSTNAME: "127.0.0.1",
        PORT: 3200,
      },
    },
  ],
};

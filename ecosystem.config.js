module.exports = {
  apps: [
    {
      name: "ezy-finance",
      cwd: "/var/www/ezyfinance.info/ezy-finance",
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

module.exports = {
  apps: [
    {
      name: "bp-app",
      port: "3000",
      exec_mode: "fork",
      exec_mode: "cluster",
      instances: "max",
      node_args: "--experimental-specifier-resolution=node",
      script: "./v1.0/server/index.mjs",
      env: {
        NODE_ENV: "production",
      },
      watch: false,
      instances: 1,
      autorestart: true,
      max_memory_restart: "512M",
      error_file: "./logs/err.log",
      out_file: "./logs/out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss",
    },
  ],
};

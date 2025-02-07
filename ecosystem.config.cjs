module.exports = {
  apps: [
    {
      name: "bp-app",
      port: "3000",
      exec_mode: "cluster",
      instances: "max",
      script: "./v1.0/server/index.mjs",
    },
  ],
};

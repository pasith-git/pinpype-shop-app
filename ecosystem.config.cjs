module.exports = {
  apps: [
    {
      name: "bp-counter",
      port: "3003",
      exec_mode: "cluster",
      instances: "max",
      script: "./.output/server/index.mjs",
    },
  ],
};

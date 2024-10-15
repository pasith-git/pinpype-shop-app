module.exports = {
    apps: [
      {
        name: 'loan_tracking_app',
        port: '3003',
        exec_mode: 'cluster',
        instances: 'max',
        script: './.output/server/index.mjs'
      }
    ],
  }
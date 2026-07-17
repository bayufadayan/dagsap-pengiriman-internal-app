module.exports = {
  apps: [
    {
      name: "spid-backend",
      script: "src/app.js",
      interpreter: "node",
      watch: false,
      merge_logs: true,
      env: {
        NODE_ENV: "production",
        PORT: 64047,
      },
    },
  ],
};

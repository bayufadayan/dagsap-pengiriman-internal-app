module.exports = {
  apps: [
    {
      name: "spid-frontend",
      version: "1.0.0",
      script: "npx",
      args: "serve -s dist -l 64046",
      interpreter: "none",
      watch: false,
      merge_logs: true,
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};

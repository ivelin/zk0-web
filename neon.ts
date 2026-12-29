import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  functions: {
    purge: {
      name: "rate limit purge",
      source: "neon/purge/index.ts",
    },
  },
  triggers: {
    "purge-hourly": {
      type: "schedule",
      function: "purge",
      cron: "0 * * * *",
      enabled: true,
    },
  },
});

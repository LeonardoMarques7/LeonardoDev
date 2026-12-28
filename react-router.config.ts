import type { Config } from "@react-router/dev/config";

// Site estático: a página é gerada no build e servida pela CDN, sem servidor.
export default {
  appDirectory: "src",
  ssr: false,
  prerender: ["/"],
} satisfies Config;

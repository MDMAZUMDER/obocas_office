import app from "../dist/server/index.js";
import { storage } from "./storage.mjs";
export default {
  async fetch(request, env) {
    if (
      !env.GOOGLE_CLIENT_ID ||
      !(env.GOOGLE_VAULT_SECRET?.length >= 32) ||
      !/^[a-f0-9]{64}$/.test(env.SUPPORT_DIGEST)
    )
      return new Response("Configuration incomplete", { status: 503 });
    if (
      new URL(request.url).pathname ===
        "/api/receiver/ObocasReceiver-test.apk" &&
      new URL(request.url).hostname !==
        "obocas-office.md-masum-2324.chatgpt.site"
    )
      return new Response("Receiver requires a signed build for this domain.", {
        status: 503,
      });
    try {
      return await app.fetch(request, {
        ...env,
        DB: env.DB,
        BUCKET: storage(env),
      });
    } catch {
      return new Response("Service unavailable", {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      });
    }
  },
};

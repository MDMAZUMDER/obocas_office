// A private Storage object holds the expiry and ciphertext in one atomic write.
export function storage(env, send = fetch) {
  const url = env.SUPABASE_URL,
    key = env.SUPABASE_SECRET_KEY;
  if (
    !/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url) ||
    !key?.startsWith("sb_secret_")
  )
    throw Error("Invalid Supabase configuration");
  const base = url + "/storage/v1";
  const headers = { apikey: key, "Content-Type": "application/json" };
  function request(path, options = {}) {
    return send(base + path, { redirect: "error", headers, ...options });
  }
  const bucket = "obocas-gifts";
  function object(id) {
    if (!/^[0-9a-f]{64}$/.test(id)) throw Error("Invalid object ID");
    return bucket + "/" + id + ".json";
  }
  return {
    async setup() {
      const path = "/bucket/" + bucket;
      let r = await request(path);
      if (
        r.status === 404 ||
        (r.status === 400 && (await r.clone().json()).statusCode == "404")
      ) {
        const created = await request("/bucket", {
          method: "POST",
          body: JSON.stringify({
            id: bucket,
            name: bucket,
            public: false,
            file_size_limit: 13000000,
            allowed_mime_types: ["application/json"],
          }),
        });
        if (!created.ok)
          throw Error("Cannot create private bucket: " + created.status);
        r = await request(path);
      }
      if (!r.ok || (await r.json()).public !== false)
        throw Error("Verify Supabase secret and private bucket");
    },
    async put(id, body, options) {
      const r = await request("/object/" + object(id), {
        method: "POST",
        headers: { ...headers, "x-upsert": "false" },
        body: JSON.stringify({ body, customMetadata: options.customMetadata }),
      });
      if (r.ok) return true;
      const error = await r.json().catch(() => ({}));
      if (
        r.status === 409 ||
        error.statusCode == "409" ||
        error.error === "Duplicate"
      )
        return null;
      throw Error("Gift upload failed: " + r.status);
    },
    async get(id) {
      const r = await request("/object/authenticated/" + object(id), {
        cache: "no-store",
      });
      if (!r.ok) {
        if (
          r.status === 404 ||
          (r.status === 400 && (await r.json()).statusCode == "404")
        )
          return null;
        throw Error("Gift read failed: " + r.status);
      }
      const data = await r.json();
      if (
        typeof data.body !== "string" ||
        !(data.body.startsWith("p1.") || (data.customMetadata?.kind === "template" && data.body.startsWith("z1."))) ||
        !data.customMetadata ||
        (data.customMetadata.until !== undefined &&
          !/^\d+$/.test(data.customMetadata.until))
      )
        throw Error("Invalid gift");
      return data;
    },
  };
}

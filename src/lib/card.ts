export type Card = { theme: number; to: string; from: string; note: string };
const encoder = new TextEncoder();
function encode(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}
function decode(value: string) {
  return Uint8Array.from(
    atob(value.replaceAll("-", "+").replaceAll("_", "/")),
    (c) => c.charCodeAt(0),
  );
}
async function derive(password: string, salt: Uint8Array<ArrayBuffer>) {
  const base = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", iterations: 600000, salt },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
export async function seal(card: Card, password: string) {
  const data = encoder.encode(JSON.stringify(card));
  if (!password) return "v1." + encode(data);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await derive(password, salt),
    data,
  );
  return ["p1", encode(salt), encode(iv), encode(new Uint8Array(cipher))].join(
    ".",
  );
}
export async function readCard(
  fragment: string,
  password: string,
): Promise<Card> {
  if (fragment.length > 2600) throw Error();
  const [version, a, b, c, ...rest] = fragment.split(".");
  let bytes;
  if (version === "v1" && b === undefined) bytes = decode(a);
  else if (
    version === "p1" &&
    !rest.length &&
    c &&
    a.length === 22 &&
    b.length === 16
  )
    bytes = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: decode(b) },
      await derive(password, decode(a)),
      decode(c),
    );
  else throw Error();
  const card = JSON.parse(new TextDecoder().decode(bytes));
  if (![0, 1, 2, 3].includes(card.theme)) throw Error();
  for (const key of ["to", "from", "note"]) {
    const value = card[key];
    if (
      typeof value !== "string" ||
      !value.trim() ||
      value.length > (key === "note" ? 300 : 40)
    )
      throw Error();
  }
  return card;
}

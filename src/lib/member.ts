async function vaultKey(key: string) {
  const raw = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode("vault:" + key),
  );
  return crypto.subtle.importKey("raw", raw, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
}
function encode(buffer: Uint8Array) {
  return btoa(String.fromCharCode(...buffer));
}
function decode(value: string) {
  return Uint8Array.from(atob(value), (x) => x.charCodeAt(0));
}
const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (x) => x.toString(16).padStart(2, "0")).join("");
export function createKey() {
  return hex(crypto.getRandomValues(new Uint8Array(32)));
}
async function digest(s: string) {
  return hex(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
    ),
  );
}
export type Ticket = {
  id: string;
  created: number;
  question: string;
  answer: string | null;
};
export type Review = {
  id: string;
  stars: number;
  message: string;
  approved?: number;
};
export type Shelf = {
  reviews?: Review[];
  tickets: Ticket[];
  gifts: { item: string; name: string; link: string }[];
};
export const giftLink = /^\/(en|ar|bn)\/#[kg][\w-]{22}$/;
export async function member(
  key: string,
  action: string,
  item = "",
  payload = "",
): Promise<Shelf> {
  if (!/^[a-f0-9]{64}$/.test(key)) throw Error("403");
  const staff = ["inbox", "reply", "approve", "reject"].includes(action);
  const access = staff ? key : await digest("login:" + key);
  const vault = await vaultKey(key);
  if (action === "save") {
    if (!giftLink.test(item)) throw Error();
    const link = item;
    item = await digest("bookmark:" + key + link);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = new TextEncoder().encode(
      JSON.stringify([payload.trim().slice(0, 40) || "OBocas", link]),
    );
    const cipher = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: new TextEncoder().encode(item) },
      vault,
      data,
    );
    payload = encode(iv) + "." + encode(new Uint8Array(cipher));
  }
  const response = await fetch("/api/member", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Obocas": access },
    body: JSON.stringify({ action, item, payload }),
  });
  if (!response.ok) throw Error(String(response.status));
  const result = await response.json();
  const gifts: Shelf["gifts"] = [];
  for (const entry of result.gifts || []) {
    try {
      const [nonce, box] = entry.payload.split(".");
      const raw = await crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: decode(nonce),
          additionalData: new TextEncoder().encode(entry.item),
        },
        vault,
        decode(box),
      );
      const [name, link] = JSON.parse(new TextDecoder().decode(raw));
      if (
        typeof name === "string" &&
        typeof link === "string" &&
        giftLink.test(link)
      )
        gifts.push({ item: entry.item, link, name });
    } catch {}
  }
  return { gifts, tickets: result.tickets, reviews: result.reviews };
}

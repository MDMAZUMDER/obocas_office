export type Card = {
  custom?:Record<string,string>;
  language?:string;
  theme: number;
  edition?:2;
  moon?: boolean;
  party?: boolean;
  audience?:number;
  design?: { html?:string; title: string; intro: string; color: string };
  to: string;
  from: string;
  note: string;
  date?: string;
  reasons?: string[];
  photos?: string[];
  captions?: string[];
  song?: string;
  movie?: string;
  milestones?: string;
  font?: number;
};
const encoder = new TextEncoder();
function encode(bytes: Uint8Array) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 24576)
    out += btoa(String.fromCharCode(...bytes.subarray(i, i + 24576)));
  return out.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
function decode(value: string) {
  const raw = atob(value.replaceAll("-", "+").replaceAll("_", "/"));
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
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
  if (fragment.length > 12000000) throw Error();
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
  if (!Number.isInteger(card.theme) || card.theme < 0 || card.theme > (card.edition===2?20:19))
    throw Error();
  if(card.edition!==undefined&&card.edition!==2)throw Error();
  if(card.audience!==undefined&&(!Number.isSafeInteger(card.audience)||card.audience<1||card.audience>10000000000))throw Error();
  if(card.custom!==undefined && (!card.custom || typeof card.custom!=="object" || Array.isArray(card.custom) ||
    Object.keys(card.custom).length>90 || Object.entries(card.custom).some(([k,v])=>!/^[a-zA-Z][a-zA-Z0-9_]{0,35}$/.test(k)||typeof v!=="string"||v.length>1500)))throw Error();
  if (card.design !== undefined) {
    const d = card.design;
    if(d.html!==undefined && (typeof d.html!=="string"||d.html.length>350000))throw Error();
    if (
      !d ||
      typeof d.title !== "string" ||
      !d.title.trim() ||
      d.title.length > 60 ||
      typeof d.intro !== "string" ||
      d.intro.length > 90 ||
      typeof d.color !== "string" ||
      !/^#[a-f0-9]{6}$/i.test(d.color)
    )
      throw Error();
  }
  for (const field of ["photos", "captions", "reasons"]) {
    const list = card[field];
    if (
      list !== undefined &&
      (!Array.isArray(list) ||
        list.length > 6 ||
        list.some(
          (x) =>
            typeof x !== "string" ||
            (field === "photos"
              ? !/^data:image\/(jpeg|png|webp);base64,/.test(x)
              : x.length > 160),
        ))
    )
      throw Error();
  }
  for (const field of ["date", "milestones", "song", "movie"])
    if (card[field] !== undefined && typeof card[field] !== "string")
      throw Error();
  if (card.song && !/^data:audio\/(mpeg|wav|ogg|mp4);base64,/.test(card.song))
    throw Error();
  if (card.movie && !/^data:video\/(mp4|webm);base64,/.test(card.movie))
    throw Error();
  if (card.date && !Number.isFinite(Date.parse(card.date))) throw Error();
  if (card.font !== undefined && ![0, 1, 2].includes(card.font)) throw Error();
  for (const key of ["to", "from", "note"]) {
    const value = card[key];
    if (
      typeof value !== "string" ||
      !value.trim() ||
      value.length > (key === "note" ? 1500 : 40)
    )
      throw Error();
  }
  return card;
}

// Only the digest is sent to storage. The random key stays in the URL fragment.
async function endpoint(token: string) {
  const hash = await crypto.subtle.digest("SHA-256", encoder.encode(token));
  return (
    "/api/cards/" +
    Array.from(new Uint8Array(hash), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("")
  );
}
export async function saveGift(
  card: Card,
  password: string,
  limited = false,
  pin = false,
  order?: string,
) {
  return publishGift(await prepareGift(card, password, limited, pin), order);
}
export async function prepareGift(
  card: Card,
  password: string,
  limited: boolean,
  pin: boolean,
) {
  if (pin && !/^[0-9]{5}$/.test(password)) throw Error("Invalid PIN");
  const token =
    (pin ? "n" : password ? "k" : "g") +
    encode(crypto.getRandomValues(new Uint8Array(16)));
  const body = await seal(card, token + password);
  if (body.length > 12000000) throw Error();
  return { token, body, limited };
}
export function giftUrl(locale: string, token: string) {
  if (!/^(bn|en|ar)$/.test(locale) || !/^[kgn][\w-]{22}$/.test(token))
    throw Error("Invalid gift link");
  return `https://obocas.com/${locale}/#${token}`;
}

export async function publishGift(
  { token, body, limited }: Awaited<ReturnType<typeof prepareGift>>,
  order?: string,
  item?: string,
) {
  const route = await endpoint(token);
  const response = await fetch(
    limited || body.length > 2500 ? route.replace("/cards/", "/boxes/") : route,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/octet-stream",
        ...(order ? { "X-Order": order } : {}),
        ...(item ? { "X-Gift-Item": item } : {}),
        ...(limited ? { "X-Gift-Days": "90" } : {}),
      },
      body,
    },
  );
  if (response.status !== 201) throw Error();
  return token;
}
export async function loadGift(token: string, password: string) {
  if (!/^[kgn][\w-]{22}$/.test(token)) return readCard(token, password);
  const route = await endpoint(token);
  let response = await fetch(route);
  if (response.status === 404)
    response = await fetch(route.replace("/cards/", "/boxes/"));
  if (response.status === 410) throw Error("expired");
  if (!response.ok) throw Error();
  const body = await response.text();
  if (!body.startsWith("p1.")) throw Error();
  return readCard(body, token + password);
}

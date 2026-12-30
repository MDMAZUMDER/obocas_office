// Only adapt this immutable, four-slot edition. Other packages stay offline.
export const anniversaryId = "6679c87e4c2c4a36fb5c13ad90a220c4d889277734a73593fb6d95e81231fb8e";

export function musicSource(value) {
  const href = musicUrl(value);
  return href ? new URL(href).origin : "";
}

export function musicUrl(value) {
  if (typeof value !== "string" || !/^https:\/\//i.test(value.trim())) return "";
  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password &&
        /^https:\/\/[a-z0-9.-]+$/.test(url.origin)) {
      const host = url.hostname.replace(/\.+$/, "");
      if (/(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be|spotify\.com|spotify\.link|spoti\.fi|drive\.google\.com|docs\.google\.com|drive\.usercontent\.google\.com)$/.test(host)) return "";
      if (url.pathname === "/" && !url.search || /\.html?$/i.test(url.pathname)) return "";
      return url.href;
    }
  } catch {}
  return "";
}

export function adaptAlbum(html, count) {
  if (!Number.isInteger(count) || count < 1 || count > 4) return html;
  return html
    .replace("for(let i=0;i<4;i++){\n    var dot=", "for(let i=0;i<"+count+";i++){\n    var dot=")
    .replace("(photoIdx+delta+4)%4", "(photoIdx+delta+"+count+")%"+count)
    .replace('photoRevealed?"flex":"none"', 'photoRevealed&&'+count+'>1?"flex":"none"')
    .replace('.swipeHint").hidden=!photoRevealed;', '.swipeHint").hidden=!photoRevealed||'+count+'===1;')
    .replace(' : L().defCaptions[i];', ' : "";');
}

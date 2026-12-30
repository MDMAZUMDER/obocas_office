import { social } from "./social.mjs";
import {adminLogin,staffSession} from "./admin.mjs";
import { receipt, checkout, publish } from "./payments.mjs";
import { shop, manage } from "./shop.mjs";
import { googleGate } from "./google.mjs";
import { memberEndpoint } from "./members.mjs";
import {edgeLimit,limit} from "./limits.mjs";
export default {
  async fetch(request, env) {
    const limited=await edgeLimit(request,env);
    const result=limited || await handle(request,env);
    const response=new Response(result.body,result);
    const h=response.headers;
    h.set("X-Content-Type-Options","nosniff");
    if(!h.has("Referrer-Policy"))h.set("Referrer-Policy","no-referrer");
    h.set("X-Frame-Options","DENY");
    h.set("Permissions-Policy","camera=(), microphone=(), geolocation=()");
    if(!h.has("Content-Security-Policy"))h.set("Content-Security-Policy","base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'");
    if(new URL(request.url).pathname.startsWith("/api/"))h.set("Cache-Control","private, no-store");
    if(h.get("Content-Type")?.startsWith("text/html") && !h.has("Cache-Control"))
      h.set("Cache-Control","private, no-cache, must-revalidate");
    return response;
  }
};
async function handle(request,env){
    if (new URL(request.url).pathname === "/api/payments/receipt")
      return receipt(request, env.DB);
    const pathName=new URL(request.url).pathname;
    if(["/api/admin/login","/api/admin/logout"].includes(pathName))return adminLogin(request,env);
    if (request.method === "GET" || request.method === "HEAD") {
      const legacyIdeas = /^\/(?:(bn|en|ar)\/)?anniversary-gift-ideas\/?$/.exec(pathName);
      if (legacyIdeas) {
        const target = new URL(request.url);
        target.pathname = "/" + (legacyIdeas[1] || "bn") + "/ideas/";
        return Response.redirect(target, 301);
      }
      const script = pathName === "/sw.js";
      const shell = /^\/_next\/static\/shell\/([a-f0-9]{16})(\/(bn|ar|en)\/(?:templates\/|detail\/|edit\/)?)$/.exec(pathName);
      if (script || (shell && shell[1]===shellVersion)) {
        const body = script ? assets[pathName] : assets[shell[2]+"index.html"];
        return new Response(request.method==="HEAD"?null:body,{headers:{
          "Content-Type":(script?"text/javascript":"text/html")+"; charset=utf-8",
          "Cache-Control":script?"no-cache":"public, no-cache, must-revalidate",
          ...(script?{}:{"X-Obocas-Shell":shellVersion,"X-Robots-Tag":"noindex"})
        }});
      }
    }
    const staff=await staffSession(request,env,pathName);
    if(staff && staff!==true && pathName.startsWith("/api/receiver/"))return Response.json({},{status:403});
    if(pathName==="/api/receiver/ObocasSMSImport.apk" && request.method==="GET"){
      if(staff!==true)return new Response(null,{status:403});
      return new Response(Uint8Array.from(atob(assets.importer),ch=>ch.charCodeAt(0)),{headers:{
        "Content-Type":"application/vnd.android.package-archive",
        "Content-Disposition":'attachment; filename="ObocasSMSImport.apk"'
      }});
    }
    const panel=request.method==="GET" && /^\/(bn|ar|en)\/admin\/?$/.test(pathName);
    const auth = staff ? {owner:"store-admin"} : {};
    const gated = !staff && !panel && await googleGate(request, env, auth);
    if (gated) return gated;
    const { pathname: path, origin } = new URL(request.url);
    if (
      path === "/api/receiver/ObocasReceiver-test.apk" &&
      request.method === "GET"
    ) {
      if (!auth.owner) return new Response(null, { status: 401 });
      const file = Uint8Array.from(atob(assets.receiverApk), (c) =>
        c.charCodeAt(0),
      );
      return new Response(file, {
        headers: {
          "Content-Type": "application/vnd.android.package-archive",
          "Content-Disposition":
            'attachment; filename="ObocasReceiver-test.apk"',
          "Content-Length": String(file.length),
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
    if(auth.owner && request.method==="POST"){
      const scope=path==="/api/shop"?"staff":/^\/api\/(cards|boxes)\//.test(path)?"publish":null;
      if(scope){
        const blocked=await limit(env.DB,scope,"user:"+auth.owner);
        if(blocked)return blocked;
      }
    }
    if (path === "/api/shop") return manage(request, env, auth.owner,staff);
    if (path === "/api/profile") return Response.json({}, { status: 401 });
    if (path === "/api/payments")
      return checkout(request, env.DB, auth.owner, await shop(env.DB));
    if (
      request.method === "POST" &&
      /^\/api\/(cards|boxes)\//.test(path) &&
      (await shop(env.DB)).paused
    )
      return Response.json({}, { status: 503 });
    async function store(write) {
      const release = await publish(request, env, auth.owner, shop);
      if (release instanceof Response) return release;
      try {
        const result = await write();
        if (!result && release) await release();
        return new Response("", { status: result ? 201 : 409 });
      } catch (error) {
        if (release) await release();
        throw error;
      }
    }
    if (path === "/api/member") return memberEndpoint(request, env, auth.owner,staff);
    const respond = (body, status = 200, type = "text/plain") =>
      new Response(request.method === "HEAD" ? null : body, {
        status,
        headers: {
          "Content-Type": type + "; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
          "Referrer-Policy": "no-referrer",
          "X-Frame-Options": "DENY",
        },
      });
    if(path==="/sitemap.xml"){
      const pages=["","templates/","ideas/","about/","terms/","privacy/","shipping/","refund/","support/"];
      if(env.DB){
        const store=await shop(env.DB);
        for(const t of store.templates??[]){
          if(t.live && store.payment?.prices?.[t.id]>0 && /^[a-z0-9][a-z0-9-]*$/.test(t.slug))
            pages.push("templates/"+t.slug+"/");
        }
      }
      const urls=["bn","en","ar"].flatMap(l=>pages.map(page=>`<url><loc>https://obocas.com/${l}/${page}</loc></url>`));
      return respond(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`,200,"application/xml");
    }
    if (/^\/api\/boxes\/[a-f0-9]{64}$/.test(path)) {
      const id = path.slice(11);
      if (request.method === "GET") {
        const box = await env.BUCKET.get(id);
        if (
          box?.customMetadata?.until &&
          Number(box.customMetadata.until) <= Date.now()
        )
          return respond("", 410);
        return box ? respond(box.body) : respond("", 404);
      }
      if (
        request.method !== "POST" ||
        request.headers.get("Origin") !== origin ||
        request.headers.get("Content-Type") !== "application/octet-stream"
      )
        return respond("", 403);
      const size = Number(request.headers.get("Content-Length"));
      if (size < 100 || size > 12000000) return respond("", 413);
      const body = await request.text();
      if (
        body.length !== size ||
        !/^p1\.[\w-]{22}\.[\w-]{16}\.[\w-]+$/.test(body)
      )
        return respond("", 400);
      return store(() =>
        env.BUCKET.put(id, body, {
          onlyIf: { etagDoesNotMatch: "*" },
          customMetadata:
            request.headers.get("X-Gift-Days") === "90"
              ? { until: String(Date.now() + 90 * 86400000) }
              : {},
        }),
      );
    }
    if (/^\/api\/cards\/[a-f0-9]{64}$/.test(path)) {
      const id = path.slice(11);
      if (request.method === "POST") {
        if (
          request.headers.get("Origin") !== origin ||
          request.headers.get("Content-Type") !== "application/octet-stream"
        )
          return respond("", 403);
        if (Number(request.headers.get("Content-Length") ?? Infinity) > 2600)
          return respond("", 413);
        const body = await request.text();
        if (!/^p1\.[\w-]{22}\.[\w-]{16}\.[\w-]{40,2500}$/.test(body))
          return respond("", 400);
        return store(
          async () =>
            (
              await env.DB.prepare(
                "INSERT OR IGNORE INTO cards(id,body) VALUES (?,?)",
              )
                .bind(id, body)
                .run()
            ).meta.changes,
        );
      }
      if (request.method === "GET") {
        const row = await env.DB.prepare("SELECT body FROM cards WHERE id=?")
          .bind(id)
          .first();
        return row ? respond(row.body) : respond("", 404);
      }
      return respond("", 405);
    }
    const tplRoute=/^\/(ar|bn|en)\/(edit|templates)\/[a-z0-9][a-z0-9-]*\/?$/.exec(path);
    const file =
      path === "/"
        ? "/index.html"
        : tplRoute
          ? "/"+tplRoute[1]+"/"+(tplRoute[2]==="edit"?"edit":"detail")+"/index.html"
        : /^\/(ar|bn|en)(?:\/(?:templates|ideas|about|privacy|terms|shipping|refund|complaints|pink|anniversary|support|gifts|open|profile|admin|edit|detail))?\/?$/.test(
              path,
            )
          ? path.replace(/\/$/, "") + "/index.html"
          : path.startsWith("/_next/static/") ? path.replaceAll("%5B","[").replaceAll("%5D","]") : path;
    if (!Object.hasOwn(assets, file)) return respond("Not found", 404);
    if(file==="/obocas-gift-v1.jpg")return new Response(request.method==="HEAD"?null:Uint8Array.from(atob(assets[file]),c=>c.charCodeAt(0)),{
      headers:{"Content-Type":"image/jpeg","Cache-Control":"public,max-age=31536000,immutable"}
    });
    if (/\.woff2?$/.test(file))
      return new Response(
        request.method === "HEAD"
          ? null
          : Uint8Array.from(atob(assets[file]), (ch) => ch.charCodeAt(0)),
        {
          headers: {
            "Content-Type": file.endsWith("2") ? "font/woff2" : "font/woff",
            "Cache-Control": "public,max-age=31536000,immutable",
          },
        },
      );
    const type = file.endsWith(".html")
      ? "text/html"
      : file.endsWith(".css")
        ? "text/css"
        : file.endsWith(".js")
          ? "text/javascript"
          : "text/plain";
    if(tplRoute && env.DB){
      const [,lang,section]=tplRoute;
      const slug=path.split("/")[3];
      const store=await shop(env.DB);
      const item=store.templates?.find(t=>t.live && t.slug===slug && store.payment?.prices?.[t.id]>0);
      if(!item)return respond(assets[file],404,type);
      const label=section==="edit"?{en:"Personalize",bn:"সাজান",ar:"تخصيص"}:{en:"Preview",bn:"প্রিভিউ",ar:"معاينة"};
      const title=(item.names?.[lang]||item.title).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
      const url=l=>`https://obocas.com/${l}/${section}/${slug}/`;
      const links=["bn","en","ar"].map(l=>`<link rel="alternate" hreflang="${l}" href="${url(l)}">`).join("");
      return respond(social(assets[file],new URL(url(lang)).pathname,item).replace(/<title>[^<]*<\/title>/,()=>
        `<title>${label[lang]} · ${title} · OBocas</title><link rel="canonical" href="${url(lang)}">${links}`),200,type);
    }
    const home=/^\/(bn|ar|en)\/index\.html$/.exec(file);
    if(home && env.DB){
      const description=(await shop(env.DB)).copy?.[home[1]+"-seo"];
      if(description){
        const safe=description.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
        return respond(social(assets[file],path,null,description).replace(/<meta name="description" content="[^"]*"/,()=>'<meta name="description" content="'+safe+'"'),200,type);
      }
    }
    const response = respond(type==="text/html"?social(assets[file],file.replace(/index\.html$/,"")):assets[file], 200, type);
    if (request.method === "GET" || request.method === "HEAD") {
      if (/^\/_next\/static\/(chunks|css)\//.test(file) && /\.(js|css)$/.test(file))
        response.headers.set(
          "Cache-Control",
          "public, max-age=31536000, immutable",
        );
      else if (
        /^\/(bn|ar|en)\/(pink\/|support\/|templates\/|edit\/|detail\/)?index\.html$/.test(file) &&
        !new URL(request.url).search
      ) {
        response.headers.set(
          "Cache-Control",
          "private, no-cache, must-revalidate",
        );
        response.headers.set("ETag", tags[file]);
        if (request.headers.get("If-None-Match") === tags[file])
          return new Response(null, { status: 304, headers: response.headers });
      }
    }
    return response;
}

import { Store } from "./shop";
import "../shop.css";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale, getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import "../globals.css";
import "../collection.css";
import "../blue.css";
import "../cinema.css";
import "../moon.css";
import "../party.css";
import "../hero.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const metadata = {
  title: "obocas.com — Digital Gift Store",
  description:
    "Send personalized digital gifts to Saudi Arabia and Bangladesh.",
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Providing all messages to the client
  // side is the easiest way to get started
  setRequestLocale(locale);
  const messages = await getMessages();

  // Determine direction
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `if(/^#(?:[kgn][a-zA-Z0-9_-]{22}$|[vp]1[.])/.test(location.hash))document.documentElement.setAttribute("data-gift-link","")
if(/^\\/(bn|en|ar)(\\/(templates|edit|detail)(\\/[a-z0-9-]+)?)?\\/?$/.test(location.pathname)&&!location.search){
 window.shopRequest=fetch("/api/shop",{cache:"no-store"}).catch(()=>null);
}
if("serviceWorker" in navigator){
 const sw=navigator.serviceWorker;
 let controlled=!!sw.controller,reloading=false;
 sw.addEventListener("controllerchange",()=>{
   if(!sw.controller||reloading)return;
   if(!controlled){controlled=true;return}
   reloading=true;
   location.reload()
 });
 window.addEventListener("load",()=>sw.register("/sw.js",{updateViaCache:"none"}).then(reg=>{
 reg.update().catch(()=>{});
 return sw.ready
 }).then(r=>{
 if(!window.shopRequest)return;
 const c=navigator.connection;
 if(!c?.saveData&&!/2g/.test(c?.effectiveType))r.active?.postMessage(location.pathname.split("/")[1])
 }).catch(()=>{}),{once:true})
}`,
          }}
        />
      </head>
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        <NextIntlClientProvider messages={messages}>
          <Store>
            <main>{children}</main>
          </Store>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

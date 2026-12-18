import type { Metadata } from "next";
import Script from "next/script";
import { SITE, RESTAURANT_JSON_LD } from "@/data/site";
import { getGlobalScripts } from "@/lib/adminStore";
import { getBusinessSettings } from "@/lib/adminDynamicStore";
import { ToastProvider } from "@/components/ToastProvider";
import { EffectsController } from "@/components/EffectsController";
import { SiteChrome } from "@/components/SiteChrome";
import { GlobalHeadTags } from "@/components/GlobalHeadTags";
import { GlobalFooterScripts } from "@/components/GlobalFooterScripts";
import { HeadSchemas } from "@/components/HeadSchemas";
import { JsonLd } from "@/components/JsonLd";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Best Indian Restaurant Riverstone, Sydney | Grand Feasts",
    template: "%s",
  },
  description:
    "Enjoy regional Indian flavours at Antera Riverstone, including signature curries, biryanis, flame grills, grand feasts and warm family dining.",
  icons: {
    icon: [{ url: "/assets/images/logo.png", type: "image/png" }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [scripts, settings] = await Promise.all([getGlobalScripts(), getBusinessSettings()]);
  const gaId = settings.gaId || SITE.gaId;

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="/assets/css/style.css" />
        <link rel="stylesheet" href="/assets/css/animations.css" />
        <link rel="stylesheet" href="/assets/css/banner.css" />
        <link rel="stylesheet" href="/assets/css/blog.css" />
        <JsonLd data={RESTAURANT_JSON_LD} />
        <HeadSchemas />
        <GlobalHeadTags html={scripts.global_header_scripts} />
      </head>
      <body>
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gaId}');
          `}
        </Script>

        <ToastProvider>
          <EffectsController />
          <SiteChrome settings={settings}>{children}</SiteChrome>
        </ToastProvider>
        <GlobalFooterScripts html={scripts.global_footer_scripts} />
      </body>
    </html>
  );
}

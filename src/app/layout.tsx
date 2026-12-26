import type { Metadata } from "next";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { SITE_URL, DEFAULT_OG } from "@/lib/site";
import { socialImages } from "@/lib/og";

const defaultSocial = socialImages(DEFAULT_OG);

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "zk0 - Decentralized Robotics AI",
    template: "%s",
  },
  description:
    "Open-source federated learning for SmolVLA on SO-101 arms — pooling compute, not data, into one shared model.",
  openGraph: {
    siteName: "zk0",
    locale: "en_US",
    type: "website",
    images: defaultSocial.openGraph.images,
  },
  twitter: defaultSocial.twitter,
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/assets/images/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('zk0-theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <GoogleAnalytics />
        {children}
      </body>
    </html>
  );
}

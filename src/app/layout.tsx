import type { Metadata } from "next";
import { SITE_URL, DEFAULT_OG, absoluteUrl } from "@/lib/site";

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
    images: [{ url: absoluteUrl(DEFAULT_OG), width: 1344, height: 756 }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@ivelini",
    images: [absoluteUrl(DEFAULT_OG)],
  },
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
      <body>{children}</body>
    </html>
  );
}

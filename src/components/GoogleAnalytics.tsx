import Script from "next/script";
import { shouldLoadGa, gaMeasurementId } from "@/lib/analytics";

export function GoogleAnalytics() {
  if (!shouldLoadGa()) return null;
  const id = gaMeasurementId();
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${id}', { anonymize_ip: true });`}
      </Script>
    </>
  );
}

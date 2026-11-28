import Script from "next/script"

const GA_ID = "G-43M19ZHY3K"
const GTM_ID = "GTM-53N39H5W"

/**
 * The Google tag of the Tag Manager container. Google Search Console reads it
 * to verify the site, so it must be in <head> of the HTML that the server
 * sends. Render it inside <head> in each root layout.
 */
export function GoogleTagHead() {
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
      <script
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
        }}
      />
    </>
  )
}

/** Google Analytics 4. It loads after the page is interactive, so it never competes with the first paint. */
export function Analytics() {
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
      </Script>
    </>
  )
}

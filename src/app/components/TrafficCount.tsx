import Script from 'next/script';

/** Vercel Web Analytics: page counts with no cookies and no personal profile. Counts nothing until it is switched on in the Vercel project. */
export default function TrafficCount() {
  if (process.env.VERCEL_ENV !== 'production') return null;
  return <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />;
}

import Script from "next/script";

export default function GoogleNewsSwgScript() {
  return (
    <>
      <Script
        src="https://news.google.com/swg/js/v1/swg-basic.js"
        strategy="afterInteractive"
      />
      <Script id="google-news-swg-basic" strategy="afterInteractive">
        {`
          (self.SWG_BASIC = self.SWG_BASIC || []).push((basicSubscriptions) => {
            basicSubscriptions.init({
              type: "NewsArticle",
              isPartOfType: ["Product"],
              isPartOfProductId: "CAownYXGDA:openaccess",
              clientOptions: { theme: "light", lang: "hi" },
            });
          });
        `}
      </Script>
    </>
  );
}

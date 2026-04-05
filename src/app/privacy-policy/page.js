import Link from "next/link";
import "./privacy-policy.css";

export const metadata = {
  title: "Privacy Policy - Ezy Finance",
  description: "Read our privacy policy to understand how Ezy Finance collects, uses, and protects your personal information. We are committed to safeguarding your privacy.",
  keywords: "privacy policy, data protection, personal information, GDPR compliance, privacy practices",
  openGraph: {
    title: "Privacy Policy - Ezy Finance",
    description: "Learn how Ezy Finance protects your personal information and respects your privacy.",
    url: "https://ezyfinance.info/privacy-policy",
    siteName: "Ezy Finance",
    images: [
      {
        url: "/thumbnail/template.png",
        width: 1200,
        height: 630,
        alt: "Privacy Policy - Ezy Finance"
      }
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy - Ezy Finance",
    description: "Learn how Ezy Finance protects your personal information and respects your privacy.",
    images: ["/thumbnail/template.png"],
    creator: "@ezyfinance",
  },
  alternates: {
    canonical: "https://ezyfinance.info/privacy-policy",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyPolicyPage() {
  const lastUpdated = "March 27, 2026";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Privacy Policy - Ezy Finance",
    "description": "Privacy policy for Ezy Finance explaining how we collect, use, and protect your personal information.",
    "url": "https://ezyfinance.info/privacy-policy",
    "mainEntity": {
      "@type": "PrivacyPolicy",
      "name": "Ezy Finance Privacy Policy",
      "datePublished": "2026-03-27",
      "dateModified": "2026-03-27"
    }
  };

  return (
    <>
      {/* JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <div className="privacy-page">
        {/* Hero Section */}
        <section className="privacy-hero">
          <div className="container">
            <div className="privacy-hero-content">
              <h1 className="privacy-hero-title">Privacy <span className="highlight">Policy</span></h1>
              <p className="privacy-hero-description">
                Your privacy matters to us. Learn how we collect, use, and protect your information.
              </p>
              <div className="last-updated">
                Last Updated: {lastUpdated}
              </div>
            </div>
          </div>
        </section>

        {/* Content Section */}
        <section className="privacy-content-section">
          <div className="container">
            <div className="privacy-content">
              
              {/* Introduction */}
              <div className="policy-section">
                <h2 className="section-title">Introduction</h2>
                <p>
                  Welcome to Ezy Finance ("we," "our," or "us"). As a modern finance news and media platform, we are committed to protecting your privacy and being transparent about how we collect, use, and safeguard your information. This Privacy Policy explains our practices regarding data collection, analytics, cookies, third-party tools, and the use of AI-generated content.
                </p>
                <p>
                  By using Ezy Finance, you agree to the terms described in this policy. If you do not agree, please do not use our website.
                </p>
              </div>

              {/* Information We Collect */}
              <div className="policy-section">
                <h2 className="section-title">Information We Collect</h2>
                <p>We collect information to provide and improve our news services. This includes:</p>
                <ul>
                  <li>Information you provide (such as name, email) when subscribing, contacting us, or participating in surveys</li>
                  <li>Technical data (such as IP address, browser type, device information) collected automatically</li>
                  <li>Usage data (such as pages visited, time spent, and interactions) collected via analytics tools and cookies</li>
                </ul>
              </div>

              {/* How We Use Your Information */}
              <div className="policy-section">
                <h2 className="section-title">How We Use Your Information</h2>
                <p>We use your information to:</p>
                <ul>
                  <li>Deliver news content and updates</li>
                  <li>Respond to your inquiries and requests</li>
                  <li>Analyze website usage and improve our platform</li>
                  <li>Display relevant ads and measure their effectiveness</li>
                  <li>Maintain website security and prevent misuse</li>
                  <li>Comply with legal obligations</li>
                </ul>
              </div>

              {/* Cookies and Analytics */}
              <div className="policy-section">
                <h2 className="section-title">Cookies and Analytics</h2>
                <p>
                  Ezy Finance uses cookies and similar technologies to enhance your experience, analyze site usage, and deliver relevant content. Cookies help us remember your preferences and understand how visitors use our site.
                </p>
                <p>
                  We use analytics tools (such as Google Analytics) to collect information about website traffic, user behavior, and performance. This data is used in aggregate to improve our services and does not personally identify you.
                </p>
                <p>
                  You can control cookies through your browser settings. Disabling cookies may affect your experience on our website.
                </p>
              </div>

              {/* Third-Party Tools and Services */}
              <div className="policy-section">
                <h2 className="section-title">Third-Party Tools and Services</h2>
                <p>
                  We may use third-party tools and services, including analytics providers and advertising networks, to help us operate Ezy Finance. These third parties may collect information about your use of our website through cookies, pixels, or similar technologies.
                </p>
                <p>
                  We do not control these third parties and are not responsible for their privacy practices. Please review their privacy policies for more information.
                </p>
              </div>
              {/* AI-Generated Content */}
              <div className="policy-section">
                <h2 className="section-title">AI-Generated Content</h2>
                <p>
                  Some articles and news stories on Ezy Finance are generated or assisted by artificial intelligence (AI) systems. All AI-generated content is reviewed for accuracy and readability, but may not always reflect the views of Ezy Finance or its editors. We strive to ensure that all published content is accurate, timely, and trustworthy.
                </p>
              </div>

              {/* Data Security */}
              <div className="policy-section">
                <h2 className="section-title">Data Security</h2>
                <p>
                  We implement appropriate technical and organizational security measures to protect the security 
                  of your personal information. However, please remember that no method of transmission over the 
                  internet or method of electronic storage is 100% secure. While we strive to use commercially 
                  acceptable means to protect your personal information, we cannot guarantee its absolute security.
                </p>
              </div>

              {/* Data Retention */}
              <div className="policy-section">
                <h2 className="section-title">Data Retention</h2>
                <p>
                  We will retain your personal information only for as long as necessary for the purposes set out 
                  in this Privacy Policy. We will retain and use your information to the extent necessary to 
                  comply with our legal obligations, resolve disputes, and enforce our policies.
                </p>
              </div>

              {/* Your Rights */}
              <div className="policy-section">
                <h2 className="section-title">Your Privacy Rights</h2>
                <p>Depending on your location, you may have the following rights regarding your personal information:</p>
                <ul>
                  <li><strong>Right to Access</strong> - You can request a copy of the personal information we hold about you</li>
                  <li><strong>Right to Rectification</strong> - You can request that we correct any inaccurate information</li>
                  <li><strong>Right to Erasure</strong> - You can request that we delete your personal information</li>
                  <li><strong>Right to Restrict Processing</strong> - You can request that we limit how we use your data</li>
                  <li><strong>Right to Data Portability</strong> - You can request to receive your data in a structured format</li>
                  <li><strong>Right to Object</strong> - You can object to certain types of data processing</li>
                </ul>
                <p>
                  To exercise these rights, please contact us at <a href="mailto:kansaramilan1710@gmail.com">kansaramilan1710@gmail.com</a>.
                </p>
              </div>

              {/* Children's Privacy */}
              <div className="policy-section">
                <h2 className="section-title">Children's Privacy</h2>
                <p>
                  Our website is not intended for children under 13 years of age. We do not knowingly collect 
                  personal information from children under 13. If you are a parent or guardian and you are aware 
                  that your child has provided us with personal information, please contact us. If we become 
                  aware that we have collected personal information from children under 13 without verification 
                  of parental consent, we will take steps to remove that information from our servers.
                </p>
              </div>

              {/* Updates to This Policy */}
              <div className="policy-section">
                <h2 className="section-title">Updates to This Policy</h2>
                <p>
                  We may update this Privacy Policy from time to time. We will notify you of any changes by 
                  posting the new Privacy Policy on this page and updating the "Last Updated" date at the top. 
                  You are advised to review this Privacy Policy periodically for any changes.
                </p>
              </div>

              {/* Contact Us */}
              <div className="policy-section contact-section">
                <h2 className="section-title">Contact Us</h2>
                <p>If you have any questions about this Privacy Policy, please contact us:</p>
                <div className="contact-details">
                  <p><strong>Ezy Finance</strong></p>
                  <p>📍 Address: 212, 3rd Floor, Nilkamal Complex, Adarsh Street, Upleta - 360490</p>
                  <p>📞 Phone: <a href="tel:+919512648085">+91 9512648085</a></p>
                  <p>📧 Email: <a href="mailto:kansaramilan1710@gmail.com">kansaramilan1710@gmail.com</a></p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

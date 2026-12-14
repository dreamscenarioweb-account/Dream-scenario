import Layout from "@/components/Layout";
import { useSiteSettings } from "@/contexts/SiteSettingsContext";

const LAST_UPDATED = "December 2026";

const Privacy = () => {
  const { getSetting } = useSiteSettings();
  const siteName = getSetting("site_name") || "Dream Scenario";
  const email = getSetting("contact_email");
  const phone = getSetting("contact_phone");
  const address = getSetting("address");

  const sections: { heading: string; body: string[] }[] = [
    {
      heading: "Who we are",
      body: [
        `${siteName} is a wedding photography studio based in ${address || "Sri Lanka"}. This policy explains what personal information we collect through this website, why we collect it and how we look after it, in line with Sri Lanka's Personal Data Protection Act, No. 9 of 2022.`,
      ],
    },
    {
      heading: "What we collect",
      body: [
        "When you send us an enquiry through the contact form, we collect the details you choose to give us: your name, email address, phone number, wedding date, venue, the service you are interested in and your message.",
        "Like most websites, our hosting providers may also record basic technical information such as your browser type and the pages you visit, to keep the site secure and working well. The site uses Google Fonts, which receives your IP address to deliver the fonts, and Vercel Speed Insights, which collects anonymous page-speed data without cookies. We do not use advertising trackers.",
      ],
    },
    {
      heading: "How we use it",
      body: [
        "We use your enquiry details only to reply to you, prepare a quote and, if you book with us, to plan and deliver your photography. We never sell or rent your information, and we do not send marketing messages unless you ask us to.",
      ],
    },
    {
      heading: "Your photographs",
      body: [
        "Photographs shown in our portfolio are published with the couple's permission. If you appear in a photograph on this website and would like it removed, contact us and we will take it down.",
      ],
    },
    {
      heading: "Where your information is kept",
      body: [
        "Enquiries and website content are stored securely with trusted service providers (Google Firebase and our website hosting providers), which may keep data on servers outside Sri Lanka. We keep enquiry details only for as long as we need them to answer you and provide our services, or as required by law.",
      ],
    },
    {
      heading: "Your rights",
      body: [
        "You can ask us at any time to see the personal information we hold about you, to correct it, or to delete it. You can also withdraw your consent to us using it. Just contact us using the details below and we will respond as soon as possible.",
      ],
    },
    {
      heading: "Changes to this policy",
      body: [
        "We may update this policy from time to time. The latest version will always be on this page.",
      ],
    },
  ];

  return (
    <Layout>
      <section className="pt-32 md:pt-40 pb-20 px-4 bg-background">
        <div className="container mx-auto max-w-3xl">
          <h1 className="font-display text-4xl md:text-5xl mb-4 text-center">Privacy Policy</h1>
          <p className="font-body text-xs tracking-[0.1em] uppercase text-muted-foreground text-center mb-14">
            Last updated: {LAST_UPDATED}
          </p>

          <div className="space-y-10">
            {sections.map((section) => (
              <div key={section.heading}>
                <h2 className="font-display text-2xl mb-3">{section.heading}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="font-body text-sm md:text-base text-muted-foreground leading-relaxed mb-3">
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}

            <div>
              <h2 className="font-display text-2xl mb-3">Contact us</h2>
              <p className="font-body text-sm md:text-base text-muted-foreground leading-relaxed">
                For any privacy question or request, contact {siteName}
                {email && (
                  <>
                    {" "}at{" "}
                    <a href={`mailto:${email}`} className="text-foreground underline underline-offset-4 hover:text-accent">
                      {email}
                    </a>
                  </>
                )}
                {phone && <> or call {phone}</>}.
              </p>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Privacy;

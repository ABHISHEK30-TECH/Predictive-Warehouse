import { getSite } from "../../../lib/public";
import { HeroBar } from "../../../components/public/ItemSections";
import { ContactForm } from "../../../components/public/ContactForm";

export default async function ContactPage() {
  const site = await getSite();
  return (
    <>
      <HeroBar
        title="Contact us"
        subtitle="Questions about the platform? Send us a message and we will get back to you."
      />
      <section className="mx-auto grid max-w-6xl gap-10 px-5 py-12 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-2">
          <h2 className="text-2xl font-bold">Get in touch</h2>
          {site.contactEmail && (
            <p>
              <span className="block text-xs font-semibold uppercase text-slate-500">
                Email
              </span>
              <a
                className="text-brand-600 underline"
                href={`mailto:${site.contactEmail}`}
              >
                {site.contactEmail}
              </a>
            </p>
          )}
          {site.contactPhone && (
            <p>
              <span className="block text-xs font-semibold uppercase text-slate-500">
                Phone
              </span>
              <a href={`tel:${site.contactPhone.replace(/[^\d+]/g, "")}`}>
                {site.contactPhone}
              </a>
            </p>
          )}
          {site.address && (
            <p>
              <span className="block text-xs font-semibold uppercase text-slate-500">
                Address
              </span>
              <span className="whitespace-pre-line">{site.address}</span>
            </p>
          )}
          {site.supportHours && (
            <p>
              <span className="block text-xs font-semibold uppercase text-slate-500">
                Support hours
              </span>
              {site.supportHours}
            </p>
          )}
        </div>
        <div className="lg:col-span-3">
          <ContactForm />
        </div>
      </section>
    </>
  );
}

import { pageMeta } from "../../../lib/seo";
export const generateMetadata = () => pageMeta("Contact us", "/contact");
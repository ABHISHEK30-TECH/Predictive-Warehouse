import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getSite } from "../../../lib/public";
import { ContactForm } from "../../../components/public/ContactForm";
import { pageMeta } from "../../../lib/seo";

const PHOTO = "/images/hero-contact.jpg";

export default async function ContactPage() {
  const site = await getSite();

  // Only filled-in details are shown
  const details = [
    {
      icon: Mail,
      label: "Email",
      value: site.contactEmail,
      href: `mailto:${site.contactEmail}`,
    },
    {
      icon: Phone,
      label: "Phone",
      value: site.contactPhone,
      href: `tel:${site.contactPhone.replace(/[^\d+]/g, "")}`,
    },
    { icon: MapPin, label: "Address", value: site.address, href: "" },
    { icon: Clock, label: "Support hours", value: site.supportHours, href: "" },
  ].filter((d) => d.value);

  return (
    <>
      <section
        className="bg-forest bg-cover bg-[center_30%] text-white" // CHANGED
        style={{
          backgroundImage: `linear-gradient(to right, rgba(27,52,36,0.9), rgba(27,52,36,0.35)), url('${PHOTO}')`, // CHANGED
        }}
      >
        <div className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <h1 className="text-4xl font-extrabold sm:text-5xl">Contact us</h1>
          <p className="mt-4 max-w-prose text-lg text-slate-100">
            Questions about the platform? Send us a message and we will get back
            to you.
          </p>
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <h2 className="text-3xl font-bold text-ocean-900">Get in touch</h2>
            {details.map(({ icon: Icon, label, value, href }) => (
              <div
                key={label}
                className="flex gap-4 rounded-xl bg-white p-5 shadow-sm"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ocean-50 text-ocean-700">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 break-words">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {label}
                  </p>
                  {href ? (
                    <a
                      href={href}
                      className="font-medium text-ocean-900 hover:text-ocean-600 hover:underline"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="whitespace-pre-line font-medium text-ocean-900">
                      {value}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* The classes here turn the form's button teal */}
          <div className="h-fit rounded-xl bg-white shadow-lg lg:col-span-3 [&_button]:!bg-ocean-600 [&_button]:!text-white hover:[&_button]:!bg-ocean-700">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}

export const generateMetadata = () => pageMeta("Contact us", "/contact");

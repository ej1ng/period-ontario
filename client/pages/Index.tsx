import { FormEvent, useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  HandCoins,
  Handshake,
  Instagram,
  Megaphone,
  Package,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  ContactRequest,
  ContactResponse,
  NewsletterRequest,
  NewsletterResponse,
} from "@shared/api";
import TeamCarousel from "../components/TeamCarousel";
import TeamMemberCard from "../components/TeamMemberCard";
import {
  boardOfDirectors,
  departmentHeads,
  leadership,
  officers,
} from "../data/team";

type EventItem = {
  title: string;
  date: string;
  // Path to a photo in /public. Leave out to show a "photo coming soon" placeholder.
  image?: string;
  alt?: string;
  description: string;
};

// Newest first. The first RECENT_EVENT_COUNT show as "Recent Events"; the rest go to the archive.
const RECENT_EVENT_COUNT = 3;

const events: EventItem[] = [
  {
    title: "Period Action Day 2026",
    date: "October 10, 2026",
    image: "/PeriodActionDay2026.jpg",
    alt: "Volunteers packing period packs at the PERIOD. Ontario booth in a park for Period Action Day 2026",
    description:
      "For PAD 2026, Our team set up a booth in the park to assemble period packs and talk with community members about menstrual equity.",
  },
  {
    title: "Brawl Stars Tournament",
    date: "September 13, 2026",
    image: "/BrawlStars9.13.jpg",
    alt: "Victory screens from two matches in the PERIOD. Ontario Brawl Stars tournament",
    description:
      "Teams went head-to-head in our Brawl Stars fundraiser tournament. Players paid $5 to enter, and the money raised went toward buying period products for people in need.",
  },
  {
    title: "Angus Glen Packing Party",
    date: "November 29, 2025",
    image: "/PackingParty11.29.jpg",
    alt: "Volunteers at the Angus Glen packing party in November 2025",
    description:
      "Volunteers and the PERIOD. Ontario team came together to prepare period packs that were donated to local organizations, raising awareness of period poverty along the way.",
  },
  {
    title: "Period Action Day 2025",
    date: "October 10, 2025",
    image: "/PackingParty10.10.jpg",
    alt: "Volunteers at the packing party in October 2025",
    description:
      "Our fall packing party brought community members together to assemble period packs for people in need and learn about menstrual equity.",
  },
  {
    title: "Packing Party",
    date: "June 21, 2025",
    image: "/PackingParty6.21.jpg",
    alt: "Volunteers at the packing party in June 2025",
    description:
      "Volunteers of all ages joined us to pack essential menstrual products and start conversations about period poverty and access.",
  },
];

const recentEvents = events.slice(0, RECENT_EVENT_COUNT);
const archivedEvents = events.slice(RECENT_EVENT_COUNT);

function EventPhoto({
  event,
  className,
}: {
  event: EventItem;
  className: string;
}) {
  if (!event.image) {
    return (
      <div
        className={`${className} flex items-center justify-center border-2 border-dashed border-black/20 bg-[#F5F5F5] font-inter text-sm text-black/50`}
      >
        Photo coming soon
      </div>
    );
  }

  return (
    <img
      src={event.image}
      alt={event.alt ?? event.title}
      loading="lazy"
      className={`${className} object-cover`}
    />
  );
}

const googleCalendarEmbedUrl =
  "https://calendar.google.com/calendar/embed?src=f0366f7864ecec16fbc0cd1c41df7d82320675416c8627ea75991501db424af9%40group.calendar.google.com&ctz=America%2FToronto";

const pillars = [
  {
    name: "Service",
    icon: Package,
    description:
      "We host packing parties that bring volunteers of all ages together to assemble period packs, which we donate to local organizations supporting people who can't reliably access menstrual products.",
  },
  {
    name: "Education",
    icon: BookOpen,
    description:
      "We create workshops, presentations, and our PERIOD. talk modules to make menstrual health knowledge accurate, inclusive, and accessible, starting as early as elementary school.",
  },
  {
    name: "Advocacy",
    icon: Megaphone,
    description:
      "We push for systemic change in law and policy so that period products are affordable, tax-free, and freely available in every public space across Ontario.",
  },
];

const values = [
  {
    name: "Equity",
    description:
      "Menstrual products are a necessity, not a luxury. Everyone deserves access, regardless of income.",
  },
  {
    name: "Inclusivity",
    description:
      "Periods don't only affect women. Our work includes every person who menstruates.",
  },
  {
    name: "Openness",
    description:
      "Stigma thrives in silence. We talk about periods openly, honestly, and without shame.",
  },
  {
    name: "Community",
    description:
      "Change happens together. We build partnerships with volunteers, schools, and local organizations.",
  },
];

const donationWays = [
  {
    title: "Donate products",
    icon: Package,
    description:
      "Unopened pads, tampons, liners, and menstrual cups go straight into the period packs we assemble at our packing parties.",
  },
  {
    title: "Give funds",
    icon: HandCoins,
    description:
      "Monetary donations let us buy products in bulk, run our events, and create educational resources for schools.",
  },
  {
    title: "Sponsor or partner",
    icon: Handshake,
    description:
      "Businesses, schools, and community groups can sponsor a packing party or host a product drive with us.",
  },
];

type Status = {
  type: "idle" | "sending" | "success" | "error";
  message?: string;
};

const contactInputClass =
  "w-full rounded-lg border border-black/20 bg-white px-4 py-3 font-inter text-base focus:outline-none focus:ring-2 focus:ring-[#EF4036] focus:border-transparent";

// A word with a dark offset outline layered on top, sized by the same class so they always line up
function OutlinedWord({
  text,
  className,
  stroke,
  offset,
}: {
  text: string;
  className: string;
  stroke: number;
  offset: number;
}) {
  return (
    <span className={`relative block w-fit leading-none ${className}`}>
      {text}
      <span
        aria-hidden="true"
        className="absolute pointer-events-none"
        style={{
          top: -offset,
          left: -offset,
          color: "transparent",
          WebkitTextStroke: `${stroke}px #7A0F0F`,
          textShadow: "none",
        }}
      >
        {text}
      </span>
    </span>
  );
}

const contactReasons = [
  "Volunteer at a packing party",
  "Book a PERIOD. talk for your school or group",
  "Partner with us or sponsor an event",
  "Donate period products",
];

// Small red label that sits above each section heading
function Eyebrow({
  children,
  className = "text-[#EF4036]",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`font-inter text-xs md:text-sm font-semibold uppercase tracking-[0.25em] mb-3 ${className}`}
    >
      {children}
    </p>
  );
}

const sectionHeadingClass =
  "text-3xl md:text-5xl font-bold uppercase leading-[1.05]";

export default function Index() {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<
    | "idle"
    | "sending"
    | "success"
    | "already"
    | "error"
    | "confirmed"
    | "expired"
  >("idle");

  // Coming back from the link in the confirmation email: show how it went, then tidy the address bar.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const outcome = params.get("newsletter");
    if (!outcome) return;
    setNewsletterStatus(
      outcome === "confirmed" ? "confirmed" : outcome === "expired" ? "expired" : "error",
    );
    params.delete("newsletter");
    const query = params.toString();
    window.history.replaceState(
      window.history.state,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
    );
  }, []);
  const [contactForm, setContactForm] = useState<ContactRequest>({
    name: "",
    email: "",
    message: "",
  });
  const [contactStatus, setContactStatus] = useState<Status>({ type: "idle" });
  const [archiveOpen, setArchiveOpen] = useState(false);

  const updateContact =
    (field: keyof ContactRequest) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setContactForm((form) => ({ ...form, [field]: e.target.value }));

  async function handleNewsletterSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNewsletterStatus("sending");

    try {
      const body: NewsletterRequest = { email: newsletterEmail };
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as NewsletterResponse;

      if (res.ok && data.success) {
        setNewsletterEmail("");
        setNewsletterStatus(data.alreadySubscribed ? "already" : "success");
      } else {
        setNewsletterStatus("error");
      }
    } catch {
      setNewsletterStatus("error");
    }
  }

  async function handleContactSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setContactStatus({ type: "sending" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });
      const data = (await res.json()) as ContactResponse;

      if (res.ok && data.success) {
        setContactStatus({ type: "success", message: data.message });
        setContactForm({ name: "", email: "", message: "" });
      } else {
        setContactStatus({ type: "error", message: data.message });
      }
    } catch {
      setContactStatus({
        type: "error",
        message: "We couldn't send your message. Please try again later.",
      });
    }
  }

  const [featuredEvent, ...otherRecentEvents] = recentEvents;

  return (
    <main>
      {/* ── Hero ── */}
      <section className="relative w-full overflow-hidden bg-[#EF4036]">
        <img
          src="https://api.builder.io/api/v1/image/assets/TEMP/a9cec267488d404cf822a3a4a904b3da34917e07"
          alt="PERIOD. Ontario volunteers at an event"
          className="absolute inset-0 w-full h-full object-cover object-center lg:object-right"
        />

        {/* Small screens: an even red wash so the text stays readable over the photo */}
        <div className="absolute inset-0 bg-[#EF4036]/85 lg:hidden" />
        {/* Large screens: the diagonal red panel, leaving the photo clear on the right */}
        <div
          className="absolute inset-0 hidden lg:block"
          style={{
            background:
              "linear-gradient(105deg, rgba(239,64,54,0.95) 0%, rgba(239,64,54,0.95) 54%, rgba(239,64,54,0.25) 54.1%, rgba(239,64,54,0) 75%)",
          }}
        />

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 md:px-10 flex items-center min-h-[34rem] lg:min-h-[min(calc(100svh-5rem),46rem)]">
          <div className="max-w-2xl pt-16 pb-28 md:pt-20 md:pb-36">
            <Eyebrow className="text-white/85">
              The Menstrual Movement · Ontario Chapter
            </Eyebrow>
            <h1
              className="text-white leading-none tracking-tight"
              style={{
                fontFamily: "'Avenir', sans-serif",
                fontWeight: 700,
                textShadow: "0 8px 16px rgba(0, 0, 0, 0.3)",
              }}
            >
              <OutlinedWord
                text="PERIOD."
                className="text-[clamp(3.5rem,11vw,8.5rem)]"
                stroke={3}
                offset={5}
              />
              <OutlinedWord
                text="ONTARIO"
                className="text-[clamp(1.75rem,5.5vw,4.25rem)]"
                stroke={2}
                offset={3.5}
              />
            </h1>
            <p className="mt-6 md:mt-8 max-w-xl text-white text-xl md:text-2xl font-medium leading-snug">
              A proud chapter fighting period poverty and stigma through
              service, education, and advocacy.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/#contact"
                className="inline-flex items-center gap-2 bg-white text-black font-inter font-semibold px-7 py-3.5 rounded-lg hover:bg-black hover:text-white transition-colors"
              >
                GET INVOLVED
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
              <Link
                to="/#donate"
                className="inline-flex items-center bg-black text-white font-inter font-semibold px-7 py-3.5 rounded-lg hover:bg-white hover:text-black transition-colors"
              >
                DONATE
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── What we do: the three pillars, overlapping the bottom of the hero ── */}
      <section className="relative z-10 -mt-16 md:-mt-20">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-8">
            {pillars.map((pillar, index) => (
              <div
                key={pillar.name}
                className="rounded-2xl bg-white shadow-xl ring-1 ring-black/5 p-6 lg:p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EF4036] text-white">
                    <pillar.icon aria-hidden="true" className="h-6 w-6" />
                  </span>
                  <span className="font-inter text-sm font-semibold text-black/25">
                    0{index + 1}
                  </span>
                </div>
                <h2 className="mt-5 text-2xl font-bold uppercase">
                  {pillar.name}
                </h2>
                <p className="mt-2 font-inter text-black/70 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Mission ── */}
      <section id="mission" className="bg-white scroll-mt-20">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-20 items-center">
          <div>
            <Eyebrow>Our Mission</Eyebrow>
            <h2 className={sectionHeadingClass}>
              Ending period poverty and stigma in Ontario
              <span className="text-[#EF4036]">.</span>
            </h2>
            <p className="mt-6 font-inter text-black/75 text-lg md:text-xl leading-relaxed">
              PERIOD. Ontario works to end period poverty and stigma through
              service, education, and advocacy, so that everyone has access to
              the period products and knowledge they need. We aim to create an
              Ontario where period products are accessible to everyone, and
              where periods are talked about openly, without shame.
            </p>
            <Link
              to="/#events"
              className="mt-8 inline-flex items-center gap-2 font-inter font-semibold text-[#EF4036] hover:text-black transition-colors"
            >
              See our work in action
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          {/* Photo pair with the red "period" dot behind it */}
          <div className="relative mx-auto w-full max-w-xl pb-10 pl-6 sm:pl-10">
            <div
              aria-hidden="true"
              className="absolute -top-6 -right-2 sm:-right-6 h-32 w-32 sm:h-44 sm:w-44 rounded-full bg-[#EF4036]"
            />
            <img
              src="/PackingParty6.21.jpg"
              alt="Volunteers at a PERIOD. Ontario packing party"
              loading="lazy"
              className="relative w-full aspect-[4/3] object-cover rounded-2xl shadow-xl"
            />
            <img
              src="/PackingParty11.29.jpg"
              alt="Volunteers with finished period packs"
              loading="lazy"
              className="absolute bottom-0 left-0 w-[46%] aspect-square object-cover rounded-2xl border-4 border-white shadow-xl -rotate-3"
            />
          </div>
        </div>

        <div className="w-full bg-black text-white">
          <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10 md:py-14">
            <h3 className="text-3xl md:text-4xl font-bold mb-10 text-center">
              OUR VALUES
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value) => (
                <div key={value.name}>
                  <h4 className="text-xl font-bold uppercase text-[#F8755B] mb-2">
                    {value.name}
                  </h4>
                  <p className="font-inter text-white/75 leading-relaxed">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Recent events ── */}
      <section
        id="events"
        className="w-full bg-white py-16 md:py-24 scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8 md:mb-10">
            <div>
              <Eyebrow>Events</Eyebrow>
              <h2 className={sectionHeadingClass}>Recent Events</h2>
            </div>
            <Link
              to="/#upcoming"
              className="inline-flex items-center gap-2 font-inter font-semibold text-[#EF4036] hover:text-black transition-colors"
            >
              See what's coming up
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          {/* Newest event gets the large card; the next two stack beside it */}
          <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-6 lg:gap-8">
            {featuredEvent && (
              <article className="overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/5 flex flex-col">
                <EventPhoto
                  event={featuredEvent}
                  className="w-full h-64 sm:h-80 lg:h-[26rem]"
                />
                <div className="p-6 md:p-8">
                  <p className="font-inter text-sm font-semibold uppercase tracking-wider text-[#EF4036]">
                    {featuredEvent.date}
                  </p>
                  <h3 className="mt-2 text-2xl md:text-3xl font-bold">
                    {featuredEvent.title}
                  </h3>
                  <p className="mt-3 font-inter text-black/70 leading-relaxed">
                    {featuredEvent.description}
                  </p>
                </div>
              </article>
            )}

            <div className="flex flex-col gap-6 lg:gap-8">
              {otherRecentEvents.map((event) => (
                <article
                  key={`${event.title}-${event.date}`}
                  className="flex-1 overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-black/5 flex flex-col sm:flex-row"
                >
                  <div className="relative h-48 sm:h-auto sm:w-2/5 shrink-0">
                    <EventPhoto
                      event={event}
                      className="absolute inset-0 w-full h-full"
                    />
                  </div>
                  <div className="p-5 md:p-6">
                    <p className="font-inter text-sm font-semibold uppercase tracking-wider text-[#EF4036]">
                      {event.date}
                    </p>
                    <h3 className="mt-1 text-xl font-bold">{event.title}</h3>
                    <p className="mt-2 font-inter text-sm text-black/70 leading-relaxed">
                      {event.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {archivedEvents.length > 0 && (
            <div className="mt-12 md:mt-16 border-t border-black/10">
              <h3>
                <button
                  type="button"
                  onClick={() => setArchiveOpen((open) => !open)}
                  aria-expanded={archiveOpen}
                  aria-controls="events-archive"
                  className="w-full flex items-center justify-between gap-4 py-5 text-left text-2xl md:text-3xl font-bold uppercase hover:text-[#EF4036] transition-colors"
                >
                  <span>Events Archive</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`h-7 w-7 shrink-0 transition-transform duration-500 ease-in-out motion-reduce:transition-none ${archiveOpen ? "rotate-180" : ""}`}
                  />
                </button>
              </h3>
              {/* Opening: the space opens first (grid row 0fr to 1fr), then the cards fade in
                  one after another with a small downward drift. Closing: the cards fade out,
                  then the space closes. The cards are never visible while clipped. */}
              <div
                id="events-archive"
                className={`grid transition-[grid-template-rows] ease-out motion-reduce:transition-none ${archiveOpen ? "grid-rows-[1fr] duration-300" : "grid-rows-[0fr] duration-300 delay-150"}`}
              >
                <div
                  className={`min-h-0 overflow-hidden transition-[visibility] motion-reduce:transition-none ${archiveOpen ? "visible duration-0" : "invisible duration-300 delay-150"}`}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3 pb-2">
                    {archivedEvents.map((event, index) => (
                      <article
                        key={`${event.title}-${event.date}`}
                        style={{
                          transitionDelay: archiveOpen
                            ? `${index * 90}ms`
                            : "0ms",
                        }}
                        className={`bg-[#F5F5F5] rounded-lg p-4 flex flex-col sm:flex-row gap-4 transition-[opacity,transform] ease-out motion-reduce:transition-none ${archiveOpen ? "opacity-100 translate-y-0 duration-700" : "opacity-0 -translate-y-3 duration-150"}`}
                      >
                        <EventPhoto
                          event={event}
                          className="w-full sm:w-40 h-40 sm:h-28 shrink-0 rounded-lg"
                        />
                        <div>
                          <h4 className="text-lg font-semibold">
                            {event.title}
                          </h4>
                          <p className="font-inter text-sm text-[#EF4036] font-medium mt-1">
                            {event.date}
                          </p>
                          <p className="mt-2 font-inter text-sm text-black/70 leading-relaxed">
                            {event.description}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Upcoming events and calendar ── */}
      <section
        id="upcoming"
        className="w-full bg-[#EF4036] text-white py-16 md:py-24 scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16 items-center">
          <div>
            <Eyebrow className="text-white/80">Calendar</Eyebrow>
            <h2 className={`${sectionHeadingClass} mb-6`}>Upcoming Events</h2>
            <p className="font-inter text-lg text-white/90 leading-relaxed max-w-xl">
              We host packing parties and PERIOD. talks throughout the year. New
              events are announced soon. Reach out to volunteer, bring a packing
              party to your school, or be the first to hear about our next
              event.
            </p>
            <Link
              to="/#contact"
              className="inline-flex items-center gap-2 mt-8 bg-black text-white font-inter font-semibold px-7 py-3.5 rounded-lg hover:bg-white hover:text-black transition-colors"
            >
              JOIN US
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl bg-white text-black shadow-2xl overflow-hidden">
            {googleCalendarEmbedUrl ? (
              <iframe
                title="PERIOD. Ontario event calendar"
                src={googleCalendarEmbedUrl}
                className="w-full h-[460px] border-0"
              />
            ) : (
              <div className="min-h-[320px] flex flex-col items-center justify-center text-center px-6 py-10">
                <div className="w-16 h-16 rounded-full bg-[#EF4036] text-white flex items-center justify-center text-2xl font-bold mb-6">
                  31
                </div>
                <h3 className="text-2xl md:text-3xl font-bold uppercase mb-3">
                  Calendar Coming Soon
                </h3>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Newsletter signup ── */}
      <section
        id="newsletter"
        className="w-full bg-black text-white py-16 md:py-20 scroll-mt-20"
      >
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-8 lg:gap-16 items-center">
          <div>
            <Eyebrow className="text-[#F8755B]">Newsletter</Eyebrow>
            <h2 className={`${sectionHeadingClass} mb-5`}>
              Sign up for The Periodical
            </h2>
            <p className="font-inter text-lg text-white/75 leading-relaxed max-w-2xl">
              Get updates on upcoming packing parties, PERIOD. talks, advocacy
              work, volunteer opportunities, and ways to support menstrual
              equity across Ontario.
            </p>
          </div>

          <form
            onSubmit={handleNewsletterSubmit}
            className="bg-white rounded-2xl p-6 sm:p-8 shadow-2xl"
          >
            <label
              htmlFor="newsletter-email"
              className="block font-inter font-medium text-black mb-3"
            >
              Email address
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="newsletter-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={200}
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-w-0 flex-1 rounded-lg border border-black/20 bg-white px-4 py-3 font-inter text-base text-black focus:outline-none focus:ring-2 focus:ring-[#EF4036] focus:border-transparent"
              />
              <button
                type="submit"
                disabled={newsletterStatus === "sending"}
                className="bg-[#EF4036] text-white font-inter font-medium px-8 py-3 rounded-lg hover:bg-black transition-colors disabled:opacity-60"
              >
                {newsletterStatus === "sending" ? "SIGNING UP..." : "SIGN UP"}
              </button>
            </div>
            {/* Height is reserved up front so the white box doesn't resize when a message appears */}
            <div
              aria-live="polite"
              className="mt-3 min-h-10 sm:min-h-5 font-inter text-sm leading-5"
            >
              {newsletterStatus === "success" && (
                <p className="text-green-700">
                  Almost there! Check your inbox (or spam) to confirm.
                </p>
              )}
              {newsletterStatus === "already" && (
                <p className="text-green-700">
                  You're already signed up for The Periodical!
                </p>
              )}
              {newsletterStatus === "confirmed" && (
                <p className="text-green-700">
                  You're confirmed. Welcome to The Periodical!
                </p>
              )}
              {newsletterStatus === "expired" && (
                <p className="text-red-700">
                  That link has expired. Sign up again for a new one.
                </p>
              )}
              {newsletterStatus === "error" && (
                <p className="text-red-700">
                  We couldn't submit your signup. Please try again later.
                </p>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* ── Team preview ── */}
      <section id="team" className="bg-white py-16 md:py-24 scroll-mt-20">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10">
          <div className="text-center mb-10 md:mb-12">
            <h2 className={sectionHeadingClass}>Our Team</h2>
          </div>

          <div className="space-y-10">
            <div className="flex flex-wrap justify-center gap-x-16 gap-y-10">
              {[
                { label: "Board of Directors", members: boardOfDirectors },
                { label: "Leadership", members: leadership },
              ].map((group) => (
                <div key={group.label}>
                  <h3 className="font-inter text-sm uppercase tracking-[0.25em] text-black/50 mb-4 text-center">
                    {group.label}
                  </h3>
                  <div className="flex flex-wrap justify-center gap-6">
                    {group.members.map((member) => (
                      <div key={member.name} className="w-44">
                        <TeamMemberCard member={member} size="md-lg" />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <h3 className="font-inter text-sm uppercase tracking-[0.25em] text-black/50 mb-4 text-center">
                Department Heads
              </h3>
              <div className="max-w-[1016px] mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-8">
                {departmentHeads.map((member) => (
                  <TeamMemberCard key={member.role} member={member} size="md" />
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-inter text-sm uppercase tracking-[0.25em] text-black/50 mb-4 text-center">
                Officers
              </h3>
              <TeamCarousel
                members={officers.flatMap((group) => group.members)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Donate ── */}
      <section id="donate" className="w-full bg-[#F5F5F5] scroll-mt-20">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-10 md:py-14">
          <h2 className="text-3xl md:text-5xl font-bold uppercase mb-4 text-center">
            Donate
          </h2>
          <p className="font-inter text-black/70 text-base md:text-lg text-center max-w-3xl mx-auto mb-10 leading-relaxed">
            Every period pack we donate starts with someone like you. Your
            support puts essential products in the hands of people who need
            them.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-10">
            {donationWays.map((way) => (
              <div
                key={way.title}
                className="rounded-lg border-t-4 border-[#EF4036] bg-white shadow p-6 md:p-8"
              >
                <h3 className="text-xl md:text-2xl font-bold uppercase mb-3">
                  {way.title}
                </h3>
                <p className="font-inter text-black/70 leading-relaxed">
                  {way.description}
                </p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <a
              href="#contact"
              className="inline-block bg-black text-white font-inter font-medium px-8 py-3 rounded-lg hover:bg-[#EF4036] transition-colors"
            >
              GET IN TOUCH
            </a>
          </div>
        </div>
      </section>

      {/* ── Contact ── */}
      <section id="contact" className="w-full bg-white scroll-mt-20">
        <div className="max-w-[1440px] mx-auto px-6 md:px-10 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-10 lg:gap-20">
          <div>
            <h2 className={sectionHeadingClass}>Contact Us</h2>
            <p className="mt-5 font-inter text-black/70 text-base md:text-lg leading-relaxed">
              Want to volunteer, partner with us, book a PERIOD. talk, or donate
              products? We'd love to hear from you.
            </p>
            <ul className="mt-8 space-y-3">
              {contactReasons.map((reason) => (
                <li
                  key={reason}
                  className="flex items-start gap-3 font-inter text-black/80"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#EF4036]"
                  />
                  {reason}
                </li>
              ))}
            </ul>
            <a
              href="https://www.instagram.com/period.ontario/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2 font-inter font-medium text-[#EF4036] hover:text-black transition-colors"
            >
              <Instagram aria-hidden="true" className="h-5 w-5" />
              @period.ontario on Instagram
            </a>
          </div>

          <form
            onSubmit={handleContactSubmit}
            className="flex flex-col gap-6 rounded-2xl bg-[#F5F5F5] p-6 sm:p-8 md:p-10"
          >
            <div>
              <label
                htmlFor="name"
                className="block font-inter font-medium mb-2"
              >
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                maxLength={100}
                value={contactForm.name}
                onChange={updateContact("name")}
                className={contactInputClass}
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block font-inter font-medium mb-2"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={200}
                value={contactForm.email}
                onChange={updateContact("email")}
                className={contactInputClass}
              />
            </div>

            <div>
              <label
                htmlFor="message"
                className="block font-inter font-medium mb-2"
              >
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                rows={6}
                maxLength={5000}
                value={contactForm.message}
                onChange={updateContact("message")}
                className={`${contactInputClass} resize-y`}
              />
            </div>

            <button
              type="submit"
              disabled={contactStatus.type === "sending"}
              className="self-start bg-black text-white font-inter font-medium px-8 py-3 rounded-lg hover:bg-[#EF4036] transition-colors disabled:opacity-60"
            >
              {contactStatus.type === "sending" ? "SENDING..." : "SEND MESSAGE"}
            </button>

            <div aria-live="polite">
              {contactStatus.type === "success" && (
                <p className="font-inter rounded-lg bg-green-50 text-green-800 px-4 py-3">
                  {contactStatus.message}
                </p>
              )}
              {contactStatus.type === "error" && (
                <p className="font-inter rounded-lg bg-red-50 text-red-800 px-4 py-3">
                  {contactStatus.message}
                </p>
              )}
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}

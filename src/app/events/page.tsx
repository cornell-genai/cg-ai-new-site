import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { EVENTS, formatDate, formatTime, isUpcoming, type ClubEvent } from "@/lib/events";

export const metadata: Metadata = {
    title: "Events",
    description: "Speaker talks and fireside chats hosted by Cornell GenAI. RSVP on Luma.",
};

const label = "font-mono text-[12px] uppercase tracking-[0.1em]";

function Poster({ event, eager }: { event: ClubEvent; eager?: boolean }) {
    return (
        <div className="relative overflow-hidden rounded-[6px] bg-night-2">
            <img
                src={event.poster}
                alt={`Poster: ${event.title}, with ${event.speaker.name}, ${event.speaker.role} at ${event.speaker.org}.`}
                width={1000}
                height={1000}
                loading={eager ? "eager" : "lazy"}
                className="aspect-square h-auto w-full object-cover"
            />
            <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[6px] ring-1 ring-inset ring-white/10 light:ring-black/10" />
        </div>
    );
}

function Facts({ event }: { event: ClubEvent }) {
    const rows = [
        ["Date", formatDate(event.date)],
        ["Time", formatTime(event.start, event.end)],
        ["Where", event.venue],
    ];
    return (
        <dl className="grid gap-y-3 border-t border-bone/15 pt-5 text-[15.5px]">
            {rows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[5.5rem_1fr] gap-4">
                    <dt className={`${label} pt-[3px] text-bone-2`}>{k}</dt>
                    <dd className="text-fg">
                        {v}
                        {k === "Where" && <span className="block text-bone-2">{event.address}</span>}
                    </dd>
                </div>
            ))}
        </dl>
    );
}

function Upcoming({ event, eager }: { event: ClubEvent; eager: boolean }) {
    return (
        <article className="grid gap-8 md:grid-cols-12 md:gap-12">
            <a href={event.luma} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden className="md:col-span-5">
                <Poster event={event} eager={eager} />
            </a>
            <div className="flex flex-col md:col-span-7">
                <p className={`${label} flex flex-wrap gap-x-3 gap-y-1 text-bone-2`}>
                    <span className="text-red">{event.format}</span>
                    {event.partner && <span>CGAI × {event.partner}</span>}
                </p>
                <h3 className="mt-4 text-balance text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.02] tracking-[-0.04em] text-fg">{event.title}</h3>
                <p className="mt-5 text-[17px] leading-snug">
                    <span className="font-medium text-fg">{event.speaker.name}</span>
                    <span className="block text-bone-2">{event.speaker.role}, {event.speaker.org}</span>
                </p>
                <p className="mt-5 max-w-[36rem] text-[16px] leading-normal text-bone-2">{event.dek}</p>
                <div className="mt-8">
                    <Facts event={event} />
                </div>
                <div className="mt-8 flex flex-wrap gap-3">
                    <a href={event.luma} target="_blank" rel="noopener noreferrer" className="pressable inline-flex min-h-11 items-center gap-2 rounded-md bg-red px-5 text-[15px] font-medium text-white hover:bg-bone hover:text-night">
                        RSVP on Luma <span aria-hidden>↗</span>
                    </a>
                </div>
            </div>
        </article>
    );
}

function Past({ event }: { event: ClubEvent }) {
    return (
        <a href={event.luma} target="_blank" rel="noopener noreferrer" className="group block">
            <Poster event={event} />
            <p className={`${label} mt-5 text-bone-2`}>{formatDate(event.date)}</p>
            <h3 className="mt-2 text-balance text-[clamp(1.25rem,1.6vw,1.5rem)] font-medium leading-[1.15] tracking-[-0.025em] text-fg decoration-bone/30 decoration-1 underline-offset-[0.18em] group-hover:underline">
                {event.title}
            </h3>
            <p className="mt-2 text-[15px] text-bone-2">{event.speaker.name}, {event.speaker.org}</p>
        </a>
    );
}

// The site is a static export, so upcoming and past are split at build time.
// Redeploy after an event to move it down to "Past".
export default function EventsPage() {
    const upcoming = EVENTS.filter((e) => isUpcoming(e)).sort((a, b) => a.date.localeCompare(b.date));
    const past = EVENTS.filter((e) => !isUpcoming(e)).sort((a, b) => b.date.localeCompare(a.date));

    return (
        <>
            <main id="main-content" tabIndex={-1} className="safe-gutters [--gutter:1.25rem] mx-auto min-h-svh max-w-[80rem] pb-20 pt-32 md:[--gutter:2rem] md:pt-44">
                <header className="grid gap-6 md:grid-cols-12 md:items-end md:gap-10">
                    <h1 className="text-balance text-[clamp(3.5rem,9vw,7.5rem)] font-medium leading-[0.85] tracking-[-0.055em] md:col-span-8">Events</h1>
                    <p className="max-w-[34rem] text-[16px] leading-normal text-bone-2 md:col-span-4">
                        Talks and fireside chats with people building in AI, hosted at Cornell. Free, and RSVPs go through Luma.
                    </p>
                </header>

                <section aria-labelledby="upcoming-heading" className="mt-14 border-t border-bone/15 pt-8 md:mt-20 md:pt-10">
                    <h2 id="upcoming-heading" className="text-[clamp(2.25rem,4.5vw,3.5rem)] font-medium leading-[0.95] tracking-[-0.045em] text-fg">Upcoming</h2>
                    {upcoming.length > 0 ? (
                        <div className="mt-12 flex flex-col gap-20 md:mt-16 md:gap-28">
                            {upcoming.map((e, i) => <Upcoming key={e.slug} event={e} eager={i === 0} />)}
                        </div>
                    ) : (
                        <p className="mt-8 text-[16px] text-bone-2">Nothing on the calendar right now. The next talk will show up here.</p>
                    )}
                </section>

                {past.length > 0 && (
                    <section aria-labelledby="past-heading" className="mt-24 border-t border-bone/15 pt-8 md:mt-32 md:pt-10">
                        <h2 id="past-heading" className="text-[clamp(2.25rem,4.5vw,3.5rem)] font-medium leading-[0.95] tracking-[-0.045em] text-fg">Past</h2>
                        <div className="mt-12 grid gap-x-10 gap-y-16 sm:grid-cols-2 md:mt-16 lg:grid-cols-3">
                            {past.map((e) => <Past key={e.slug} event={e} />)}
                        </div>
                    </section>
                )}
            </main>
            <Footer />
        </>
    );
}

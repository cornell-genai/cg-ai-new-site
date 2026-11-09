// Speaker events the club hosts. Add new ones at the top. Posters go in
// public/events/<slug>/poster.webp as a square image (the Luma cover works).

export type ClubEvent = {
    slug: string;
    title: string;
    /** Format, e.g. "Talk + Q&A" or "Fireside chat". */
    format: string;
    speaker: { name: string; role: string; org: string };
    /** Partner org shown next to the club, if any. */
    partner?: string;
    /** Local date in Ithaca, YYYY-MM-DD. */
    date: string;
    /** Local times in Ithaca, 24-hour HH:MM. */
    start: string;
    end: string;
    venue: string;
    address: string;
    luma: string;
    poster: string;
    dek: string;
};

export const EVENTS: ClubEvent[] = [
    {
        slug: "together-ai",
        title: "Shipping Open-Source AI Apps with Together AI",
        format: "Talk + Q&A",
        speaker: { name: "Hassan El Mghari", role: "Director of Developer Experience", org: "Together AI" },
        partner: "Together AI",
        date: "2026-11-12",
        start: "17:00",
        end: "18:00",
        venue: "eHub Collegetown, Room 305",
        address: "409 College Ave, Ithaca, NY",
        luma: "https://luma.com/0icp1re9",
        poster: "/events/together-ai/poster.webp",
        dek: "A fireside chat with Hassan El Mghari from Together AI about shipping open-source AI apps, followed by Q&A.",
    },
];

const DAY = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export function formatDate(date: string) {
    return DAY.format(new Date(`${date}T00:00:00Z`));
}

function clock(t: string) {
    const [h, m] = t.split(":").map(Number);
    const hour = h % 12 || 12;
    return { text: m ? `${hour}:${String(m).padStart(2, "0")}` : `${hour}`, pm: h >= 12 };
}

/** "5–6 PM", or "11 AM–12:30 PM" when it crosses noon. */
export function formatTime(start: string, end: string) {
    const a = clock(start), b = clock(end);
    return a.pm === b.pm
        ? `${a.text}–${b.text} ${b.pm ? "PM" : "AM"}`
        : `${a.text} ${a.pm ? "PM" : "AM"}–${b.text} ${b.pm ? "PM" : "AM"}`;
}

/** An event counts as upcoming through the end of its day. */
export function isUpcoming(e: ClubEvent, now = new Date()) {
    return new Date(`${e.date}T23:59:59-05:00`) >= now;
}

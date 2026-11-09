# Events page

## Goal

Add `/events` for the speaker events the club hosts: poster, speaker, date, time, room, and a Luma
RSVP link. First event: Hassan El Mghari (Together AI), Thursday November 12, 2026, 5–6 PM, eHub
Collegetown Room 305 (https://luma.com/0icp1re9).

## Approach

- Events live in `src/lib/events.ts` (`EVENTS`). Posters go in `public/events/<slug>/poster.webp`
  as square images, same as the Luma cover.
- The page splits events into Upcoming (big card with poster, facts and RSVP button) and Past
  (grid of posters linking to Luma). Past only shows once it has something in it.
- "Events" sits between Projects and Team in the nav, mobile menu and footer.

## Notes

- The site is a static export, so the upcoming/past split happens at build time. Redeploy after
  an event to move it to Past.
- The Together AI poster was cropped from a screenshot of the Luma page because the build sandbox
  couldn't reach luma.com. Swap in the original cover file if you have it.
- Address for eHub Collegetown is 409 College Ave; double-check before relying on it.

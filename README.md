# ShineAuto Spa

Premium car wash & detailing studio website for Dhaka — original fictional brand,
built as a complete static project (HTML/CSS/JS, GitHub Pages compatible).

## Highlights
- 21 pages: home, services, service detail (`?id=`), packages (pricing by vehicle
  size: sedan / SUV / 7-seater-van), before/after gallery with filters + lightbox,
  ceramic coating & PPF, multi-step booking wizard with live price, car-care shop
  with cart drawer, checkout (promo codes, bKash / Nagad / card / cash on delivery),
  membership plans with monthly/yearly toggle + savings calculator, Dhaka area
  checker + waitlist, journal + articles, about, contact, FAQ, login / signup /
  forgot password, customer dashboard ("My Garage") and a custom 404.
- Working front-end systems persisted in `localStorage`: salted-hash local accounts
  (passwords are never sent anywhere or stored in plain text), favourites, cart,
  bookings (reschedule / cancel / complete / rate), orders, membership subscription,
  vehicle garage, CSV history export, newsletter, contact messages and waitlist.
- Search / filter / sort on services, shop and gallery; form validation with inline
  errors and toast notifications; dark/light theme toggle; phone-responsive with
  tap-to-call throughout.
- Design: deep charcoal/graphite with electric cyan/aqua foam accents, glossy cards
  and diagonal shine motifs.
- Photography: 41 real photos from Pexels (Pexels License), downloaded into
  `images/` — see `images/SOURCES.md` for every file, subject, photo ID and source.

## Run locally
Serve the folder with any static server, e.g. `python3 -m http.server`, then open
`index.html`. No build step and no external requests at runtime.

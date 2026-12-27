# Cube Games

A mobile-first static storefront for Nigerian gaming top-ups.

## Storefront features

- Game catalogue for Free Fire, eFootball, DLS 26, Call of Duty: Mobile, PUBG Mobile and Blood Strike.
- Searchable game cards and package options.
- Player ID collection, cart management, bank-transfer instructions and WhatsApp-assisted order submission.
- Browser-local recent order history and a light/dark theme switch.

## Important operating notes

This repository is a static GitHub Pages website. It does not currently include a secure server, central order database, customer accounts, authenticated admin dashboard, payment gateway or automatic top-up supplier integration.

- Checkout is WhatsApp-assisted and payment is reviewed manually. The website does not verify bank transfers or mark orders as paid.
- Recent order history is stored only in the visitor's browser on that device. It is not a live tracker and does not sync across devices.
- The old browser-only admin panel and hard-coded admin password were removed. A password stored in front-end JavaScript cannot protect an administrator dashboard. A replacement admin portal should be built with server-side authentication and database access rules.
- Package prices are currently maintained in the game cards in index.html. Review them before publishing price changes.
- Game artwork is CSS-based, so the page does not depend on the missing local image files or external game-logo hosts.

## Future production work

For payment automation, connect a trusted payment provider with server-side webhook verification, save orders in a central database, validate payment references on the server, and integrate a trusted top-up supplier. Never put secret keys, admin passwords or privileged credentials in browser JavaScript.

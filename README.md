# Stack House

A small burger counter with customizable menu items and pay-at-pickup checkout. Requires Node.js 20 or newer; there are no packages to install.

Run `npm start` and open http://localhost:3000. Run `npm test` to check pricing and basket validation.

The basket survives refreshes in the same browser. Confirmed orders are written to private `orders/<uuid>.json` files on the server. Back up this directory if you need to keep orders. Set `PORT` to change the listening port.

Menu items, ingredients and prices (USD cents) live in `public/menu.mjs`. Photos are from Unsplash, interface icons from Tabler (MIT), and Alfa Slab One, DM Sans and Anton are included with their OFL licenses.

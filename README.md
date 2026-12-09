# 🍣 Sushi Verse

A cinematic sushi web app that combines two ideas:

1. **Drag-to-explore showcase** — four signature worlds (Salmon, Golden, Midnight, Tokyo), each with its own colour theme, giant headline word, floating ingredients, and a tilted plate platform.
2. **Build-your-own configurator** — pick size, style, rice, fish, sauces, finishes and sides. The plate updates live and the price animates as you go. Add it to your order.

Hit **"Customize this plate"** on any showcase dish to load its recipe into the builder.

> No images, no build step, no dependencies. Every plate and piece of sushi is drawn procedurally in SVG (`js/art.js`).

## 📲 WhatsApp ordering (set this up first!)

Open **`js/config.js`** and put the owner's WhatsApp number (country code + number, digits only):

```js
ownerPhone: '919876543210',   // India example: 91 + 10-digit number
restaurant: 'Your Restaurant Name',
```

How it works: customer builds plates → **Checkout** → picks Dine-in / Takeaway / Delivery → fills name, phone (+ **table number** for dine-in, **address** for delivery), payment and notes → sees the full message → taps **Send order on WhatsApp**. WhatsApp opens with the whole order already typed; they only press Send.

The message includes every plate's details, total plates, total pieces, pieces-per-fish count, price and total. If `ownerPhone` is empty, WhatsApp lets the customer choose a contact (good for testing).

## Run it

Just open `index.html` in a browser — or serve the folder:

```bash
npx serve .
# or
python3 -m http.server 8000
```

## Deploy on GitHub Pages

1. Create a repo and push these files to the `main` branch.
2. **Settings → Pages → Build and deployment → Deploy from a branch → `main` / root**.
3. Your site goes live at `https://<your-username>.github.io/<repo>/`.

## Features

- Intro splash, auto-tour, drag / swipe / arrow keys / dots to switch dishes
- Mouse parallax on plates and floating ingredients
- Builder: S/M/L plates, 5 styles, 4 rice types, 8 fish, 5 sauces (light/regular/extra), 6 finishes, 4 sides
- Live price + breakdown, "Surprise me" 🎲, reset
- Order drawer with quantities, saved in `localStorage`
- Reservation form (demo)
- Responsive, keyboard accessible, respects `prefers-reduced-motion`

## Project structure

```
index.html        page markup
css/styles.css    all styles
js/art.js         SVG food art + menu data + pricing
js/showcase.js    hero: dishes, drag, parallax, auto-tour
js/builder.js     configurator
js/app.js         intro, nav, cart, WhatsApp checkout, toast, reservation
js/config.js      restaurant name + owner WhatsApp number
```

## Make it yours

- **Currency:** change `SV.CURRENCY` at the top of `js/art.js`.
- **Prices / ingredients:** edit the `SV.NETA`, `SV.SAUCE`, … tables in `js/art.js`.
- **Dishes:** edit `SV.DISHES` in `js/showcase.js` (word, copy, colours come from `.hbg.<id>` in the CSS).
- **Real photos:** replace the SVG plate with `<img>` layers if you generate food photography.

Orders go out only when the customer presses Send in WhatsApp (there is no server). The reservation form is still a demo.

## Credits

Inspired by two short videos: a "Sushi Verse" scroll-driven sushi landing page and a pizza-builder app UI. This is an independent re-creation; all artwork is original code.

## License

MIT

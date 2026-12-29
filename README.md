# SnX: 3D Outfit Customizer

Design a shirt, shoes, pants or a cap in 3D: color it, print on it, and turn it around before you add it to your cart.

**Live site:** https://snx-qarq90.vercel.app/

![The SnX studio with a yellow shirt and a text print](docs/studio.jpg)

## What you can do

- **Customize four garments** in a live 3D studio: pick a swatch or an exact color, choose a size, and drag to turn the model.
- **Print on them:** upload an image, add styled text, or generate a picture with AI, then click the garment to place it.
- **Set the scene** with a background color or photo, a spotlight and floating shapes.
- **Save designs** to your account, reopen them later, and see what others made on Trending.
- **Export** a design as a PNG image or a GLB 3D file.
- **Add to cart**, with prices in rupees. Checkout isn't built yet.
- Use it on a phone or a desktop, in light or dark mode.

![Choosing a garment in SnX](docs/create.jpg)

## Built with

| Area | Tools |
| --- | --- |
| App | Next.js 14 (App Router), React 18, JavaScript |
| Interface | shadcn/ui, Tailwind CSS |
| 3D | Three.js, React Three Fiber, Drei |
| Data | Neon (serverless Postgres), Zod |
| Accounts | Signed, HTTP-only session cookies and scrypt password hashes |

## Run it yourself

You need Node.js 20.6 or newer and a [Neon](https://neon.tech) Postgres database.

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env.local` and fill it in:

   | Variable | What it is |
   | --- | --- |
   | `DATABASE_URL` | The connection string from the Neon console |
   | `SESSION_SECRET` | A long random string, for example from `openssl rand -base64 32` |
   | `WIZMODEL_API_KEY` | Optional. Turns on "Use AI" in the studio |

3. Create the tables: `npm run db:setup`
4. Start the app: `npm run dev`, then open http://localhost:3000

`db:setup` is safe to run again. It also upgrades tables from older versions of SnX and hashes any plaintext passwords in them, which can't be undone.

### Deploying

Set the same variables on your host, run `npm run db:setup` against the production database, then deploy. On Vercel, add them under **Settings > Environment Variables** and redeploy.

## Project layout

| Path | What's there |
| --- | --- |
| `src/app` | Pages and API routes |
| `src/components/studio` | The 3D studio |
| `src/components/ui` | shadcn/ui components |
| `src/lib/garments.js` | Garments, sizes and prices |
| `db` | Database schema and setup script |

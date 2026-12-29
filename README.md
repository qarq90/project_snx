# SnX: 3D Outfit Customizer
Welcome to SnX, your ultimate destination for exploring and customizing 3D outfits like never before! SnX revolutionizes the way you interact with fashion, offering a seamless and immersive experience powered by cutting-edge web technologies.

- Craft your unique style statement with an extensive collection of 3D outfits and accessories.
- Seamlessly mix and match clothing items, colors, and textures to curate your perfect ensemble.
- Experience stunning 3D rendering powered by Three.js, Drei, and React Three Fiber for a lifelike preview of your customized outfit.
- Built with Next.js for lightning-fast performance and server-side rendering, SnX offers a captivating user experience for fashion enthusiasts worldwide.
- Repo: (https://github.com/qarq90/SnX)

<br>

![image](https://github.com/qarq90/qarq90/assets/124421417/13ddd174-1947-45b1-9b7d-4610139414f9)


![image](https://github.com/qarq90/qarq90/assets/124421417/1e88a4f6-7a44-470d-b3fc-75ab1f6f317a)


## Explore Limitless Possibilities
With SnX, dive into a world of endless possibilities. Explore a vast collection of 3D outfits, ranging from casual wear to haute couture. Immerse yourself in stunning visualizations, where every detail comes to life in exquisite 3D realism.

## Customize Your Style
Unleash your creativity with SnX's powerful customization tools. Mix and match different clothing items, colors, textures, and accessories to craft your unique style statement. Whether you're designing for a casual day out or a glamorous event, SnX provides the flexibility to express yourself like never before.

## Seamless User Experience
SnX offers a seamless user experience thanks to its integration with Next.js, providing lightning-fast performance and server-side rendering capabilities. Powered by Three.js, Drei, and React Three Fiber, SnX delivers stunning 3D graphics and smooth interactions, ensuring an immersive and engaging experience for every user.

## How It Works

Explore Outfits: Browse through a diverse range of 3D outfits and accessories.
Customize: Mix and match clothing items, colors, and textures to create your perfect ensemble.
Preview: Visualize your customized outfit from every angle with realistic 3D rendering.
Save and Share: Save your creations and share them with friends on social media.

## Built for Innovation
SnX is built on the latest web technologies, leveraging the power of Next.js for seamless navigation and dynamic content delivery. Three.js, Drei, and React Three Fiber empower SnX with advanced 3D rendering capabilities, pushing the boundaries of web-based fashion customization.

Experience the future of fashion with SnX. Unleash your creativity, explore new styles, and redefine the way you shop for clothing online. Get started with SnX today and step into a world of endless fashion possibilities.

## Running the Project

You need Node.js 20.6 or newer and a [Neon](https://neon.tech) Postgres database.

1. Install the packages: `npm install`
2. Copy `.env.example` to `.env.local` and fill it in:
   - `DATABASE_URL`: the connection string from the Neon console
   - `SESSION_SECRET`: a long random string (`openssl rand -base64 32`)
   - `WIZMODEL_API_KEY`: optional, turns on "Generate with AI"
3. Create the tables: `npm run db:setup` (safe to run again)
4. Start the app: `npm run dev`, then open http://localhost:3000

For production, run `npm run build` and `npm start` with the same variables set on the host.

The interface uses [shadcn/ui](https://ui.shadcn.com) and Tailwind CSS; the components are in `src/components/ui`.

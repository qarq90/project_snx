import GarmentTile from "@/components/app/garment-tile"
import Hero from "@/components/home/hero"
import {works, userReviews} from "@/lib/content"
import {GARMENT_LIST} from "@/lib/garments"

export default function HomePage() {
	return (
		<main>
			<Hero/>
			<div className="page !pt-16 lg:!pt-24">
				<section>
					<h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Pick a starting point</h2>
					<div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
						{GARMENT_LIST.map((garment) => <GarmentTile key={garment.slug} garment={garment}/>)}
					</div>
				</section>

				<section className="mt-24 grid gap-8 lg:grid-cols-[2fr_3fr] lg:gap-16">
					<div>
						<h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How it works</h2>
						<p className="mt-4 max-w-prose text-lg leading-relaxed text-muted-foreground">
							See your outfit before you buy it. Choose a style and a color, then add decals, text or your own pictures.
						</p>
					</div>
					<ul className="rounded-3xl bg-card pl-5">
						{works.map(({icon: Icon, tint, title, description}) => (
							<li key={title} className="group flex items-center gap-4">
								<span className={`grid size-10 shrink-0 place-items-center rounded-xl text-white ${tint}`}>
									<Icon className="size-5" aria-hidden/>
								</span>
								<div className="flex-1 border-b py-4 pr-5 group-last:border-0">
									<h3 className="font-semibold">{title}</h3>
									<p className="text-sm text-muted-foreground">{description}</p>
								</div>
							</li>
						))}
					</ul>
				</section>

				<section className="mt-24">
					<h2 className="mb-7 text-3xl font-bold tracking-tight sm:text-4xl">What people say</h2>
					<ul className="shelf" tabIndex={0} aria-label="Customer reviews">
						{userReviews.map((review) => (
							<li key={review.name} className="flex w-72 shrink-0 snap-start flex-col justify-between rounded-3xl bg-card p-6 sm:w-80">
								<blockquote className="text-lg font-medium leading-snug">{review.text}</blockquote>
								<p className="mt-8 text-sm text-muted-foreground">{review.name}</p>
							</li>
						))}
					</ul>
				</section>
			</div>
		</main>
	)
}

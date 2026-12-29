import Link from "next/link"
import {Button} from "@/components/ui/button"
import {GARMENT_LIST} from "@/lib/garments"
import {getTrendingModels} from "@/lib/queries"

export const metadata = {title: "Trending"}
export const dynamic = "force-dynamic"

export default async function TrendingPage() {
	const models = await getTrendingModels()
	const sections = GARMENT_LIST.map((garment) => ({
		garment,
		models: models.filter((model) => model.modelType === garment.slug),
	})).filter((section) => section.models.length > 0)

	return (
		<main className="page">
			<h1 className="large-title">Trending</h1>
			<p className="mt-3 max-w-prose text-lg text-muted-foreground">The latest designs from the SnX community.</p>

			{sections.map(({garment, models}) => (
				<section key={garment.slug} className="mt-12">
					<h2 className="mb-5 text-2xl font-bold tracking-tight">{garment.plural}</h2>
					<ul className="shelf">
						{models.map((model) => (
							<li key={model.id} className="w-64 shrink-0 snap-start overflow-hidden rounded-3xl bg-card sm:w-72">
								<img src={model.snapshot} alt={`${model.name}, a ${garment.name.toLowerCase()} design`} loading="lazy" className="aspect-square w-full bg-secondary object-cover"/>
								<div className="p-4">
									<h3 className="truncate font-semibold">{model.name}</h3>
									<p className="truncate text-sm text-muted-foreground">by {model.username}</p>
									{model.desc && <p className="mt-2 line-clamp-2 text-sm">{model.desc}</p>}
								</div>
							</li>
						))}
					</ul>
				</section>
			))}

			{sections.length === 0 && (
				<div className="mt-10 rounded-3xl bg-card px-6 py-16 text-center">
					<h2 className="text-xl font-semibold">Nothing here yet</h2>
					<p className="mt-2 text-muted-foreground">Save a design and it will be the first one on this page.</p>
					<Button asChild className="mt-6">
						<Link href="/create">Start a design</Link>
					</Button>
				</div>
			)}
		</main>
	)
}

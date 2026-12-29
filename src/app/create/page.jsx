import Link from "next/link"
import GarmentTile from "@/components/app/garment-tile"
import {Button} from "@/components/ui/button"
import {getCurrentUser} from "@/lib/auth"
import {GARMENT_LIST, getGarment} from "@/lib/garments"
import {getRecentModels} from "@/lib/queries"

export const metadata = {title: "Create"}

export default async function CreatePage() {
	const user = await getCurrentUser()
	const models = user ? await getRecentModels(user.email) : []

	return (
		<main className="page">
			<h1 className="large-title">Create</h1>
			<section data-tour="garments" className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
				{GARMENT_LIST.map((garment) => (
					<GarmentTile key={garment.slug} garment={garment} priority/>
				))}
			</section>

			<section data-tour="recents" className="mt-14">
				<h2 className="text-2xl font-bold tracking-tight">Your designs</h2>
				{models.length > 0 ? (
					<div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
						{models.map((model) => (
							<Link
								key={model.id}
								href={`/create/recent/${model.modelType}/${model.id}`}
								className="group overflow-hidden rounded-3xl bg-card transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							>
								<img src={model.snapshot} alt="" className="aspect-square w-full bg-secondary object-cover"/>
								<div className="p-4">
									<h3 className="truncate font-semibold">{model.name}</h3>
									<p className="text-sm text-muted-foreground">{getGarment(model.modelType)?.name}</p>
								</div>
							</Link>
						))}
					</div>
				) : (
					<div className="mt-5 flex flex-col items-start gap-4 rounded-3xl bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
						<p className="text-muted-foreground">
							{user ? "Designs you save will show up here. Pick a garment above to start one." : "Sign in to see the designs you've saved."}
						</p>
						{!user && (
							<Button asChild variant="secondary">
								<Link href="/auth?next=/create">Sign in</Link>
							</Button>
						)}
					</div>
				)}
			</section>
		</main>
	)
}

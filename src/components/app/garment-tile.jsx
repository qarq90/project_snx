import Image from "next/image"
import Link from "next/link"
import {formatPrice} from "@/lib/garments"

export default function GarmentTile({garment, priority}) {
	return (
		<Link
			href={`/create/new/${garment.slug}`}
			className="group relative flex aspect-[4/5] flex-col overflow-hidden rounded-3xl bg-card p-4 transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5"
		>
			<div className="relative -mx-2 flex-1">
				<Image
					src={garment.image}
					alt=""
					fill
					priority={priority}
					sizes="(min-width: 1024px) 270px, 50vw"
					className="object-contain drop-shadow-xl transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-105"
				/>
			</div>
			<h3 className="text-lg font-semibold tracking-tight">{garment.name}</h3>
			<p className="text-sm text-muted-foreground">From {formatPrice(garment.price)}</p>
		</Link>
	)
}

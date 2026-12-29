"use client"

import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import {useState} from "react"
import {Button} from "@/components/ui/button"
import {cn} from "@/lib/utils"

const HeroModel = dynamic(() => import("@/components/home/hero-model"), {ssr: false})

// Each garment color comes with a backdrop that sets it off.
const LOOKS = [
	{name: "White", color: "#ffffff", backdrop: "#007a7a"},
	{name: "Coral", color: "#ff6b57", backdrop: "#4a1426"},
	{name: "Yellow", color: "#ffd60a", backdrop: "#1d2f6f"},
	{name: "Aqua", color: "#6fd3d0", backdrop: "#0f3d3e"},
	{name: "Lavender", color: "#c3a6ff", backdrop: "#38206b"},
]

export default function Hero() {
	const [look, setLook] = useState(LOOKS[0])
	const [loaded, setLoaded] = useState(false)

	return (
		<section
			className="relative flex h-[92svh] min-h-[36rem] flex-col overflow-hidden rounded-b-[2.5rem] text-white transition-colors duration-700"
			style={{backgroundColor: look.backdrop}}
		>
			<div className="relative z-10 mx-auto w-full max-w-4xl px-5 pt-24 text-center lg:pt-28">
				<h1 className="text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">Design your own outfit</h1>
				<p className="mx-auto mt-4 max-w-md text-lg leading-snug text-white/85 text-balance">
					Color it, print on it and turn it around in 3D before you wear it.
				</p>
			</div>

			<div className="relative min-h-0 flex-1">
				<Image
					src="/images/garments/shirt-white.webp"
					alt="A plain T-shirt, ready to customize"
					fill
					priority
					sizes="100vw"
					className={cn("object-contain transition-opacity duration-500", loaded && "opacity-0")}
				/>
				<HeroModel color={look.color} onReady={() => setLoaded(true)}/>
			</div>

			<div className="relative z-10 flex flex-col items-center gap-5 pb-24 lg:pb-9">
				<div role="group" aria-label="Shirt color" className="flex gap-1 rounded-full bg-black/25 p-1.5 backdrop-blur-xl">
					{LOOKS.map((option) => (
						<button
							key={option.name}
							type="button"
							aria-label={option.name}
							aria-pressed={option === look}
							onClick={() => setLook(option)}
							className="grid size-11 place-items-center rounded-full transition active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white aria-pressed:bg-white/25"
						>
							<span className="size-7 rounded-full" style={{backgroundColor: option.color}}/>
						</button>
					))}
				</div>
				<Button asChild size="lg" className="bg-white text-black hover:bg-white/90">
					<Link href={`/create/new/shirt?color=${look.color.slice(1)}`}>Customize this shirt</Link>
				</Button>
			</div>
		</section>
	)
}

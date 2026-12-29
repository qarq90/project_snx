"use client"

import {Pipette} from "lucide-react"
import {HexColorInput, HexColorPicker} from "react-colorful"
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover"
import {cn} from "@/lib/utils"

const SWATCHES = [
	["#ffffff", "White"], ["#d8d8dc", "Silver"], ["#8e8e93", "Gray"], ["#48484a", "Graphite"], ["#1c1c1e", "Black"], ["#f3e9d8", "Cream"],
	["#d9b48f", "Sand"], ["#8a5a3c", "Brown"], ["#c9252d", "Red"], ["#ff6b57", "Coral"], ["#ff9f0a", "Orange"], ["#ffd60a", "Yellow"],
	["#b7d968", "Lime"], ["#2fa84f", "Green"], ["#1e5b3a", "Forest"], ["#008080", "Teal"], ["#6fd3d0", "Aqua"], ["#5ac8fa", "Sky"],
	["#0a6cff", "Blue"], ["#1d2f6f", "Navy"], ["#6b4de6", "Violet"], ["#c3a6ff", "Lavender"], ["#e64a9b", "Pink"], ["#7a1f3d", "Wine"],
]

export default function ColorPicker({label, value, onChange}) {
	const isPreset = SWATCHES.some(([color]) => color === value.toLowerCase())
	return (
		<div>
			<div className="flex items-center justify-between">
				<h3 className="text-sm font-semibold">{label}</h3>
				<Popover>
					<PopoverTrigger
						className={cn(
							"flex h-8 items-center gap-2 rounded-full bg-secondary pl-2 pr-3 text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
							!isPreset && "ring-2 ring-primary"
						)}
					>
						<span className="size-4 rounded-full border border-black/15" style={{backgroundColor: value}}/>
						<Pipette className="size-3.5" aria-hidden/> Custom
					</PopoverTrigger>
					<PopoverContent align="end" className="w-60 rounded-3xl p-4">
						<HexColorPicker color={value} onChange={onChange} style={{width: "100%", height: 160}}/>
						<HexColorInput
							prefixed
							color={value}
							onChange={onChange}
							aria-label={`${label} hex code`}
							className="mt-3 h-10 w-full rounded-xl bg-secondary px-3 text-sm uppercase tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						/>
					</PopoverContent>
				</Popover>
			</div>
			<div className="mt-3 grid grid-cols-8 gap-2 lg:grid-cols-6 lg:gap-2.5">
				{SWATCHES.map(([color, name]) => (
					<button
						key={color}
						type="button"
						aria-label={name}
						title={name}
						aria-pressed={color === value.toLowerCase()}
						onClick={() => onChange(color)}
						className="aspect-square rounded-full border border-black/10 ring-offset-2 ring-offset-card transition active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-primary dark:border-white/15"
						style={{backgroundColor: color}}
					/>
				))}
			</div>
		</div>
	)
}

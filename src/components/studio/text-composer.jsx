"use client"

import {useMemo, useState} from "react"
import {AlignCenter, AlignLeft, AlignRight, Bold, Italic, Strikethrough, Underline} from "lucide-react"
import {Button} from "@/components/ui/button"
import {Label} from "@/components/ui/label"
import {Switch} from "@/components/ui/switch"
import {Textarea} from "@/components/ui/textarea"
import {ToggleGroup, ToggleGroupItem} from "@/components/ui/toggle-group"
import {TEXT_FONTS, textToImage} from "@/lib/image"
import useStudio from "@/states/studio"

const STYLES = [["bold", Bold], ["italic", Italic], ["underline", Underline], ["strike", Strikethrough]]
const ALIGNMENTS = [["left", AlignLeft], ["center", AlignCenter], ["right", AlignRight]]

export default function TextComposer({onStart}) {
	const startDecal = useStudio((state) => state.startDecal)
	const [text, setText] = useState("")
	const [font, setFont] = useState("sans")
	const [styles, setStyles] = useState(["bold"])
	const [align, setAlign] = useState("center")
	const [color, setColor] = useState("#1c1c1e")
	const [filled, setFilled] = useState(false)
	const [fill, setFill] = useState("#ffd60a")

	const image = useMemo(() => {
		if (!text.trim()) return null
		const flags = Object.fromEntries(styles.map((style) => [style, true]))
		return textToImage({text, font, align, color, fill: filled ? fill : null, ...flags})
	}, [text, font, styles, align, color, filled, fill])

	const place = () => {
		startDecal(image, text.trim().slice(0, 40), 0.45)
		onStart?.()
	}

	return (
		<div className="space-y-3">
			<h3 className="text-sm font-semibold">Text</h3>
			<Textarea aria-label="Text to place" rows={2} maxLength={120} placeholder="Type something" value={text} onChange={(event) => setText(event.target.value)}/>
			<ToggleGroup type="single" value={font} onValueChange={(value) => value && setFont(value)} aria-label="Font" className="grid grid-cols-3">
				{TEXT_FONTS.map(({id, label, family}) => (
					<ToggleGroupItem key={id} value={id} style={{fontFamily: family}}>{label}</ToggleGroupItem>
				))}
			</ToggleGroup>
			<div className="flex justify-between">
				<ToggleGroup type="multiple" value={styles} onValueChange={setStyles} aria-label="Text style">
					{STYLES.map(([id, Icon]) => <ToggleGroupItem key={id} value={id} aria-label={id}><Icon/></ToggleGroupItem>)}
				</ToggleGroup>
				<ToggleGroup type="single" value={align} onValueChange={(value) => value && setAlign(value)} aria-label="Alignment">
					{ALIGNMENTS.map(([id, Icon]) => <ToggleGroupItem key={id} value={id} aria-label={`Align ${id}`}><Icon/></ToggleGroupItem>)}
				</ToggleGroup>
			</div>
			<div className="flex h-10 items-center justify-between text-sm">
				<Label htmlFor="text-color">Text color</Label>
				<ColorWell id="text-color" value={color} onChange={setColor}/>
			</div>
			<div className="flex h-10 items-center justify-between text-sm">
				<Label htmlFor="text-fill">Label background</Label>
				<div className="flex items-center gap-3">
					{filled && <ColorWell aria-label="Label background color" value={fill} onChange={setFill}/>}
					<Switch id="text-fill" checked={filled} onCheckedChange={setFilled}/>
				</div>
			</div>
			{image && (
				<div className="checkerboard grid h-24 place-items-center rounded-2xl p-3">
					<img src={image} alt="Preview of your text" className="max-h-full max-w-full"/>
				</div>
			)}
			<Button variant="secondary" className="w-full" disabled={!image} onClick={place}>Place text</Button>
		</div>
	)
}

function ColorWell({value, onChange, ...props}) {
	return (
		<span className="relative size-8 overflow-hidden rounded-full border border-black/15 focus-within:ring-2 focus-within:ring-ring dark:border-white/20">
			<input
				type="color"
				value={value}
				onChange={(event) => onChange(event.target.value)}
				className="absolute -inset-2 size-12 cursor-pointer border-0 p-0"
				{...props}
			/>
		</span>
	)
}

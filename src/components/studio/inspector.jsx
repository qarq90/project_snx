"use client"

import {useRef, useState} from "react"
import {ImagePlus, LoaderCircle, Sparkles, Trash2, Upload} from "lucide-react"
import {toast} from "sonner"
import ColorPicker from "@/components/studio/color-picker"
import TextComposer from "@/components/studio/text-composer"
import {Button} from "@/components/ui/button"
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@/components/ui/dialog"
import {Label} from "@/components/ui/label"
import {Switch} from "@/components/ui/switch"
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs"
import {Textarea} from "@/components/ui/textarea"
import {ToggleGroup, ToggleGroupItem} from "@/components/ui/toggle-group"
import sampleBackgrounds from "@/constants/bgSampleImages.json"
import {SIZES} from "@/lib/garments"
import {toDecalTexture} from "@/lib/image"
import {request} from "@/lib/request"
import useStudio from "@/states/studio"

export default function Inspector({onNeedAuth}) {
	return (
		<Tabs defaultValue="style" className="flex min-h-0 flex-1 flex-col">
			<TabsList className="mx-4 grid shrink-0 grid-cols-3">
				<TabsTrigger value="style" data-tour="tab-style">Style</TabsTrigger>
				<TabsTrigger value="graphics" data-tour="tab-graphics">Graphics</TabsTrigger>
				<TabsTrigger value="scene" data-tour="tab-scene">Scene</TabsTrigger>
			</TabsList>
			<div className="mt-4 min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
				<TabsContent value="style" className="mt-0 space-y-6 p-0.5"><StylePanel/></TabsContent>
				<TabsContent value="graphics" className="mt-0 space-y-6 p-0.5"><GraphicsPanel onNeedAuth={onNeedAuth}/></TabsContent>
				<TabsContent value="scene" className="mt-0 space-y-6 p-0.5"><ScenePanel/></TabsContent>
			</div>
		</Tabs>
	)
}

function StylePanel() {
	const {modelColor, sizeType, edit} = useStudio()
	return (
		<>
			<ColorPicker label="Garment color" value={modelColor} onChange={(color) => edit({modelColor: color})}/>
			<div>
				<h3 className="text-sm font-semibold">Size</h3>
				<ToggleGroup
					type="single"
					aria-label="Size"
					value={sizeType}
					onValueChange={(value) => value && edit({sizeType: value})}
					className="mt-3 grid grid-cols-4"
				>
					{SIZES.map((size) => <ToggleGroupItem key={size.id} value={size.id} aria-label={size.name}>{size.label}</ToggleGroupItem>)}
				</ToggleGroup>
			</div>
		</>
	)
}

function GraphicsPanel({onNeedAuth}) {
	const {decals, removeDecal, startDecal} = useStudio()
	const inputRef = useRef(null)
	const [aiOpen, setAiOpen] = useState(false)

	const upload = async (event) => {
		const [file] = event.target.files
		event.target.value = ""
		if (!file) return
		try {
			startDecal(await toDecalTexture(file), file.name)
		} catch (error) {
			toast.error(error.message)
		}
	}

	return (
		<>
			<div className="grid grid-cols-2 gap-2">
				<Button variant="secondary" onClick={() => inputRef.current.click()}><ImagePlus/> Add image</Button>
				<Button variant="secondary" onClick={() => setAiOpen(true)}><Sparkles/> Use AI</Button>
				<input ref={inputRef} type="file" accept="image/*" hidden onChange={upload}/>
			</div>

			{decals.length > 0 && (
				<div>
					<h3 className="text-sm font-semibold">On this design</h3>
					<ul className="mt-2 divide-y">
						{decals.map((decal) => (
							<li key={decal.key} className="flex items-center gap-3 py-2">
								<img src={decal.texture} alt="" className="checkerboard size-10 rounded-lg object-contain"/>
								<span className="min-w-0 flex-1 truncate text-sm">{decal.textureName || "Image"}</span>
								<Button variant="ghost" size="icon" aria-label={`Remove ${decal.textureName || "image"}`} onClick={() => removeDecal(decal.key)}>
									<Trash2/>
								</Button>
							</li>
						))}
					</ul>
				</div>
			)}

			<TextComposer/>
			<GenerateDialog open={aiOpen} onOpenChange={setAiOpen} onNeedAuth={onNeedAuth}/>
		</>
	)
}

function GenerateDialog({open, onOpenChange, onNeedAuth}) {
	const startDecal = useStudio((state) => state.startDecal)
	const [busy, setBusy] = useState(false)

	const generate = async (event) => {
		event.preventDefault()
		const prompt = new FormData(event.currentTarget).get("prompt")
		setBusy(true)
		try {
			const {image} = await request("/api/generate-image", {method: "POST", body: {prompt}})
			startDecal(await toDecalTexture(image), prompt)
			onOpenChange(false)
		} catch (error) {
			if (error.status === 401) {
				onOpenChange(false)
				onNeedAuth()
			} else toast.error(error.message)
		} finally {
			setBusy(false)
		}
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<form onSubmit={generate} className="space-y-4">
					<DialogHeader>
						<DialogTitle>Create an image with AI</DialogTitle>
						<DialogDescription>Describe the picture, then place it on your design.</DialogDescription>
					</DialogHeader>
					<Textarea name="prompt" aria-label="Describe the picture" rows={3} maxLength={500} placeholder="A koi fish in Japanese ink style" required/>
					<DialogFooter>
						<Button type="submit" disabled={busy}>
							{busy && <LoaderCircle className="animate-spin"/>}
							{busy ? "Creating" : "Create image"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	)
}

function ScenePanel() {
	const {background, backgroundColor, backgroundImage, spin, spotlight, shapes, edit, view} = useStudio()
	const inputRef = useRef(null)

	const upload = (event) => {
		const [file] = event.target.files
		event.target.value = ""
		if (file) view({backgroundImage: {name: "custom", url: URL.createObjectURL(file)}})
	}

	const changeBackground = (value) => {
		if (!value) return
		const [first] = sampleBackgrounds
		view({background: value, ...(value === "image" && !backgroundImage && {backgroundImage: {name: first.name, url: first.path}})})
	}

	return (
		<>
			<div>
				<h3 className="text-sm font-semibold">Background</h3>
				<ToggleGroup type="single" aria-label="Background" value={background} onValueChange={changeBackground} className="mt-3 grid grid-cols-3">
					<ToggleGroupItem value="color">Color</ToggleGroupItem>
					<ToggleGroupItem value="image">Photo</ToggleGroupItem>
					<ToggleGroupItem value="transparent">None</ToggleGroupItem>
				</ToggleGroup>
			</div>
			{background === "color" && (
				<ColorPicker label="Background color" value={backgroundColor} onChange={(color) => edit({backgroundColor: color})}/>
			)}
			{background === "image" && (
				<div className="grid grid-cols-4 gap-2">
					{sampleBackgrounds.map((image) => (
						<button
							key={image.name}
							type="button"
							aria-label={`Photo by ${image.author.name}`}
							title={`Photo by ${image.author.name}`}
							aria-pressed={backgroundImage?.name === image.name}
							onClick={() => view({backgroundImage: {name: image.name, url: image.path}})}
							className="aspect-square overflow-hidden rounded-2xl ring-offset-2 ring-offset-card transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-primary"
						>
							<img src={image.path} alt="" className="size-full object-cover"/>
						</button>
					))}
					<button
						type="button"
						aria-label="Upload a photo"
						onClick={() => inputRef.current.click()}
						className="grid aspect-square place-items-center rounded-2xl bg-secondary transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
					>
						<Upload className="size-5"/>
					</button>
					<input ref={inputRef} type="file" accept="image/*" hidden onChange={upload}/>
				</div>
			)}
			<div className="divide-y">
				<SettingRow label="Spin the model" checked={spin} onChange={(value) => view({spin: value})}/>
				<SettingRow label="Spotlight" checked={spotlight} onChange={(value) => view({spotlight: value})}/>
				<SettingRow label="Floating shapes" checked={shapes} onChange={(value) => view({shapes: value})}/>
			</div>
		</>
	)
}

function SettingRow({label, checked, onChange}) {
	const id = `setting-${label.toLowerCase().replaceAll(" ", "-")}`
	return (
		<div className="flex h-14 items-center justify-between">
			<Label htmlFor={id} className="text-[15px] font-normal">{label}</Label>
			<Switch id={id} checked={checked} onCheckedChange={onChange}/>
		</div>
	)
}

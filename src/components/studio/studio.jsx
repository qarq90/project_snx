"use client"

import dynamic from "next/dynamic"
import {useEffect, useLayoutEffect, useRef, useState} from "react"
import {Box, ChevronDown, Ellipsis, ImageDown, LoaderCircle, Minus, Pencil, Plus, RotateCcw, RotateCw, ShoppingBag, X} from "lucide-react"
import {toast} from "sonner"
import Field from "@/components/app/field"
import AuthForm from "@/components/auth/auth-form"
import Inspector from "@/components/studio/inspector"
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {Button} from "@/components/ui/button"
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from "@/components/ui/dialog"
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger} from "@/components/ui/dropdown-menu"
import {useIsDesktop} from "@/hooks/use-media-query"
import {formatPrice, getGarment, getUnitPrice} from "@/lib/garments"
import {download} from "@/lib/image"
import {request} from "@/lib/request"
import {cn} from "@/lib/utils"
import useSession from "@/states/session"
import useStudio from "@/states/studio"

const Stage = dynamic(() => import("@/components/studio/stage"), {ssr: false})

const INTERACTIVE = "input, textarea, select, [role=tablist], [role=radiogroup], [role=group], [role=toolbar], [role=menu], [role=dialog], [role=alertdialog]"

export default function Studio({type, design}) {
	const garment = getGarment(type)
	const isDesktop = useIsDesktop()
	const user = useSession((state) => state.user)
	const {id, name, dirty, decals, background, backgroundColor, pendingDecal, stage} = useStudio()
	const [ready, setReady] = useState(false)
	const [dialog, setDialog] = useState(null) // "details" | "auth" | "reset"
	const [afterSave, setAfterSave] = useState(null) // "cart" when saving on the way to the cart
	const [busy, setBusy] = useState(false)
	const [collapsed, setCollapsed] = useState(false)
	const panelRef = useRef(null)
	const [panelHeight, setPanelHeight] = useState(0)

	useLayoutEffect(() => {
		useStudio.getState().open(design)
		setReady(true)
	}, []) // the page remounts this with a new key for a different design

	useLayoutEffect(() => {
		const observer = new ResizeObserver(([entry]) => setPanelHeight(entry.target.offsetHeight))
		observer.observe(panelRef.current)
		return () => observer.disconnect()
	}, [])

	useDragToRotate()
	useShortcuts()

	useEffect(() => {
		if (!dirty) return
		const warn = (event) => event.preventDefault()
		window.addEventListener("beforeunload", warn)
		return () => window.removeEventListener("beforeunload", warn)
	}, [dirty])

	const insets = isDesktop ? {top: 72, right: 372, bottom: 72} : {top: 72, right: 0, bottom: panelHeight + 72}

	const addToCart = async () => {
		await request("/api/cart", {method: "POST", body: {modelId: useStudio.getState().id}})
		toast.success("Added to cart")
	}

	const saveDesign = async (details = {}) => {
		const state = {...useStudio.getState(), ...details}
		const {model} = await request("/api/models", {
			method: "POST",
			body: {
				id: state.id,
				name: state.name,
				desc: state.desc,
				modelType: type,
				modelColor: state.modelColor,
				backgroundColor: state.backgroundColor,
				sizeType: state.sizeType,
				decalsData: state.decals,
				snapshot: state.stage.capture(),
			},
		})
		state.markSaved(model)
	}

	const run = async (action) => {
		setBusy(true)
		try {
			await action()
			return true
		} catch (error) {
			if (error.status === 401) setDialog("auth")
			else toast.error(error.message)
			return false
		} finally {
			setBusy(false)
		}
	}

	// Saves (asking for a name the first time), then optionally carries on to the cart.
	const save = (then = null) => {
		setAfterSave(then)
		if (!user) return setDialog("auth")
		const state = useStudio.getState()
		if (!state.id) return setDialog("details")
		run(async () => {
			if (state.dirty) await saveDesign()
			if (then === "cart") await addToCart()
			else toast.success("Design saved")
		})
	}

	const submitDetails = async (event) => {
		event.preventDefault()
		const details = Object.fromEntries(new FormData(event.currentTarget))
		await run(async () => {
			await saveDesign(details)
			setDialog(null)
			if (afterSave === "cart") await addToCart()
			else toast.success("Design saved")
		})
	}

	const exportPng = () => {
		download(stage.capture({size: 1600, type: "image/png"}), `${name || garment.name}.png`)
	}

	const exportGlb = () =>
		run(async () => {
			const url = URL.createObjectURL(await stage.exportGlb())
			download(url, `${name || garment.name}.glb`)
			setTimeout(() => URL.revokeObjectURL(url), 10_000)
		})

	const canvasStyle = background === "color" ? {backgroundColor} : undefined

	return (
		<main className="fixed inset-0 overflow-hidden">
			<h1 className="sr-only">{garment.name} studio</h1>
			<div
				data-stage
				data-tour="stage"
				className={cn("absolute inset-0", background !== "color" && "checkerboard", pendingDecal ? "cursor-crosshair" : "cursor-grab active:cursor-grabbing")}
				style={canvasStyle}
			>
				{ready && <Stage garment={garment} insets={insets}/>}
			</div>

			<div
				className="pointer-events-none absolute left-0 flex justify-center px-3"
				style={{right: insets.right, bottom: isDesktop ? 16 : panelHeight + 24}}
			>
				{pendingDecal ? <PlacementBar garment={garment}/> : <RotateBar/>}
			</div>

			<section
				ref={panelRef}
				aria-label="Design tools"
				className={cn(
					"material absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-col overflow-hidden rounded-[1.75rem]",
					"lg:inset-x-auto lg:right-3 lg:top-[4.5rem] lg:bottom-3 lg:h-auto lg:w-[22rem]",
					collapsed ? "h-auto" : "h-[46dvh]"
				)}
			>
				<div className="flex items-center gap-2 px-4 pb-3 pt-3.5">
					<div className="min-w-0 flex-1">
						<p className="truncate font-semibold leading-tight">{name || `New ${garment.name.toLowerCase()}`}</p>
						<p className="text-sm text-muted-foreground" aria-live="polite">
							{formatPrice(getUnitPrice(type, decals.length))}
							{dirty && ", not saved"}
						</p>
					</div>
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="secondary" size="icon" aria-label="More options" data-tour="more"><Ellipsis/></Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end" className="w-52">
							<DropdownMenuItem disabled={!stage} onSelect={exportPng}><ImageDown/> Export image</DropdownMenuItem>
							<DropdownMenuItem disabled={!stage || busy} onSelect={exportGlb}><Box/> Export 3D file</DropdownMenuItem>
							<DropdownMenuSeparator/>
							{id && (
								<DropdownMenuItem onSelect={() => { setAfterSave(null); setDialog("details") }}><Pencil/> Rename</DropdownMenuItem>
							)}
							<DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setDialog("reset")}>
								<RotateCcw/> Start over
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
					<Button
						variant="secondary"
						size="icon"
						className="lg:hidden"
						aria-expanded={!collapsed}
						aria-label={collapsed ? "Show design tools" : "Hide design tools"}
						onClick={() => setCollapsed(!collapsed)}
					>
						<ChevronDown className={cn("transition-transform", collapsed && "rotate-180")}/>
					</Button>
				</div>

				<div className={cn("flex min-h-0 flex-1 flex-col", collapsed && "hidden lg:flex")}>
					<Inspector onNeedAuth={() => setDialog("auth")}/>
				</div>

				<div className="grid grid-cols-[1fr_1.6fr] gap-2 border-t border-foreground/10 p-3">
					<Button variant="secondary" data-tour="save" disabled={busy || !stage || (!dirty && !!id)} onClick={() => save()}>
						{busy && <LoaderCircle className="animate-spin"/>} Save
					</Button>
					<Button data-tour="add-to-cart" disabled={busy || !stage} onClick={() => save("cart")}>
						<ShoppingBag/> Add to cart
					</Button>
				</div>
			</section>

			<Dialog open={dialog === "details"} onOpenChange={(open) => !open && setDialog(null)}>
				<DialogContent>
					<form onSubmit={submitDetails} className="space-y-4">
						<DialogHeader>
							<DialogTitle>{name ? "Rename design" : "Save design"}</DialogTitle>
							<DialogDescription>Saved designs also appear on the Trending page with your name.</DialogDescription>
						</DialogHeader>
						<Field label="Name" name="name" defaultValue={name} maxLength={60} required/>
						<Field label="Description (optional)" name="desc" defaultValue={useStudio.getState().desc} maxLength={300}/>
						<DialogFooter>
							<Button type="submit" disabled={busy}>
								{busy && <LoaderCircle className="animate-spin"/>}
								{afterSave === "cart" ? "Save and add to cart" : "Save"}
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>

			<Dialog open={dialog === "auth"} onOpenChange={(open) => !open && setDialog(null)}>
				<DialogContent className="max-h-[90dvh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Sign in to continue</DialogTitle>
						<DialogDescription>Your design stays right here while you do.</DialogDescription>
					</DialogHeader>
					<AuthForm onSuccess={() => setDialog(useStudio.getState().id ? null : "details")}/>
				</DialogContent>
			</Dialog>

			<AlertDialog open={dialog === "reset"} onOpenChange={(open) => !open && setDialog(null)}>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Start over?</AlertDialogTitle>
						<AlertDialogDescription>This clears the colors, graphics and size. A saved copy stays as it is until you save again.</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Keep editing</AlertDialogCancel>
						<AlertDialogAction onClick={() => useStudio.getState().resetDesign()}>Start over</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</main>
	)
}

function RotateBar() {
	const rotateBy = useStudio((state) => state.rotateBy)
	return (
		<div className="material pointer-events-auto flex items-center gap-1 rounded-full p-1 text-sm">
			<Button variant="ghost" size="icon" aria-label="Turn left" onClick={() => rotateBy(0, -90)}><RotateCcw/></Button>
			<span className="px-1 text-muted-foreground">Drag to turn</span>
			<Button variant="ghost" size="icon" aria-label="Turn right" onClick={() => rotateBy(0, 90)}><RotateCw/></Button>
		</div>
	)
}

function PlacementBar({garment}) {
	const {pendingDecal, resizeDecal, view} = useStudio()
	return (
		<div className="material pointer-events-auto flex items-center gap-1 rounded-full p-1 text-sm">
			<img src={pendingDecal.texture} alt="" className="checkerboard size-10 rounded-full object-contain p-1"/>
			<span className="px-2 font-medium" role="status">Click the {garment.name.toLowerCase()} to place</span>
			<Button variant="ghost" size="icon" aria-label="Make smaller" onClick={() => resizeDecal(-0.05)}><Minus/></Button>
			<Button variant="ghost" size="icon" aria-label="Make bigger" onClick={() => resizeDecal(0.05)}><Plus/></Button>
			<Button variant="ghost" size="icon" aria-label="Cancel" onClick={() => view({pendingDecal: null})}><X/></Button>
		</div>
	)
}

function useDragToRotate() {
	useEffect(() => {
		let last = null
		const down = (event) => {
			if (event.button !== 0 || !event.target.closest?.("[data-stage]") || useStudio.getState().pendingDecal) return
			last = {x: event.clientX, y: event.clientY}
		}
		const move = (event) => {
			if (!last) return
			useStudio.getState().rotateBy((event.clientY - last.y) * 0.4, (event.clientX - last.x) * 0.5)
			last = {x: event.clientX, y: event.clientY}
		}
		const up = () => {
			last = null
		}
		const wheel = (event) => {
			const {pendingDecal, resizeDecal} = useStudio.getState()
			if (pendingDecal && event.target.closest?.("[data-stage]")) resizeDecal(event.deltaY < 0 ? 0.02 : -0.02)
		}
		window.addEventListener("pointerdown", down)
		window.addEventListener("pointermove", move)
		window.addEventListener("pointerup", up)
		window.addEventListener("pointercancel", up)
		window.addEventListener("wheel", wheel, {passive: true})
		return () => {
			window.removeEventListener("pointerdown", down)
			window.removeEventListener("pointermove", move)
			window.removeEventListener("pointerup", up)
			window.removeEventListener("pointercancel", up)
			window.removeEventListener("wheel", wheel)
		}
	}, [])
}

function useShortcuts() {
	useEffect(() => {
		const onKeyDown = (event) => {
			if (event.metaKey || event.ctrlKey || event.altKey || event.target.closest?.(INTERACTIVE)) return
			const {pendingDecal, resizeDecal, rotateBy, view} = useStudio.getState()
			const actions = pendingDecal
				? {
					ArrowUp: () => resizeDecal(0.02),
					ArrowDown: () => resizeDecal(-0.02),
					Escape: () => view({pendingDecal: null}),
				}
				: {
					ArrowLeft: () => rotateBy(0, -90),
					ArrowRight: () => rotateBy(0, 90),
					ArrowUp: () => rotateBy(-90, 0),
					ArrowDown: () => rotateBy(90, 0),
					r: () => rotateBy(0, 90),
				}
			if (!actions[event.key]) return
			event.preventDefault()
			actions[event.key]()
		}
		document.addEventListener("keydown", onKeyDown)
		return () => document.removeEventListener("keydown", onKeyDown)
	}, [])
}

import {create} from "zustand"

export const DEFAULT_DECAL_SIZE = 0.3
const MIN_DECAL_SIZE = 0.05
const MAX_DECAL_SIZE = 1.2

const blankDesign = {
	id: null,
	name: "",
	desc: "",
	modelColor: "#ffffff",
	backgroundColor: "#008080",
	sizeType: "size_M",
	decals: [], // {key, texture, textureName, size, position, normal}, in the garment's own space
}

const blankScene = {
	background: "color", // "color" | "image" | "transparent"
	backgroundImage: null, // {name, url}
	spin: false,
	spotlight: false,
	shapes: false,
	rotation: {x: 0, y: 0}, // degrees
	pendingDecal: null, // {texture, name}, waiting to be placed
	decalSize: DEFAULT_DECAL_SIZE,
}

const clampSize = (size) => Math.min(MAX_DECAL_SIZE, Math.max(MIN_DECAL_SIZE, size))

const useStudio = create((set) => ({
	...blankDesign,
	...blankScene,
	dirty: false,
	stage: null, // {capture, exportGlb}, provided by the canvas

	open: (design) => set({...blankDesign, ...blankScene, ...design, dirty: false}),
	resetDesign: () =>
		set(({id, name, desc}) => ({...blankDesign, ...blankScene, id, name, desc, dirty: true})),
	markSaved: (saved) => set({...saved, dirty: false}),

	// Changes that are part of the saved design
	edit: (patch) => set({...patch, dirty: true}),
	removeDecal: (key) => set((state) => ({decals: state.decals.filter((decal) => decal.key !== key), dirty: true})),
	placeDecal: (position, normal) =>
		set(({pendingDecal, decals, decalSize}) => {
			if (!pendingDecal) return {}
			const decal = {
				key: crypto.randomUUID(),
				texture: pendingDecal.texture,
				textureName: pendingDecal.name,
				size: decalSize,
				position,
				normal,
			}
			return {decals: [...decals, decal], pendingDecal: null, decalSize: DEFAULT_DECAL_SIZE, dirty: true}
		}),

	// Changes that only affect the current view
	view: (patch) => set(patch),
	startDecal: (texture, name, size = DEFAULT_DECAL_SIZE) =>
		set({pendingDecal: {texture, name}, decalSize: size, spin: false}),
	resizeDecal: (delta) => set((state) => ({decalSize: clampSize(state.decalSize + delta)})),
	rotateBy: (x, y) => set(({rotation}) => ({rotation: {x: rotation.x + x, y: rotation.y + y}})),
}))

export default useStudio

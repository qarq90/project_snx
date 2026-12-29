"use client"

import {useProgress} from "@react-three/drei"
import {Canvas, useFrame, useThree} from "@react-three/fiber"
import {Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState} from "react"
import * as THREE from "three"
import Decal, {useDecalTexture} from "@/components/studio/decal"
import GarmentModel, {StudioLights, useGarmentParts} from "@/components/studio/garment-model"
import {changeDimensions} from "@/helpers/math"
import {SIZES} from "@/lib/garments"
import useStudio from "@/states/studio"

const FOV = 50
const FRAME = 1.4 // world units that must stay visible around the garment
const distanceFor = (height) => height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2))

export default function Stage({garment, insets}) {
	return (
		<StageBoundary>
			<Canvas flat shadows="variance" frameloop="demand" dpr={[1, 2]} camera={{fov: FOV, position: [0, 0, 3]}} style={{touchAction: "none"}}>
				<Framing insets={insets}/>
				<Background/>
				<Lights/>
				<Suspense fallback={null}>
					<Model garment={garment}/>
				</Suspense>
			</Canvas>
			<LoadingBadge/>
		</StageBoundary>
	)
}

// Centres the garment in the part of the canvas that isn't covered by panels.
function Framing({insets}) {
	const {camera, size, invalidate} = useThree()
	useLayoutEffect(() => {
		const {width, height} = size
		const freeWidth = Math.max(120, width - insets.right)
		const freeHeight = Math.max(120, height - insets.top - insets.bottom)
		camera.position.z = distanceFor((FRAME * height) / Math.min(freeWidth, freeHeight))
		camera.setViewOffset(width, height, insets.right / 2, (insets.bottom - insets.top) / 2, width, height)
		invalidate()
	}, [camera, size, invalidate, insets.top, insets.right, insets.bottom])
	return null
}

const coverTexture = (texture, aspect) => {
	const imageAspect = texture.image.width / texture.image.height
	const x = Math.min(1, aspect / imageAspect)
	const y = Math.min(1, imageAspect / aspect)
	texture.repeat.set(x, y)
	texture.offset.set((1 - x) / 2, (1 - y) / 2)
}

function Background() {
	const {scene, size, invalidate} = useThree()
	const {background, backgroundColor, backgroundImage, shapes} = useStudio()
	const texture = useDecalTexture(background === "image" ? backgroundImage?.url : null)

	useEffect(() => {
		if (background === "transparent") scene.background = null
		else if (background === "image" && texture) {
			coverTexture(texture, size.width / size.height)
			scene.background = texture
		} else scene.background = new THREE.Color(backgroundColor)
		invalidate()
	}, [scene, size, background, backgroundColor, texture, invalidate])

	return (
		<>
			{background !== "transparent" && (
				<mesh position={[0, 0, -0.75]} receiveShadow raycast={() => null}>
					<planeGeometry args={[12, 12]}/>
					<shadowMaterial opacity={0.16}/>
				</mesh>
			)}
			{shapes && <Shapes/>}
		</>
	)
}

function Shapes() {
	const items = [
		{position: [0.72, 0.52, -0.25], color: "#ffb340", geometry: <torusGeometry args={[0.1, 0.045, 24, 48]}/>},
		{position: [-0.74, 0.46, -0.2], color: "#ff5c7a", geometry: <icosahedronGeometry args={[0.13]}/>},
		{position: [0.74, -0.42, -0.2], color: "#5e8bff", geometry: <capsuleGeometry args={[0.065, 0.16, 12, 24]}/>},
		{position: [-0.7, -0.46, -0.15], color: "#42c98a", geometry: <boxGeometry args={[0.17, 0.17, 0.17]}/>},
	]
	return items.map(({position, color, geometry}) => (
		<mesh key={color} position={position} rotation={[0.5, 0.6, 0.4]} castShadow raycast={() => null}>
			{geometry}
			<meshStandardMaterial color={color} roughness={0.4}/>
		</mesh>
	))
}

const Lights = () => <StudioLights spotlight={useStudio((state) => state.spotlight)}/>

function Model({garment}) {
	const parts = useGarmentParts(garment)
	const spinRef = useRef()
	const turnRef = useRef()
	const {gl, scene, camera, invalidate} = useThree()
	const {modelColor, sizeType, decals, spin, rotation, pendingDecal, placeDecal, view} = useStudio()
	const [hover, setHover] = useState(null)
	const sizeScale = SIZES.find((size) => size.id === sizeType)?.scale ?? 1

	useEffect(() => {
		if (!spin && spinRef.current) spinRef.current.rotation.y = 0
		invalidate()
	}, [spin, rotation, invalidate])

	useEffect(() => {
		if (!pendingDecal) setHover(null)
	}, [pendingDecal])

	useFrame((_, delta) => {
		const step = Math.min(delta, 0.05) // the first frame after idling reports a huge delta
		const turn = turnRef.current.rotation
		let moving = false
		for (const axis of ["x", "y"]) {
			const target = THREE.MathUtils.degToRad(rotation[axis])
			if (Math.abs(target - turn[axis]) > 0.001) {
				turn[axis] = THREE.MathUtils.damp(turn[axis], target, 12, step)
				moving = true
			} else turn[axis] = target
		}
		if (spin) spinRef.current.rotation.y += step * 0.9
		if (moving || spin) invalidate()
	})

	// Lets the toolbar take pictures and export files.
	useEffect(() => {
		const capture = ({size = 800, type = "image/webp"} = {}) => {
			const previousSize = gl.getSize(new THREE.Vector2())
			const previousRatio = gl.getPixelRatio()
			const previous = {z: camera.position.z, aspect: camera.aspect, view: camera.view && {...camera.view}}

			camera.clearViewOffset()
			camera.aspect = 1
			camera.position.z = distanceFor(FRAME)
			camera.updateProjectionMatrix()
			if (scene.background?.isTexture) coverTexture(scene.background, 1)
			gl.setPixelRatio(1)
			gl.setSize(size, size, false)
			gl.render(scene, camera)
			const image = gl.domElement.toDataURL(type, 0.9)

			gl.setPixelRatio(previousRatio)
			gl.setSize(previousSize.x, previousSize.y, false)
			if (scene.background?.isTexture) coverTexture(scene.background, previous.aspect)
			camera.position.z = previous.z
			camera.aspect = previous.aspect
			camera.view = previous.view
			camera.updateProjectionMatrix()
			gl.render(scene, camera)
			return image
		}

		const exportGlb = async () => {
			const {GLTFExporter} = await import("three/addons/exporters/GLTFExporter.js")
			const buffer = await new GLTFExporter().parseAsync(turnRef.current, {binary: true})
			return new Blob([buffer], {type: "model/gltf-binary"})
		}

		view({stage: {capture, exportGlb}})
		return () => view({stage: null})
	}, [gl, scene, camera, view])

	// World-space position and normal of the point under the cursor.
	const readHit = (event) => ({
		point: event.point.clone(),
		normal: event.face.normal.clone().transformDirection(event.object.matrixWorld),
	})

	const handlers = pendingDecal
		? {
			onPointerMove: (event) => {
				event.stopPropagation()
				setHover(readHit(event))
			},
			onPointerOut: () => setHover(null),
			onPointerUp: (event) => {
				event.stopPropagation()
				const {point, normal} = readHit(event)
				const group = turnRef.current
				const position = group.worldToLocal(point)
				normal.transformDirection(group.matrixWorld.clone().invert())
				placeDecal({x: position.x, y: position.y, z: position.z}, {x: normal.x, y: normal.y, z: normal.z})
			},
		}
		: {}

	return (
		<>
			<group ref={spinRef}>
				<group ref={turnRef} scale={sizeScale} name={garment.name}>
					<GarmentModel parts={parts} garment={garment} color={modelColor} {...handlers}>
						{decals.map((decal, index) => (
							<Decal key={decal.key} decal={decal} parts={parts} scale={garment.scale} order={index}/>
						))}
					</GarmentModel>
				</group>
			</group>
			{pendingDecal && <DecalGhost hover={hover} scale={sizeScale}/>}
		</>
	)
}

// Follows the cursor so you can see where the decal will land.
function DecalGhost({hover, scale}) {
	const {pendingDecal, decalSize} = useStudio()
	const texture = useDecalTexture(pendingDecal.texture)
	const quaternion = useMemo(() => {
		const helper = new THREE.Object3D()
		if (hover) helper.lookAt(hover.normal)
		return helper.quaternion
	}, [hover])

	if (!texture || !hover) return null
	const [width, height] = changeDimensions(texture.image.width, texture.image.height, decalSize * scale)
	return (
		<mesh position={hover.point} quaternion={quaternion} scale={[width, height, 1]} renderOrder={1000} raycast={() => null}>
			<planeGeometry/>
			<meshBasicMaterial map={texture} transparent opacity={0.85} depthTest={false}/>
		</mesh>
	)
}

function LoadingBadge() {
	const {active, progress} = useProgress()
	if (!active) return null
	return (
		<div role="status" className="material pointer-events-none absolute left-1/2 top-1/3 -translate-x-1/2 rounded-full px-5 py-2.5 text-sm font-medium">
			Loading model, {Math.round(progress)}%
		</div>
	)
}

class StageBoundary extends Component {
	state = {failed: false}
	static getDerivedStateFromError = () => ({failed: true})
	componentDidCatch(error) {
		console.error(error)
	}
	render() {
		if (!this.state.failed) return this.props.children
		return (
			<div className="grid h-full place-items-center p-8 text-center">
				<div className="material rounded-3xl p-6">
					<p className="font-semibold">The 3D view couldn&apos;t start</p>
					<p className="mt-1 text-sm text-muted-foreground">Reload the page, or check that your browser has WebGL turned on.</p>
				</div>
			</div>
		)
	}
}

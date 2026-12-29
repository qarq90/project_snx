"use client"

import {Canvas, useFrame} from "@react-three/fiber"
import {Component, Suspense, useEffect, useRef, useState} from "react"
import * as THREE from "three"
import GarmentModel, {StudioLights, useGarmentParts} from "@/components/studio/garment-model"
import {useMediaQuery} from "@/hooks/use-media-query"
import {GARMENTS} from "@/lib/garments"

export default function HeroModel({color, onReady}) {
	const ref = useRef(null)
	const [visible, setVisible] = useState(true)
	const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")

	// Stop rendering once the hero is scrolled away.
	useEffect(() => {
		const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
		observer.observe(ref.current)
		return () => observer.disconnect()
	}, [])

	return (
		<div ref={ref} className="absolute inset-0" aria-hidden>
			<SilentBoundary>
				<Canvas flat dpr={[1, 2]} camera={{fov: 30, position: [0, 0, 2.61]}} frameloop={!visible ? "never" : reducedMotion ? "demand" : "always"}>
					<StudioLights/>
					<Suspense fallback={null}>
						<Shirt color={color} still={reducedMotion} onReady={onReady}/>
					</Suspense>
				</Canvas>
			</SilentBoundary>
		</div>
	)
}

function Shirt({color, still, onReady}) {
	const ref = useRef(null)
	const parts = useGarmentParts(GARMENTS.shirt)

	useEffect(() => {
		onReady()
	}, []) // eslint-disable-line react-hooks/exhaustive-deps

	useFrame(({clock, pointer}, delta) => {
		if (still) return
		const target = Math.sin(clock.elapsedTime * 0.5) * 0.45 + pointer.x * 0.4
		ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, target, 4, Math.min(delta, 0.05))
	})

	return (
		<group ref={ref}>
			<GarmentModel parts={parts} garment={GARMENTS.shirt} color={color}/>
		</group>
	)
}

// The still image stays in place if 3D isn't available.
class SilentBoundary extends Component {
	state = {failed: false}
	static getDerivedStateFromError = () => ({failed: true})
	render() {
		return this.state.failed ? null : this.props.children
	}
}

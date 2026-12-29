"use client"

import {useGLTF} from "@react-three/drei"
import {useMemo} from "react"
import * as THREE from "three"

// Loads a garment and works out how to centre it, whatever origin its file uses.
export function useGarmentParts(garment) {
	const {scene} = useGLTF(garment.url)
	return useMemo(() => {
		const geometries = []
		const bounds = new THREE.Box3()
		scene.traverse((node) => {
			if (!node.isMesh) return
			node.geometry.computeBoundingBox()
			bounds.union(node.geometry.boundingBox)
			geometries.push(node.geometry)
		})
		const offset = bounds.getCenter(new THREE.Vector3()).multiplyScalar(-garment.scale)
		return {geometries, offset}
	}, [scene, garment.scale])
}

export default function GarmentModel({parts, garment, color, children, ...handlers}) {
	return (
		<>
			<group position={parts.offset} scale={garment.scale} {...handlers}>
				{parts.geometries.map((geometry) => (
					<mesh key={geometry.uuid} geometry={geometry} castShadow>
						<meshStandardMaterial color={color} roughness={0.85} side={THREE.DoubleSide}/>
					</mesh>
				))}
			</group>
			{children}
		</>
	)
}

const softShadow = {"shadow-mapSize": [1024, 1024], "shadow-radius": 14, "shadow-blurSamples": 20}

export function StudioLights({spotlight = false}) {
	return (
		<>
			<hemisphereLight args={["#ffffff", "#b9b9c4", spotlight ? 0.5 : 1.45]}/>
			{spotlight ? (
				<spotLight position={[1.2, 1.6, 2.6]} angle={0.42} penumbra={0.7} intensity={34} castShadow {...softShadow}/>
			) : (
				<directionalLight position={[1.4, 1.8, 2.6]} intensity={1.7} castShadow {...softShadow}>
					<orthographicCamera attach="shadow-camera" args={[-1.3, 1.3, 1.3, -1.3, 0.1, 8]}/>
				</directionalLight>
			)}
		</>
	)
}

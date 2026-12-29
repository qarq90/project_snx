"use client"

import {useThree} from "@react-three/fiber"
import {useEffect, useMemo, useState} from "react"
import * as THREE from "three"
import {DecalGeometry} from "three/addons/geometries/DecalGeometry.js"
import {changeDimensions} from "@/helpers/math"

const DEPTH = 0.3

export function useDecalTexture(source) {
	const [texture, setTexture] = useState(null)
	const invalidate = useThree((state) => state.invalidate)

	useEffect(() => {
		if (!source) return setTexture(null)
		let current = null
		let cancelled = false
		new THREE.TextureLoader().load(source, (loaded) => {
			if (cancelled) return loaded.dispose()
			loaded.colorSpace = THREE.SRGBColorSpace
			loaded.anisotropy = 16
			current = loaded
			setTexture(loaded)
			invalidate()
		})
		return () => {
			cancelled = true
			current?.dispose()
		}
	}, [source, invalidate])

	return texture
}

// Projects an image onto the garment. Everything is in the garment's own space, so a
// decal stays put however the model is turned, and lands in the same place after reloading.
export default function Decal({decal, parts, scale, order}) {
	const texture = useDecalTexture(decal.texture)

	const geometries = useMemo(() => {
		if (!texture) return []
		const position = new THREE.Vector3().copy(decal.position)
		const helper = new THREE.Object3D()
		helper.position.copy(position)
		helper.lookAt(position.clone().add(decal.normal))
		const [width, height] = changeDimensions(texture.image.width, texture.image.height, decal.size)
		const size = new THREE.Vector3(width, height, DEPTH)

		return parts.geometries.map((geometry) => {
			const target = new THREE.Mesh(geometry)
			target.matrixWorld.compose(parts.offset, new THREE.Quaternion(), new THREE.Vector3().setScalar(scale))
			return new DecalGeometry(target, position, helper.rotation, size)
		})
	}, [texture, decal, parts, scale])

	useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries])

	return geometries.map((geometry) => (
		<mesh key={geometry.uuid} geometry={geometry} renderOrder={order + 1} raycast={() => null}>
			<meshStandardMaterial
				map={texture}
				roughness={0.85}
				transparent
				depthWrite={false}
				polygonOffset
				polygonOffsetFactor={-10}
				polygonOffsetUnits={-10}
			/>
		</mesh>
	))
}

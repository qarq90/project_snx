"use client"

import {useCallback, useEffect, useRef, useState} from "react"
import {ChevronLeft, ChevronRight} from "lucide-react"
import {Button} from "@/components/ui/button"

/** A titled row of <li> cards that scrolls sideways, with arrows when it doesn't fit. */
export default function Shelf({title, className, titleClassName, children}) {
	const shelfRef = useRef(null)
	const [more, setMore] = useState({left: false, right: false})

	const update = useCallback(() => {
		const shelf = shelfRef.current
		if (!shelf) return
		const left = shelf.scrollLeft > 4
		const right = shelf.scrollLeft + shelf.clientWidth < shelf.scrollWidth - 4
		setMore((prev) => (prev.left === left && prev.right === right ? prev : {left, right}))
	}, [])

	useEffect(() => {
		update()
		const observer = new ResizeObserver(update)
		observer.observe(shelfRef.current)
		return () => observer.disconnect()
	}, [update])

	// Moves by as many whole cards as fit on screen.
	const move = (direction) => {
		const shelf = shelfRef.current
		const [first, second] = shelf.children
		if (!second) return
		const step = second.offsetLeft - first.offsetLeft
		const cards = Math.max(1, Math.floor(shelf.clientWidth / step))
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
		shelf.scrollBy({left: direction * cards * step, behavior: reduced ? "auto" : "smooth"})
	}

	const scrolls = more.left || more.right
	return (
		<section className={className}>
			<div className="flex min-h-10 items-center justify-between gap-4">
				<h2 className={titleClassName}>{title}</h2>
				{scrolls && (
					<div className="flex shrink-0 gap-2">
						<Button variant="secondary" size="icon" aria-label={`Previous: ${title}`} disabled={!more.left} onClick={() => move(-1)}>
							<ChevronLeft className="!size-5"/>
						</Button>
						<Button variant="secondary" size="icon" aria-label={`Next: ${title}`} disabled={!more.right} onClick={() => move(1)}>
							<ChevronRight className="!size-5"/>
						</Button>
					</div>
				)}
			</div>
			<ul
				ref={shelfRef}
				onScroll={update}
				className="shelf mt-5"
				data-more-left={more.left}
				data-more-right={more.right}
				tabIndex={scrolls ? 0 : undefined}
				aria-label={title}
			>
				{children}
			</ul>
		</section>
	)
}

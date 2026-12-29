"use client"

import Link from "next/link"
import {useRef, useState} from "react"
import {Minus, Plus, Trash2} from "lucide-react"
import {toast} from "sonner"
import {Button} from "@/components/ui/button"
import {formatPrice, getGarment} from "@/lib/garments"
import {request} from "@/lib/request"

export default function CartView({initialItems}) {
	const [items, setItems] = useState(initialItems)
	const latest = useRef({})
	const total = items.reduce((sum, item) => sum + item.price, 0)
	const count = items.reduce((sum, item) => sum + item.quantity, 0)

	const replace = (id, patch) =>
		setItems((current) => current.map((item) => (item.id === id ? {...item, ...patch} : item)))

	const setQuantity = async (item, quantity) => {
		const ticket = (latest.current[item.id] ?? 0) + 1
		latest.current[item.id] = ticket
		replace(item.id, {quantity, price: (item.price / item.quantity) * quantity})
		try {
			const data = await request(`/api/cart/${item.id}`, {method: "PATCH", body: {quantity}})
			// Quick taps overlap, so only the newest answer counts.
			if (latest.current[item.id] === ticket) replace(item.id, data.item)
		} catch (error) {
			if (latest.current[item.id] === ticket) replace(item.id, {quantity: item.quantity, price: item.price})
			toast.error(error.message)
		}
	}

	const remove = async (item) => {
		setItems((current) => current.filter(({id}) => id !== item.id))
		try {
			await request(`/api/cart/${item.id}`, {method: "DELETE"})
		} catch (error) {
			setItems((current) => [...current, item])
			toast.error(error.message)
		}
	}

	return (
		<main className="page">
			<h1 className="large-title">Cart</h1>
			{items.length === 0 ? (
				<div className="mt-8 rounded-3xl bg-card px-6 py-16 text-center">
					<h2 className="text-xl font-semibold">Your cart is empty</h2>
					<p className="mt-2 text-muted-foreground">Save a design in the studio, then add it here.</p>
					<Button asChild className="mt-6">
						<Link href="/create">Start a design</Link>
					</Button>
				</div>
			) : (
				<div className="mt-8 grid items-start gap-4 lg:grid-cols-[1fr_20rem]">
					<ul className="divide-y rounded-3xl bg-card">
						{items.map((item) => (
							<li key={item.id} className="flex gap-4 p-4">
								<img src={item.img} alt="" className="size-24 shrink-0 rounded-2xl bg-secondary object-cover sm:size-28"/>
								<div className="flex min-w-0 flex-1 flex-col">
									<div className="flex items-start justify-between gap-3">
										<div className="min-w-0">
											<h2 className="truncate font-semibold">{item.name}</h2>
											<p className="text-sm text-muted-foreground">{getGarment(item.type)?.name ?? item.type}</p>
										</div>
										<p className="font-semibold tabular-nums">{formatPrice(item.price)}</p>
									</div>
									<div className="mt-auto flex items-center justify-between">
										<div className="flex items-center rounded-full bg-secondary">
											<Button
												variant="ghost"
												size="icon"
												aria-label={`Remove one ${item.name}`}
												disabled={item.quantity <= 1}
												onClick={() => setQuantity(item, item.quantity - 1)}
											>
												<Minus/>
											</Button>
											<span className="w-6 text-center text-sm font-medium tabular-nums" aria-live="polite">{item.quantity}</span>
											<Button
												variant="ghost"
												size="icon"
												aria-label={`Add one ${item.name}`}
												disabled={item.quantity >= 99}
												onClick={() => setQuantity(item, item.quantity + 1)}
											>
												<Plus/>
											</Button>
										</div>
										<Button variant="ghost" size="icon" aria-label={`Delete ${item.name}`} onClick={() => remove(item)}>
											<Trash2/>
										</Button>
									</div>
								</div>
							</li>
						))}
					</ul>

					<aside className="rounded-3xl bg-card p-6 lg:sticky lg:top-28">
						<dl className="space-y-3">
							<div className="flex justify-between text-muted-foreground">
								<dt>Items</dt>
								<dd className="tabular-nums">{count}</dd>
							</div>
							<div className="flex items-baseline justify-between border-t pt-3">
								<dt className="font-semibold">Total</dt>
								<dd className="text-2xl font-bold tabular-nums tracking-tight">{formatPrice(total)}</dd>
							</div>
						</dl>
						<Button
							size="lg"
							className="mt-6 w-full"
							onClick={() => toast.info("Checkout isn't open yet", {description: "Your cart is saved, so you can come back to it."})}
						>
							Check out
						</Button>
					</aside>
				</div>
			)}
		</main>
	)
}

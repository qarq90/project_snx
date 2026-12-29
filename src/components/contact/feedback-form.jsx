"use client"

import {useState} from "react"
import {toast} from "sonner"
import Field from "@/components/app/field"
import {Button} from "@/components/ui/button"
import {Textarea} from "@/components/ui/textarea"
import {request} from "@/lib/request"

export default function FeedbackForm() {
	const [busy, setBusy] = useState(false)

	const submit = async (event) => {
		event.preventDefault()
		const form = event.currentTarget
		setBusy(true)
		try {
			await request("/api/feedback", {method: "POST", body: Object.fromEntries(new FormData(form))})
			form.reset()
			toast.success("Feedback sent", {description: "Thank you for taking the time."})
		} catch (error) {
			toast.error(error.message)
		} finally {
			setBusy(false)
		}
	}

	return (
		<form onSubmit={submit} className="mt-5 grid gap-4 rounded-3xl bg-card p-5 sm:grid-cols-2">
			<Field label="First name" name="firstName" autoComplete="given-name" maxLength={60} required/>
			<Field label="Last name" name="lastName" autoComplete="family-name" maxLength={60} required/>
			<Field label="Email" name="email" type="email" autoComplete="email" className="sm:col-span-2" required/>
			<Field label="Feedback" name="feedback" as={Textarea} rows={4} maxLength={4000} className="sm:col-span-2" required/>
			<div className="flex gap-2 sm:col-span-2">
				<Button type="submit" disabled={busy}>Send feedback</Button>
				<Button type="reset" variant="ghost" disabled={busy}>Clear</Button>
			</div>
		</form>
	)
}

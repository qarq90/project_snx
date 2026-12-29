"use client"

import {useState} from "react"
import {LoaderCircle} from "lucide-react"
import Field from "@/components/app/field"
import {Button} from "@/components/ui/button"
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs"
import {request} from "@/lib/request"
import useSession from "@/states/session"

export default function AuthForm({onSuccess}) {
	const setUser = useSession((state) => state.setUser)
	const [busy, setBusy] = useState(false)
	const [error, setError] = useState(null)

	const submit = (path) => async (event) => {
		event.preventDefault()
		const body = Object.fromEntries(new FormData(event.currentTarget))
		setBusy(true)
		setError(null)
		try {
			const {user} = await request(path, {method: "POST", body})
			setUser(user)
			onSuccess(user)
		} catch (failure) {
			setError(failure.message)
			setBusy(false)
		}
	}

	const email = <Field label="Email" name="email" type="email" autoComplete="email" required/>
	const footer = (label) => (
		<>
			{error && <p role="alert" className="text-sm text-destructive">{error}</p>}
			<Button type="submit" size="lg" className="w-full" disabled={busy}>
				{busy && <LoaderCircle className="animate-spin"/>}
				{label}
			</Button>
		</>
	)

	return (
		<Tabs defaultValue="login" onValueChange={() => setError(null)}>
			<TabsList className="grid w-full grid-cols-2">
				<TabsTrigger value="login">Sign in</TabsTrigger>
				<TabsTrigger value="signup">Create account</TabsTrigger>
			</TabsList>
			<TabsContent value="login" className="mt-6">
				<form onSubmit={submit("/api/auth/login")} className="space-y-4">
					{email}
					<Field label="Password" name="password" type="password" autoComplete="current-password" required/>
					{footer("Sign in")}
				</form>
			</TabsContent>
			<TabsContent value="signup" className="mt-6">
				<form onSubmit={submit("/api/auth/signup")} className="space-y-4">
					<Field label="Name" name="username" autoComplete="name" maxLength={60} required/>
					{email}
					<Field
						label="Phone number"
						name="phone"
						type="tel"
						inputMode="numeric"
						pattern="\d{10}"
						title="Enter a 10-digit phone number"
						autoComplete="tel-national"
						hint="10 digits, no spaces"
						required
					/>
					<Field
						label="Password"
						name="password"
						type="password"
						autoComplete="new-password"
						minLength={8}
						hint="At least 8 characters"
						required
					/>
					{footer("Create account")}
				</form>
			</TabsContent>
		</Tabs>
	)
}

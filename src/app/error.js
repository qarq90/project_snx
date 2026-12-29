"use client"

import {useEffect} from "react"
import {Button} from "@/components/ui/button"

export default function ErrorPage({error, reset}) {
	useEffect(() => console.error(error), [error])
	return (
		<main className="page flex min-h-dvh flex-col items-center justify-center text-center">
			<h1 className="large-title">This page didn&apos;t load</h1>
			<p className="mt-3 text-muted-foreground">Something went wrong on our side. Trying again usually helps.</p>
			<Button className="mt-8" onClick={reset}>Try again</Button>
		</main>
	)
}

import Link from "next/link"
import {Button} from "@/components/ui/button"

export default function NotFound() {
	return (
		<main className="page flex min-h-dvh flex-col items-center justify-center text-center">
			<h1 className="large-title">Page not found</h1>
			<p className="mt-3 text-muted-foreground">It may have been moved or deleted.</p>
			<Button asChild className="mt-8">
				<Link href="/">Go to home</Link>
			</Button>
		</main>
	)
}

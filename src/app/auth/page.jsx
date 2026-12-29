import Image from "next/image"
import Link from "next/link"
import {redirect} from "next/navigation"
import {ShirtMark} from "@/components/app/app-shell"
import AuthPanel from "@/components/auth/auth-panel"
import {getCurrentUser} from "@/lib/auth"

export const metadata = {title: "Sign in"}

// Only follow links back into this site.
const safePath = (path) => (typeof path === "string" && /^\/(?![/\\])/.test(path) && !path.startsWith("/auth") ? path : "/")

export default async function AuthPage({searchParams}) {
	const next = safePath((await searchParams).next)
	if (await getCurrentUser().catch(() => null)) redirect(next)

	return (
		<main className="grid min-h-dvh place-items-center p-4">
			<div className="grid w-full max-w-4xl overflow-hidden rounded-[2rem] border bg-card shadow-2xl shadow-black/10 md:grid-cols-2">
				<div className="relative hidden bg-[#007a7a] md:block">
					<Image src="/images/garments/shirt-white.webp" alt="" fill sizes="450px" className="object-contain p-8" priority/>
				</div>
				<div className="flex min-h-[37rem] flex-col p-6 sm:p-10">
					<Link href="/" className="flex items-center gap-2 self-start text-lg font-bold tracking-tight">
						<ShirtMark className="size-5 text-primary"/> SnX
					</Link>
					<h1 className="mb-6 mt-8 text-3xl font-bold tracking-tight">Welcome</h1>
					<AuthPanel next={next}/>
				</div>
			</div>
		</main>
	)
}

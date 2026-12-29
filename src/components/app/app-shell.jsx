"use client"

import Link from "next/link"
import {usePathname} from "next/navigation"
import {useTheme} from "next-themes"
import {useEffect, useState} from "react"
import {CircleHelp, Moon, Sun, UserRound} from "lucide-react"
import AccountSheet from "@/components/app/account-sheet"
import Footer from "@/components/app/footer"
import {Avatar, AvatarFallback} from "@/components/ui/avatar"
import {Button} from "@/components/ui/button"
import {isActivePath, NAV_LINKS} from "@/lib/nav"
import {startTour} from "@/lib/tour"
import {cn} from "@/lib/utils"
import useSession from "@/states/session"

export default function AppShell({children}) {
	const pathname = usePathname()
	const {user, status, load} = useSession()
	const [accountOpen, setAccountOpen] = useState(false)

	useEffect(() => {
		load()
	}, [load])

	const isAuth = pathname === "/auth"
	const isStudio = /^\/create\/(new|recent)\//.test(pathname)
	if (isAuth) return children

	return (
		<>
			<header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
				<div className="flex flex-1">
					<Link
						href="/"
						className="material pointer-events-auto flex h-12 items-center gap-2 rounded-full pl-4 pr-5 text-lg font-bold tracking-tight"
					>
						<ShirtMark className="size-5 text-primary"/>
						SnX
					</Link>
				</div>

				<nav aria-label="Main" className="material pointer-events-auto hidden h-12 items-center gap-1 rounded-full p-1 lg:flex">
					{NAV_LINKS.map(({title, path, tour}) => {
						const active = isActivePath(pathname, path)
						return (
							<Link
								key={path}
								href={path}
								data-tour={tour}
								aria-current={active ? "page" : undefined}
								className={cn(
									"flex h-full items-center rounded-full px-5 text-sm font-medium transition-colors",
									active ? "bg-foreground/10" : "text-foreground/75 hover:text-foreground"
								)}
							>
								{title}
							</Link>
						)
					})}
				</nav>

				<div className="flex flex-1 justify-end">
					<div className="material pointer-events-auto flex h-12 items-center gap-0.5 rounded-full p-1">
						<Button variant="ghost" size="icon" aria-label="Start guided tour" onClick={() => startTour(pathname)}>
							<CircleHelp/>
						</Button>
						<ThemeToggle/>
						{user ? (
							<button
								type="button"
								data-tour="account"
								aria-label="Open account"
								onClick={() => setAccountOpen(true)}
								className="rounded-full transition active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
							>
								<Avatar className="size-10">
									<AvatarFallback className="bg-primary text-sm font-semibold text-primary-foreground">
										{user.username.slice(0, 2).toUpperCase()}
									</AvatarFallback>
								</Avatar>
							</button>
						) : (
							<Button
								asChild
								variant="ghost"
								className={cn("px-3", status === "loading" && "pointer-events-none opacity-50")}
								data-tour="account"
							>
								<Link href={`/auth?next=${encodeURIComponent(pathname)}`}>
									<UserRound/>
									<span className="max-sm:sr-only">Sign in</span>
								</Link>
							</Button>
						)}
					</div>
				</div>
			</header>

			{children}

			{!isStudio && (
				<>
					<Footer/>
					<nav
						aria-label="Main"
						className="material fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto grid h-16 max-w-md grid-cols-5 rounded-full p-1 lg:hidden"
					>
						{NAV_LINKS.map(({title, path, icon: Icon, tour}) => {
							const active = isActivePath(pathname, path)
							return (
								<Link
									key={path}
									href={path}
									data-tour={tour}
									aria-current={active ? "page" : undefined}
									className={cn(
										"flex flex-col items-center justify-center gap-1 rounded-full text-[11px] font-medium transition-colors",
										active ? "bg-foreground/10 text-primary" : "text-foreground/75"
									)}
								>
									<Icon className="size-5" aria-hidden/>
									{title}
								</Link>
							)
						})}
					</nav>
				</>
			)}

			{user && <AccountSheet open={accountOpen} onOpenChange={setAccountOpen}/>}
		</>
	)
}

function ThemeToggle() {
	const {resolvedTheme, setTheme} = useTheme()
	return (
		<Button
			variant="ghost"
			size="icon"
			data-tour="theme"
			aria-label="Switch between light and dark"
			onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
		>
			<Sun className="hidden dark:block"/>
			<Moon className="dark:hidden"/>
		</Button>
	)
}

export function ShirtMark(props) {
	return (
		<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
			<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>
		</svg>
	)
}

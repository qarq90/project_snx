import {contactLinks} from "@/lib/content"

export default function Footer() {
	return (
		<footer className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-6 pb-28 pt-8 text-sm text-muted-foreground sm:flex-row lg:pb-10">
			<p>© {new Date().getFullYear()} SnX. All rights reserved.</p>
			<nav aria-label="Social and contact links" className="flex gap-1">
				{contactLinks.map(({title, link, icon: Icon}) => (
					<a
						key={title}
						href={link}
						aria-label={title}
						target={link.startsWith("http") ? "_blank" : undefined}
						rel="noreferrer"
						className="rounded-full p-2.5 transition-colors hover:bg-secondary hover:text-foreground"
					>
						<Icon className="size-[18px]"/>
					</a>
				))}
			</nav>
		</footer>
	)
}

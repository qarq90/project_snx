"use client"

import {useTheme} from "next-themes"
import {Toaster as Sonner} from "sonner"

export function Toaster(props) {
	const {resolvedTheme} = useTheme()
	return (
		<Sonner
			theme={resolvedTheme}
			position="top-center"
			offset={76}
			toastOptions={{
				classNames: {
					toast: "!rounded-2xl !border-border !bg-popover !font-sans !text-popover-foreground !shadow-xl",
					description: "!text-muted-foreground",
					actionButton: "!rounded-full !bg-primary !text-primary-foreground",
				},
			}}
			{...props}
		/>
	)
}

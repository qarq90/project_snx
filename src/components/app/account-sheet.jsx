"use client"

import {useRouter} from "next/navigation"
import {useState} from "react"
import {LogOut, Trash2} from "lucide-react"
import {toast} from "sonner"
import Field from "@/components/app/field"
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import {Avatar, AvatarFallback} from "@/components/ui/avatar"
import {Button, buttonVariants} from "@/components/ui/button"
import {Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle} from "@/components/ui/sheet"
import {request} from "@/lib/request"
import useSession from "@/states/session"

export default function AccountSheet({open, onOpenChange}) {
	const router = useRouter()
	const {user, setUser} = useSession()
	const [busy, setBusy] = useState(false)

	const run = async (action) => {
		setBusy(true)
		try {
			await action()
		} catch (error) {
			toast.error(error.message)
		} finally {
			setBusy(false)
		}
	}

	const save = (event) => {
		event.preventDefault()
		const body = Object.fromEntries(new FormData(event.currentTarget))
		run(async () => {
			const data = await request("/api/profile", {method: "PATCH", body})
			setUser(data.user)
			toast.success("Details saved")
		})
	}

	const leave = (path, method, message) =>
		run(async () => {
			await request(path, {method})
			onOpenChange(false)
			setUser(null)
			toast.success(message)
			router.replace("/")
			router.refresh()
		})

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent className="flex w-full flex-col gap-0 overflow-y-auto sm:inset-y-3 sm:right-3 sm:h-auto sm:rounded-3xl sm:border">
				<SheetHeader className="flex-row items-center gap-4 space-y-0 text-left">
					<Avatar className="size-16">
						<AvatarFallback className="bg-primary text-xl font-semibold text-primary-foreground">
							{user.username.slice(0, 2).toUpperCase()}
						</AvatarFallback>
					</Avatar>
					<div className="min-w-0">
						<SheetTitle className="truncate text-xl">{user.username}</SheetTitle>
						<SheetDescription className="truncate">{user.email}</SheetDescription>
					</div>
				</SheetHeader>

				<form onSubmit={save} className="mt-8 space-y-4">
					<Field label="Name" name="username" defaultValue={user.username} autoComplete="name" maxLength={60} required/>
					<Field
						label="Phone number"
						name="phone"
						type="tel"
						inputMode="numeric"
						pattern="\d{10}"
						title="Enter a 10-digit phone number"
						defaultValue={user.phone}
						autoComplete="tel-national"
						required
					/>
					<Button type="submit" className="w-full" disabled={busy}>Save details</Button>
				</form>

				<div className="mt-auto space-y-2 pt-10">
					<Button
						variant="secondary"
						className="w-full"
						disabled={busy}
						onClick={() => leave("/api/auth/logout", "POST", "Signed out")}
					>
						<LogOut/> Sign out
					</Button>
					<AlertDialog>
						<AlertDialogTrigger asChild>
							<Button variant="ghost" className="w-full text-destructive hover:text-destructive" disabled={busy}>
								<Trash2/> Delete account
							</Button>
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Delete your account?</AlertDialogTitle>
								<AlertDialogDescription>
									Your saved designs and cart will be deleted too. This can&apos;t be undone.
								</AlertDialogDescription>
							</AlertDialogHeader>
							<AlertDialogFooter>
								<AlertDialogCancel>Keep account</AlertDialogCancel>
								<AlertDialogAction
									className={buttonVariants({variant: "destructive"})}
									onClick={() => leave("/api/profile", "DELETE", "Account deleted")}
								>
									Delete account
								</AlertDialogAction>
							</AlertDialogFooter>
						</AlertDialogContent>
					</AlertDialog>
				</div>
			</SheetContent>
		</Sheet>
	)
}

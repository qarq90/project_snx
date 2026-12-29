import {Inter} from "next/font/google"
import {ThemeProvider} from "next-themes"
import AppShell from "@/components/app/app-shell"
import {Toaster} from "@/components/ui/sonner"
import "./globals.css"

const inter = Inter({subsets: ["latin"], variable: "--font-inter"})

export const metadata = {
	title: {default: "SnX: 3D outfit customizer", template: "%s · SnX"},
	description: "Design shirts, shoes, pants and caps in 3D.",
}

export const viewport = {
	viewportFit: "cover",
	themeColor: [
		{media: "(prefers-color-scheme: light)", color: "#f3f3f7"},
		{media: "(prefers-color-scheme: dark)", color: "#0e0e10"},
	],
}

export default function RootLayout({children}) {
	return (
		<html lang="en" suppressHydrationWarning>
			<body className={inter.variable}>
				<ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
					<AppShell>{children}</AppShell>
					<Toaster/>
				</ThemeProvider>
			</body>
		</html>
	)
}

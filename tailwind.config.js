const withAlpha = (name) => `hsl(var(--${name}) / <alpha-value>)`

/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: "class",
	content: ["./src/**/*.{js,jsx}"],
	theme: {
		extend: {
			colors: {
				background: withAlpha("background"),
				foreground: withAlpha("foreground"),
				card: {DEFAULT: withAlpha("card"), foreground: withAlpha("card-foreground")},
				popover: {DEFAULT: withAlpha("popover"), foreground: withAlpha("popover-foreground")},
				primary: {DEFAULT: withAlpha("primary"), foreground: withAlpha("primary-foreground")},
				secondary: {DEFAULT: withAlpha("secondary"), foreground: withAlpha("secondary-foreground")},
				muted: {DEFAULT: withAlpha("muted"), foreground: withAlpha("muted-foreground")},
				accent: {DEFAULT: withAlpha("accent"), foreground: withAlpha("accent-foreground")},
				destructive: {DEFAULT: withAlpha("destructive"), foreground: withAlpha("destructive-foreground")},
				border: withAlpha("border"),
				input: withAlpha("input"),
				ring: withAlpha("ring"),
			},
			borderRadius: {
				lg: "var(--radius)",
				md: "calc(var(--radius) - 4px)",
				sm: "calc(var(--radius) - 6px)",
			},
			fontFamily: {
				sans: ["-apple-system", "BlinkMacSystemFont", "var(--font-inter)", "Segoe UI", "sans-serif"],
			},
			keyframes: {
				"accordion-down": {from: {height: "0"}, to: {height: "var(--radix-accordion-content-height)"}},
				"accordion-up": {from: {height: "var(--radix-accordion-content-height)"}, to: {height: "0"}},
			},
			animation: {
				"accordion-down": "accordion-down 0.25s ease-out",
				"accordion-up": "accordion-up 0.25s ease-out",
			},
		},
	},
	plugins: [require("tailwindcss-animate")],
}

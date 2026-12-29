import {ChevronRight} from "lucide-react"
import FeedbackForm from "@/components/contact/feedback-form"
import {Accordion, AccordionContent, AccordionItem, AccordionTrigger} from "@/components/ui/accordion"
import {aboutContent, contactLinks, faqItems} from "@/lib/content"

export const metadata = {title: "Contact"}

export default function ContactPage() {
	const [lead, ...rest] = aboutContent
	return (
		<main className="page">
			<h1 className="large-title">Contact</h1>

			<div className="mt-10 grid gap-x-12 gap-y-14 lg:grid-cols-2">
				<section>
					<h2 className="text-2xl font-bold tracking-tight">Get in touch</h2>
					<p className="mt-2 text-muted-foreground">Have a question or want to collaborate? Any of these will reach us.</p>
					<ul className="mt-5 divide-y rounded-3xl bg-card px-5">
						{contactLinks.map(({title, link, text, icon: Icon}) => (
							<li key={title}>
								<a
									href={link}
									target={link.startsWith("http") ? "_blank" : undefined}
									rel="noreferrer"
									className="group flex min-h-14 items-center gap-4"
								>
									<Icon className="size-5 text-primary" aria-hidden/>
									<span className="font-medium">{title}</span>
									<span className="ml-auto truncate text-muted-foreground group-hover:text-foreground">{text}</span>
									<ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden/>
								</a>
							</li>
						))}
					</ul>
				</section>

				<section>
					<h2 className="text-2xl font-bold tracking-tight">Send feedback</h2>
					<p className="mt-2 text-muted-foreground">Tell us what works and what doesn&apos;t.</p>
					<FeedbackForm/>
				</section>

				<section className="lg:col-span-2">
					<h2 className="text-2xl font-bold tracking-tight">Common questions</h2>
					<Accordion type="single" collapsible className="mt-5 rounded-3xl bg-card px-5">
						{faqItems.map((item) => (
							<AccordionItem key={item.title} value={item.title} className="last:border-0">
								<AccordionTrigger>{item.title}</AccordionTrigger>
								<AccordionContent className="max-w-prose text-base leading-relaxed text-muted-foreground">{item.content}</AccordionContent>
							</AccordionItem>
						))}
					</Accordion>
				</section>

				<section className="lg:col-span-2">
					<h2 className="text-2xl font-bold tracking-tight">About us</h2>
					<p className="mt-4 max-w-4xl text-xl leading-relaxed">{lead}</p>
					<div className="mt-6 grid gap-6 leading-relaxed text-muted-foreground md:grid-cols-2">
						{rest.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
					</div>
				</section>
			</div>
		</main>
	)
}

import type { ReactNode } from "react";

/** Turn [text](link), **bold** and {{blank}} into what they look like on the page. */
export function md(text: string): ReactNode[] {
	const out: ReactNode[] = [];
	for (const [i, part] of text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\{\{[^}]+\}\})/g).entries()) {
		const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
		// {{text}} is a blank to fill in later, shown in pink
		if (part.startsWith("{{")) {
			out.push(
				<span key={i} className="rounded bg-pink-500/20 px-1 text-pink-300">
					{part.slice(2, -2)}
				</span>,
			);
		} else if (link) {
			out.push(
				<a key={i} href={link[2]} target="_blank" rel="noreferrer" className="text-white underline decoration-white/35 underline-offset-2 hover:decoration-white">
					{link[1]}
				</a>,
			);
		} else if (part.startsWith("**")) out.push(<strong key={i}>{part.slice(2, -2)}</strong>);
		else if (part) out.push(part);
	}
	return out;
}

export function Prose({ text }: { text: string[] }) {
	return (
		<div className="cw-prose">
			{text.map((t) => (
				<p key={t}>{md(t)}</p>
			))}
		</div>
	);
}

/** A video or picture from public/balltoss-assets/. `need` describes it for people who can't see it. */
export function Media({ file, need, caption, wide = false }: { file: string; need: string; caption: string; wide?: boolean }) {
	const src = `${import.meta.env.BASE_URL}balltoss-assets/${file}`;
	return (
		<figure className={wide ? "cw-fig my-10! relative left-1/2 w-[min(58rem,calc(100vw-2rem))] -translate-x-1/2" : "cw-fig my-8!"}>
			{file.endsWith(".mp4") ? (
				<video src={src} controls autoPlay muted loop playsInline preload="metadata" aria-label={need} />
			) : (
				<img src={src} alt={need} loading="lazy" />
			)}
			{caption && <figcaption style={{ fontFamily: "inherit", fontSize: "0.9rem" }}>{caption}</figcaption>}
		</figure>
	);
}


import { useEffect, useState } from "react";
import { BUILT, CREDITS, IDEA, LIMITS, NEXT, PROBLEM, TESTED, TITLE } from "./content";
import { md, Media, Prose } from "./ui";

function Heading({ children }: { children: string }) {
	return <h2 className="mt-10 mb-3 text-2xl font-bold tracking-tight">{children}</h2>;
}

/* Site bar, same as the comma write-up: both links go back to the portfolio. It slides away while the reader scrolls
   down and comes back when they scroll up (or reach the top). */
function useBarShown() {
	const [shown, setShown] = useState(true);
	useEffect(() => {
		let last = window.scrollY;
		const onScroll = () => {
			const y = window.scrollY;
			if (y < 80) setShown(true);
			else if (Math.abs(y - last) > 6) setShown(y < last);
			last = y;
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);
	return shown;
}

function SiteBar() {
	const shown = useBarShown();
	const home = import.meta.env.BASE_URL;
	return (
		<div className={`fixed inset-x-0 top-0 z-40 h-11 border-b border-white/10 bg-black/85 backdrop-blur-md transition-transform duration-300 ${shown ? "translate-y-0" : "-translate-y-full"}`}>
			<div className="mx-auto flex h-full max-w-[44rem] items-center justify-between px-5 sm:px-6">
				<a href={home} tabIndex={shown ? 0 : -1} className="cw-focus text-[14px] font-semibold tracking-tight text-white no-underline hover:text-white/80">
					Areyan Rastawan
				</a>
				<a href={home} tabIndex={shown ? 0 : -1} className="cw-focus font-mono text-[11px] tracking-[0.12em] text-white/50 uppercase no-underline hover:text-white">
					portfolio
				</a>
			</div>
		</div>
	);
}

export default function BalltossWriteup() {
	return (
		<div className="min-h-screen bg-black text-white">
			<SiteBar />
			<main className="mx-auto max-w-[44rem] px-5 pb-24 sm:px-6">
				<header className="pt-24">
					{/* read time: 526 words at ~238 wpm, plus a little for the video and photo */}
					<div className="font-mono text-[11px] tracking-[0.14em] text-white/45 uppercase">Dec 2026 · 3 min read · <a href="https://github.com/AreyanR/balltoss-simulator" target="_blank" rel="noreferrer" className="text-white/70 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white">GitHub repo ↗</a></div>
					<h1 className="mt-4 text-[2.25rem] leading-[1.05] font-bold tracking-tight text-balance sm:text-[3.25rem]">{TITLE}</h1>
				</header>

				<Media file="simulator_turn.mp4" need="The simulator playing a full turn" caption="" />

				<Heading>The problem</Heading>
				<Prose text={PROBLEM} />
				<Heading>My idea</Heading>
				<Prose text={IDEA} />
				<Heading>What I did</Heading>
				<Prose text={BUILT} />
				<Media file="simulator.png" need="The simulator's screen while a controller script is playing" caption="" />
				<Heading>Validating the simulator</Heading>
				<Prose text={TESTED} />
				<Media wide file="side_by_side_full.mp4" need="i-jared's winning turn on comma's real robots, next to his same code running unchanged on my simulator" caption="" />
				<Heading>Current limitations</Heading>
				<Prose text={LIMITS} />
				<Heading>Further validation</Heading>
				<Prose text={NEXT} />

				<p className="mt-12 text-[0.9rem] leading-relaxed text-white/50">{md(CREDITS)}</p>
			</main>
		</div>
	);
}

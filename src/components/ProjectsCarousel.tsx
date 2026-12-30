import { useEffect, useRef, useState, type ReactNode } from "react";

const GITHUB_USER = "AreyanR";

/** Preferred display order (top → bottom). Unlisted repos go after these. */
const PROJECT_ORDER = [
	"Motor-Learning-Research-Project",
	"steel-defect-classification",
	"ML-Ecosystem",
	// everything below goes in the "More" dropdown, see MAIN_REPOS
	"SitRight",
	"VR-XR-GameRoom",
	"Sisyphus-Simulator-UE5-",
	"pacman-search-and-rl",
	"CardBoard-Boxing",
	"BattleBoards",
	"ML-Agents-Racing-Simulation",
	"Portfolio",
];

/** GitHub repos shown up front, next to the hand-written cards. Every other repo goes in the "More" dropdown. */
const MAIN_REPOS = new Set(["Motor-Learning-Research-Project", "steel-defect-classification", "ML-Ecosystem"]);

/** Card titles that differ from the GitHub repo name. */
const DISPLAY_NAMES: Record<string, string> = {
	"steel-defect-classification": "Steel-Defect-Classification",
	"pacman-search-and-rl": "Pacman Search & RL",
};

/** Card descriptions that replace the GitHub repo description. Keep each to about two lines (130 characters). */
const DESCRIPTIONS: Record<string, string> = {
	"Motor-Learning-Research-Project":
		"A University of Oregon lab experiment on motor learning. Participants steer with a force pad that reads how hard they press.",
	"steel-defect-classification":
		"Classifies six kinds of steel surface defects from images. A fine-tuned ResNet-18 reached 98.89% test accuracy.",
	"ML-Ecosystem":
		"Predator and prey agents learn to hunt, forage and survive in a shared world through reinforcement learning.",
	SitRight: "A desktop app that watches your posture through the webcam and reminds you when you start to slouch.",
	"Sisyphus-Simulator-UE5-": "Push a boulder up a hill as Sisyphus, only for it to roll back down. My first Unreal Engine game.",
	"VR-XR-GameRoom": "A VR room where you use virtual hands to control a battlefield laid out on a table.",
	"CardBoard-Boxing": "A boxing game against cardboard box opponents, with random power-ups that can flip a match.",
	BattleBoards: "Chess crossed with turn-based combat, where pieces battle it out. Playable in the terminal.",
	"ML-Agents-Racing-Simulation":
		"Two agents learn to balance, walk and run by racing each other to the finish line.",
	"pacman-search-and-rl": "Pacman agents that find paths with A*, plan against ghosts with minimax, and learn to play through Q-learning.",
};

/** Card labels that override the automatic guess. */
const KIND_OVERRIDES: Record<string, Kind> = {
	"steel-defect-classification": "vision",
	SitRight: "vision",
	"pacman-search-and-rl": "coursework",
	"Sisyphus-Simulator-UE5-": "game",
};

/** Card dates to show instead of the last push, for repos where only the README changed since. */
const DATES: Record<string, string> = {
	"pacman-search-and-rl": "Jan 2025",
	"Motor-Learning-Research-Project": "Aug 2025",
	SitRight: "Nov 2024",
};

/** Three or four strongest tools per card, so they fit on one row. */
const PROJECT_TECHNOLOGIES: Record<string, string[]> = {
	"Balltoss Simulator": ["Python", "Robotics", "Physics simulation"],
	"Video Compression Challenge": ["Python", "PyTorch", "Quantization", "Range coding"],
	Kurbzy: ["SwiftUI", "RealityKit", "Node.js", "PostgreSQL"],
	"steel-defect-classification": ["Python", "PyTorch", "scikit-learn", "Grad-CAM"],
	SitRight: ["Python", "OpenCV", "MediaPipe"],
	"ML-Ecosystem": ["Unity", "C#", "ML-Agents"],
	"ML-Agents-Racing-Simulation": ["Unity", "C#", "ML-Agents"],
	"Motor-Learning-Research-Project": ["Python", "PsychoPy", "PSURP force pad"],
	"CardBoard-Boxing": ["Unity", "C#"],
	BattleBoards: ["Python"],
	"VR-XR-GameRoom": ["Unity", "C#", "VR"],
	"Sisyphus-Simulator-UE5-": ["Unreal Engine 5", "Blueprints"],
	"pacman-search-and-rl": ["Python", "Search", "Q-learning"],
};

/** Cover image for each card, from public/covers (960x540). A project not listed here just shows no cover. */
const COVERS: Record<string, string> = {
	"Balltoss Simulator": "balltoss.webp",
	"Video Compression Challenge": "video-compression.webp",
	Kurbzy: "kurbzy.webp",
	"Motor-Learning-Research-Project": "motor-learning.webp",
	"steel-defect-classification": "steel-defects.webp",
	"ML-Ecosystem": "ml-ecosystem.webp",
	SitRight: "sitright.webp",
	"Sisyphus-Simulator-UE5-": "sisyphus.webp",
	"VR-XR-GameRoom": "vr-gameroom.webp",
	"CardBoard-Boxing": "cardboard-boxing.webp",
	"pacman-search-and-rl": "pacman.webp",
};

/** Repos left out of the GitHub list: this site, and projects that already have their own card above it. */
const HIDDEN_REPOS = new Set(["portfolio", "balltoss-simulator", "comma_video_compression_challenge"]);

function projectRank(name: string) {
	const i = PROJECT_ORDER.findIndex(
		(n) => n.toLowerCase() === name.toLowerCase(),
	);
	return i === -1 ? PROJECT_ORDER.length + 1 : i;
}

type Repo = {
	id: number;
	name: string;
	description: string | null;
	html_url: string;
	language: string | null;
	stargazers_count: number;
	updated_at: string;
	/** Last code push. Unlike updated_at, renaming or editing the repo page does not change it. */
	pushed_at?: string;
	fork?: boolean;
	homepage?: string | null;
};

const KURBZY_PRODUCT: Repo = {
	id: -1,
	name: "Kurbzy",
	description:
		"A full-stack iOS app for finding free furniture nearby, with map browsing, messaging and 3D room previews.",
	html_url: "https://kurbzy.com",
	homepage: "https://kurbzy.com",
	language: "Swift",
	stargazers_count: 0,
	updated_at: new Date().toISOString(),
};

// the balltoss write-up lives on this site too (balltoss/index.html)
const BALLTOSS_PROJECT: Repo = {
	id: -3,
	name: "Balltoss Simulator",
	description:
		"Simulates comma.ai's Balltoss robot arms, so players can test their controller scripts before using the real rig.",
	html_url: `${import.meta.env.BASE_URL}balltoss/`,
	language: "Python",
	stargazers_count: 0,
	updated_at: new Date().toISOString(),
};

// the comma.ai challenge write-up lives on this site (comma/index.html), so it opens in the same tab
const COMMA_PROJECT: Repo = {
	id: -2,
	name: "Video Compression Challenge",
	description:
		"Compresses a minute of dashcam video to 179.6 KB by keeping only what two driving neural networks need to see.",
	html_url: `${import.meta.env.BASE_URL}comma/`,
	language: "Python",
	stargazers_count: 0,
	updated_at: new Date().toISOString(),
};

type Kind = "product" | "challenge" | "game" | "simulation" | "research" | "vision" | "coursework" | "tool" | "web";

type Props = {
	username?: string;
};

function classifyRepo(repo: Repo): Kind {
	const override = KIND_OVERRIDES[repo.name];
	if (override) return override;
	const blob = `${repo.name} ${repo.description || ""}`.toLowerCase();
	if (
		/\b(portfolio|website|webpage|landing)\b/.test(blob) ||
		repo.name.toLowerCase() === "portfolio"
	) {
		return "web";
	}
	if (/\b(research|motor.?learning|study)\b/.test(blob)) {
		return "research";
	}
	if (/simulat|ml-?agents|ecosystem|\bvr\b|\bxr\b|reinforcement/.test(blob)) {
		return "simulation";
	}
	if (/\b(game|boxing|boards|chess|sisyphus|racing)\b/.test(blob)) {
		return "game";
	}
	if (/\b(app|tool|utility|sitright)\b/.test(blob)) {
		return "tool";
	}
	return "tool";
}

const KIND_LABEL: Record<Kind, string> = {
	product: "Product",
	challenge: "Challenge",
	game: "Game",
	simulation: "Simulation",
	research: "Research",
	vision: "Computer Vision",
	coursework: "Coursework",
	tool: "Tool",
	web: "Web",
};

function KindIcon({ kind }: { kind: Kind }) {
	const common = {
		width: 16,
		height: 16,
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 1.6,
		strokeLinecap: "round" as const,
		strokeLinejoin: "round" as const,
		"aria-hidden": true,
	};

	const icons: Record<Kind, ReactNode> = {
		product: (
			<svg {...common}>
				<path d="M4.5 7.5 12 3l7.5 4.5v9L12 21l-7.5-4.5z" />
				<path d="m4.5 7.5 7.5 4.4 7.5-4.4M12 12v9" />
				<path d="m8.2 5.3 7.5 4.4" />
			</svg>
		),
		challenge: (
			<svg {...common}>
				<path d="M8 4h8v4.5a4 4 0 0 1-8 0z" />
				<path d="M8 6H5.5a2.5 2.5 0 0 0 2.6 3.2M16 6h2.5a2.5 2.5 0 0 1-2.6 3.2" />
				<path d="M12 12.5V16M9 20h6M10 16h4v4h-4z" />
			</svg>
		),
		game: (
			<svg {...common}>
				<path d="M6.5 10.5h11" />
				<path d="M9 8v5" />
				<path d="M6.5 15.5c-2 0-3.5-1.4-3.5-3.5S4.5 8.5 6.5 8.5h11c2 0 3.5 1.4 3.5 3.5s-1.5 3.5-3.5 3.5" />
				<circle cx="16.2" cy="11.2" r="0.7" fill="currentColor" stroke="none" />
				<circle cx="18.2" cy="13" r="0.7" fill="currentColor" stroke="none" />
			</svg>
		),
		simulation: (
			<svg {...common}>
				<circle cx="12" cy="12" r="3" />
				<path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21" />
				<path d="M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" />
			</svg>
		),
		research: (
			<svg {...common}>
				<circle cx="10.5" cy="10.5" r="5.5" />
				<path d="M15 15l5 5" />
			</svg>
		),
		vision: (
			<svg {...common}>
				<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
				<circle cx="12" cy="12" r="2.8" />
			</svg>
		),
		coursework: (
			<svg {...common}>
				<path d="M4 5.5c2.7-1 5.3-.8 8 1 2.7-1.8 5.3-2 8-1v13c-2.7-1-5.3-.8-8 1-2.7-1.8-5.3-2-8-1z" />
				<path d="M12 6.5v13" />
			</svg>
		),
		tool: (
			<svg {...common}>
				<path d="M14.7 6.3a4.2 4.2 0 0 0-5.9 5.9L3 18l3 3 5.8-5.8a4.2 4.2 0 0 0 5.9-5.9l-2.5 2.5-2.5-2.5 2.5-2.5z" />
			</svg>
		),
		web: (
			<svg {...common}>
				<circle cx="12" cy="12" r="8.5" />
				<path d="M3.5 12h17" />
				<path d="M12 3.5c2.4 2.6 3.6 5.4 3.6 8.5s-1.2 5.9-3.6 8.5c-2.4-2.6-3.6-5.4-3.6-8.5s1.2-5.9 3.6-8.5z" />
			</svg>
		),
	};

	return icons[kind];
}

function ProjectCard({
	repo,
	kind,
	metaLabel,
	internal = false,
}: {
	repo: Repo;
	kind: Kind;
	metaLabel?: string;
	internal?: boolean;
}) {
	const technologies = PROJECT_TECHNOLOGIES[repo.name] || (repo.language ? [repo.language] : []);
	const title = DISPLAY_NAMES[repo.name] ?? repo.name;
	const description = DESCRIPTIONS[repo.name] ?? repo.description;
	const cover = COVERS[repo.name];

	return (
		<a
			href={repo.html_url}
			target={internal ? undefined : "_blank"}
			rel={internal ? undefined : "noreferrer"}
			aria-label={`${title} — ${KIND_LABEL[kind]}${internal ? "" : " — on GitHub"}`}
			className={cover ? "project-card" : "project-card project-card--plain"}
		>
			{cover ? (
				<div className="project-card__cover">
					<img
						src={`${import.meta.env.BASE_URL}covers/${cover}`}
						alt=""
						width={960}
						height={540}
						loading="lazy"
						decoding="async"
					/>
				</div>
			) : null}
			<div className="project-card__head">
				<span className="project-card__icon">
					<KindIcon kind={kind} />
				</span>
				<span className="project-card__kind">{KIND_LABEL[kind]}</span>
				<span className="project-card__date">
					{metaLabel ??
						DATES[repo.name] ??
						new Date(repo.pushed_at ?? repo.updated_at).toLocaleDateString(undefined, {
							month: "short",
							year: "numeric",
						})}
				</span>
				<span className="project-card__arrow" aria-hidden>
					{internal ? "→" : "↗"}
				</span>
			</div>
			<h3>{title}</h3>
			<p>{description || "Open on GitHub →"}</p>
			{technologies.length > 0 ? (
				<ul className="project-card__tech" aria-label="Technologies">
					{technologies.map((technology) => (
						<li key={technology}>{technology}</li>
					))}
				</ul>
			) : null}
		</a>
	);
}

export default function ProjectsCarousel({
	username = GITHUB_USER,
}: Props) {
	const [repos, setRepos] = useState<Repo[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);
	const [showMore, setShowMore] = useState(false);
	const toggleRef = useRef<HTMLButtonElement>(null);
	const toggleMore = () => {
		setShowMore(!showMore);
		// closing removes everything above the button, so keep the button in view
		if (showMore) {
			requestAnimationFrame(() => toggleRef.current?.scrollIntoView({ block: "center", behavior: "instant" }));
		}
	};
	const mainRepos = repos.filter((repo) => MAIN_REPOS.has(repo.name));
	const moreRepos = repos.filter((repo) => !MAIN_REPOS.has(repo.name));

	useEffect(() => {
		let cancelled = false;
		(async () => {
			try {
				const res = await fetch(
					`https://api.github.com/users/${username}/repos?sort=updated&per_page=20&type=owner`,
				);
				if (!res.ok) throw new Error("repos failed");
				const data = (await res.json()) as Repo[];
				if (cancelled) return;
				const cleaned = data
					.filter((r) => !r.fork)
					.filter((r) => !r.name.startsWith("."))
					.filter((r) => !HIDDEN_REPOS.has(r.name.toLowerCase()))
					.sort((a, b) => {
						// cards without a cover go last
						const covered = Number(b.name in COVERS) - Number(a.name in COVERS);
						if (covered !== 0) return covered;
						const ra = projectRank(a.name);
						const rb = projectRank(b.name);
						if (ra !== rb) return ra - rb;
						return (
							b.stargazers_count - a.stargazers_count ||
							+new Date(b.updated_at) - +new Date(a.updated_at)
						);
					})
					.slice(0, 12);
				setRepos(cleaned);
			} catch {
				if (!cancelled) setError(true);
			} finally {
				if (!cancelled) setLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [username]);

	return (
		<section id="projects" className="mt-20 w-full max-w-[960px] sm:mt-24">
			<div className="mb-5 flex flex-wrap items-end justify-between gap-3">
				<p className="font-mono text-[12px] tracking-normal text-white/45">
					<span className="text-white/25">~/</span>projects
				</p>
				<a
					href={`https://github.com/${username}`}
					target="_blank"
					rel="noreferrer"
					className="font-mono text-[11px] text-white/40 underline-offset-2 transition hover:text-white/70 hover:underline"
				>
					github.com/{username} →
				</a>
			</div>

			<div className="project-grid">
				<ProjectCard repo={BALLTOSS_PROJECT} kind="simulation" metaLabel="Dec 2026" internal />
				<ProjectCard repo={COMMA_PROJECT} kind="research" metaLabel="Nov 2026" internal />
				<ProjectCard
					repo={KURBZY_PRODUCT}
					kind="product"
					metaLabel="Live product"
				/>
				{loading ? (
					<p className="font-mono text-sm text-white/40">Loading repos…</p>
				) : error || repos.length === 0 ? (
					<p className="font-mono text-sm text-white/40">
						Couldn’t load GitHub repos right now.
					</p>
				) : (
					mainRepos.map((repo) => (
						<ProjectCard
							key={repo.id}
							repo={repo}
							kind={classifyRepo(repo)}
						/>
					))
				)}
			</div>

			{moreRepos.length > 0 ? (
				<>
					<div id="more-projects" className="project-grid" hidden={!showMore}>
						{moreRepos.map((repo) => (
							<ProjectCard
								key={repo.id}
								repo={repo}
								kind={classifyRepo(repo)}
							/>
						))}
					</div>
					<button
						ref={toggleRef}
						type="button"
						className="project-toggle"
						aria-expanded={showMore}
						aria-controls="more-projects"
						onClick={toggleMore}
					>
						{showMore ? "Show less" : "More projects"}
						<span aria-hidden>{showMore ? "↑" : "↓"}</span>
					</button>
				</>
			) : null}
		</section>
	);
}

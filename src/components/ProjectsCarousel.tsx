import { useEffect, useState, type ReactNode } from "react";

const GITHUB_USER = "AreyanR";

/** Preferred display order (top → bottom). Unlisted repos go after these. */
const PROJECT_ORDER = [
	"Motor-Learning-Research-Project",
	"steel-defect-classification",
	"ML-Ecosystem",
	"SitRight",
	// games and older work go last
	"Sisyphus-Simulator-UE5-",
	"VR-XR-GameRoom",
	"CardBoard-Boxing",
	"BattleBoards",
	"ML-Agents-Racing-Simulation",
	"AI-Coursework",
	"Portfolio",
];

/** Card titles that differ from the GitHub repo name. */
const DISPLAY_NAMES: Record<string, string> = {
	"steel-defect-classification": "Steel-Defect-Classification",
};

/** Card descriptions that replace the GitHub repo description. */
const DESCRIPTIONS: Record<string, string> = {
	"steel-defect-classification":
		"Classifies six kinds of hot-rolled steel surface defects from grayscale images. I compared HOG, LBP and Gabor texture features with SVMs against a fine-tuned ResNet-18, which reached 98.89% test accuracy (356/360), and used Grad-CAM to check that the model looks at the defects.",
};

/** Card labels that override the automatic guess. */
const KIND_OVERRIDES: Record<string, Kind> = {
	"steel-defect-classification": "vision",
	SitRight: "vision",
	"AI-Coursework": "coursework",
	"Sisyphus-Simulator-UE5-": "game",
};

const PROJECT_TECHNOLOGIES: Record<string, string[]> = {
	"Balltoss Simulator": ["Python", "Robotics", "Physics simulation", "Computer vision"],
	"Video Compression Challenge": ["Python", "PyTorch", "Machine Learning", "Quantization", "Range coding"],
	Kurbzy: [
		"Swift",
		"SwiftUI",
		"MapKit",
		"RealityKit",
		"Object Capture",
		"Node.js",
		"Express",
		"PostgreSQL",
	],
	"steel-defect-classification": ["Python", "PyTorch", "ResNet-18", "scikit-learn", "scikit-image", "Grad-CAM"],
	SitRight: ["Python", "OpenCV", "MediaPipe", "customtkinter", "plyer"],
	"ML-Ecosystem": ["Unity", "C#", "Unity ML-Agents", "Python"],
	"ML-Agents-Racing-Simulation": ["Unity", "C#", "Unity ML-Agents"],
	"Motor-Learning-Research-Project": ["Python", "PsychoPy", "PSURP pressure pad"],
	"CardBoard-Boxing": ["Unity", "C#"],
	BattleBoards: ["Python"],
	"VR-XR-GameRoom": ["Unity", "C#"],
	"Sisyphus-Simulator-UE5-": ["Unreal Engine 5", "Blueprints"],
	"AI-Coursework": ["Python"],
	Portfolio: ["React", "TypeScript", "Tailwind CSS", "Vite"],
};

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
	fork?: boolean;
	homepage?: string | null;
};

const KURBZY_PRODUCT: Repo = {
	id: -1,
	name: "Kurbzy",
	description:
		"Designed and built a full-stack iOS product for free local furniture discovery, taking it from product concept to an end-to-end experience with map-based browsing, alerts, claims, messaging, and 3D room previews.",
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
		"Recreates comma.ai's Balltoss robot arms, field and camera in simulation, so participants can test their controller scripts before using the real rig.",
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
		"Compresses one minute of dashcam video to 179.6 KB by storing only what two driving neural networks need to see, for a score of 0.1682.",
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

	return (
		<a
			href={repo.html_url}
			target={internal ? undefined : "_blank"}
			rel={internal ? undefined : "noreferrer"}
			aria-label={`${title} — ${KIND_LABEL[kind]}${internal ? "" : " — on GitHub"}`}
			className="project-card"
		>
			<div className="project-card__head">
				<span className="project-card__icon">
					<KindIcon kind={kind} />
				</span>
				<span className="project-card__kind">{KIND_LABEL[kind]}</span>
				<span className="project-card__arrow" aria-hidden>
					{internal ? "→" : "↗"}
				</span>
			</div>
			<h3>{title}</h3>
			<p>{description || "Open on GitHub →"}</p>
			{technologies.length > 0 ? (
				<div className="mt-4 border-t border-white/[0.08] pt-3">
					<p className="font-mono text-[10px] text-white/35">Technologies</p>
					<div className="mt-1.5 flex flex-wrap gap-1">
						{technologies.map((technology) => (
							<span key={technology} className="rounded border border-white/[0.1] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9px] text-white/50">
								{technology}
							</span>
						))}
					</div>
				</div>
			) : null}
			<div className="project-card__meta">
				<span>
					{metaLabel ??
						new Date(repo.updated_at).toLocaleDateString(undefined, {
							month: "short",
							year: "numeric",
						})}
				</span>
			</div>
		</a>
	);
}

export default function ProjectsCarousel({
	username = GITHUB_USER,
}: Props) {
	const [repos, setRepos] = useState<Repo[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(false);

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
					.filter((r) => r.name.toLowerCase() !== "portfolio")
					.sort((a, b) => {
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
					repos.map((repo) => (
						<ProjectCard
							key={repo.id}
							repo={repo}
							kind={classifyRepo(repo)}
						/>
					))
				)}
			</div>
		</section>
	);
}

import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ command }) => ({
	plugins: [react(), tailwindcss()],
	base: command === "build" ? "/Portfolio/" : "/",
	resolve: {
		alias: {
			"@": path.resolve(__dirname, "./src"),
		},
	},
	server: {
		port: 3001,
		strictPort: true,
	},
	preview: {
		port: 3001,
		strictPort: true,
	},
	build: {
		rollupOptions: {
			input: {
				main: path.resolve(__dirname, "index.html"),
				comma: path.resolve(__dirname, "comma/index.html"),
				balltoss: path.resolve(__dirname, "balltoss/index.html"),
			},
		},
	},
}));

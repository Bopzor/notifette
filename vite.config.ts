import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
	root: "src/client",
	build: {
		outDir: "../../dist/client",
		emptyOutDir: true,
		rollupOptions: {
			input: {
				index: path.resolve(__dirname, "src/client/index.html"),
				worker: path.resolve(__dirname, "src/client/worker.ts"),
			},
			output: {
				entryFileNames: "[name].js",
			},
		},
	},
});

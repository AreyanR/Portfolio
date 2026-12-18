import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./balltoss.css";
import BalltossWriteup from "./BalltossWriteup.tsx";

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<BalltossWriteup />
	</StrictMode>,
);

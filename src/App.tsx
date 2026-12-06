import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClientProvider } from "@tanstack/react-query";

import { Router } from "./routes/router";
import { useDisableZoom } from "./hooks/use-disable-zoom";
import { queryClient } from "./lib/query-client";

const App = () => {
	useDisableZoom();

	return (
		<QueryClientProvider client={queryClient}>
			<TooltipProvider>
				<Toaster />
				<Sonner />
				<Router />
			</TooltipProvider>
		</QueryClientProvider>
	);
};

export default App;

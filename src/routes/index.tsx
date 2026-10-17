import { createFileRoute } from "@tanstack/react-router";
import { FacetHud } from "@/components/facet-hud";
import { FacetStage } from "@/components/facet-stage";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-bg text-fg">
      <h1 className="sr-only">Facet kaleidoscope</h1>
      <FacetStage />
      <div className="vignette pointer-events-none absolute inset-0" />
      <FacetHud />
    </main>
  );
}

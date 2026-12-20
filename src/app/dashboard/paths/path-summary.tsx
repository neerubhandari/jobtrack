import { Progress } from "@/components/ui/progress";
import type { PathView } from "@/lib/path-view";

export function PathSummary({ path }: { path: PathView }) {
  return (
    <div className="flex flex-col gap-2">
      <Progress value={path.progress} aria-label={`${path.name} progress`} />
      <p className="text-sm">
        {path.progress}% complete · {path.highReady} of {path.highTotal}{" "}
        High-priority skills ready
      </p>
      <p className="text-sm text-muted-foreground">
        {path.currentStage
          ? `Current stage ${path.stageNumber}: ${path.currentStage}. Next milestone: finish it.`
          : "Every stage is complete."}
      </p>
    </div>
  );
}

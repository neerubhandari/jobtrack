import {
  attachItem,
} from "@/app/dashboard/interviews/actions";
import { SelectField } from "@/components/select-field";
import { Button } from "@/components/ui/button";
import type { AttachKind } from "@/lib/interviews";

/** Pick something of your own to attach. Hidden when there is nothing left. */
export function AttachForm({
  interviewId,
  kind,
  label,
  options,
}: {
  interviewId: string;
  kind: AttachKind;
  label: string;
  options: Record<string, string>;
}) {
  if (Object.keys(options).length === 0) return null;
  return (
    <form
      action={attachItem.bind(null, interviewId, kind)}
      className="flex items-end gap-2"
    >
      <div className="min-w-0 flex-1">
        <SelectField
          id={`attach-${kind}-${interviewId}`}
          name="target"
          label={label}
          options={options}
          placeholder="Choose…"
        />
      </div>
      <Button type="submit" variant="outline">
        Attach
      </Button>
    </form>
  );
}

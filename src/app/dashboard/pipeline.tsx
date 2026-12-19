"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  rectIntersection,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import { ArrowLeft, ArrowRight, Building2 } from "lucide-react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useId, useOptimistic, useState, useTransition } from "react";

import { moveCard } from "@/app/dashboard/applications/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
  type ApplicationStatusValue,
} from "@/lib/validators/application";

type Item = {
  id: string;
  company: string;
  role: string;
  status: ApplicationStatusValue;
  location: string | null;
  salary: string | null;
  applied: string;
};

const COLUMN_STYLES: Record<ApplicationStatusValue, string> = {
  SAVED: "bg-slate-100 border-slate-300",
  APPLIED: "bg-violet-100 border-violet-300",
  INTERVIEWING: "bg-blue-100 border-blue-300",
  OFFER: "bg-emerald-100 border-emerald-300",
  REJECTED: "bg-rose-100 border-rose-300",
};

// The column under the pointer. Keyboard drags have no pointer, so they use
// the column the card overlaps.
const collisionDetection: CollisionDetection = (args) =>
  args.pointerCoordinates ? pointerWithin(args) : rectIntersection(args);

// Left and right arrows jump one whole column.
const columnCoordinates: KeyboardCoordinateGetter = (event, { context }) => {
  const step = { ArrowLeft: -1, ArrowRight: 1 }[event.code];
  const { collisionRect, droppableRects, over, active } = context;
  if (!step || !collisionRect) return;
  event.preventDefault();

  const from = over?.id ?? active?.data.current?.status;
  const index = APPLICATION_STATUSES.indexOf(from as ApplicationStatusValue);
  const next = APPLICATION_STATUSES[index + step];
  const rect = next && droppableRects.get(next);
  return rect && { x: rect.left + 12, y: collisionRect.top };
};

// Stops the click that follows a drag from opening the card's link.
const cancelClick = (event: MouseEvent) => event.preventDefault();
const blockClicks = () => window.addEventListener("click", cancelClick, true);
const allowClicks = () =>
  setTimeout(() => window.removeEventListener("click", cancelClick, true), 50);

export function Pipeline({ applications }: { applications: Item[] }) {
  // Shows the new column at once. React drops the change if it is not saved.
  const [items, setStatus] = useOptimistic(
    applications,
    (current, move: { id: string; status: ApplicationStatusValue }) =>
      current.map((item) =>
        item.id === move.id ? { ...item, status: move.status } : item,
      ),
  );
  const [error, setError] = useState<string>();
  const [activeId, setActiveId] = useState<string>();
  const [, startTransition] = useTransition();
  const contextId = useId();
  const active = items.find((item) => item.id === activeId);

  const sensors = useSensors(
    // A small movement starts a drag, so a plain click still opens the card.
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    // Press and hold, so a swipe still scrolls the board.
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 8 },
    }),
    // Space picks a card up. Enter is left to open it.
    useSensor(KeyboardSensor, {
      coordinateGetter: columnCoordinates,
      keyboardCodes: {
        start: ["Space"],
        end: ["Space", "Enter"],
        cancel: ["Escape"],
      },
    }),
  );

  function finishDrag() {
    setActiveId(undefined);
    allowClicks();
  }

  function move(id: string, status: ApplicationStatusValue) {
    setError(undefined);
    startTransition(async () => {
      setStatus({ id, status });
      try {
        setError((await moveCard(id, status)).error);
      } catch (cause) {
        unstable_rethrow(cause);
        setError("Could not save the move. Please try again.");
      }
    });
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    finishDrag();
    const status = over?.id as ApplicationStatusValue | undefined;
    if (status && status !== active.data.current?.status) {
      move(String(active.id), status);
    }
  }

  return (
    <section aria-labelledby="pipeline-heading" className="flex flex-col gap-3">
      <h2 id="pipeline-heading" className="text-xl font-bold">
        Kanban Board
      </h2>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <DndContext
        id={contextId}
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={(event) => {
          setActiveId(String(event.active.id));
          blockClicks();
        }}
        onDragEnd={handleDragEnd}
        onDragCancel={finishDrag}
      >
        {/* Phones show one column at a time and swipe between them. */}
        <div
          className={cn(
            "flex gap-3 overflow-x-auto pb-1",
            // Snapping would fight the scrolling that happens during a drag.
            !activeId && "max-md:snap-x max-md:snap-mandatory",
          )}
        >
          {APPLICATION_STATUSES.map((status) => (
            <Column
              key={status}
              status={status}
              items={items.filter((item) => item.status === status)}
              onMove={move}
            />
          ))}
        </div>
        {/* The copy that follows the pointer, outside the scrolling columns. */}
        <DragOverlay>
          {active && (
            <div
              className={cn(
                cardStyle,
                "flex cursor-grabbing flex-col p-3 shadow-lg",
              )}
            >
              <CardText item={active} />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </section>
  );
}

type Move = (id: string, status: ApplicationStatusValue) => void;

function Column({
  status,
  items,
  onMove,
}: {
  status: ApplicationStatusValue;
  items: Item[];
  onMove: Move;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      aria-label={`${STATUS_LABELS[status]} column`}
      className={cn(
        "flex min-h-96 flex-col gap-3 rounded-xl border p-3",
        "max-md:w-[85%] max-md:shrink-0 max-md:snap-start",
        "md:min-w-56 md:flex-1 md:basis-0",
        COLUMN_STYLES[status],
        isOver && "ring-2 ring-indigo-500",
      )}
    >
      <h3 className="flex items-baseline gap-2 px-1 pt-1 font-semibold">
        {STATUS_LABELS[status]}
        <span className="text-sm font-normal text-muted-foreground">
          {items.length}
        </span>
      </h3>
      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground italic">
          Empty
        </p>
      ) : (
        <ul className="flex max-h-[40rem] flex-col gap-3 overflow-y-auto">
          {items.map((item) => (
            <li key={item.id}>
              <DraggableCard item={item} onMove={onMove} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const cardStyle = "rounded-lg border bg-card shadow-xs select-none";

function DraggableCard({ item, onMove }: { item: Item; onMove: Move }) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: item.id,
    data: { status: item.status },
    attributes: { role: "link", roleDescription: "draggable application" },
  });
  const index = APPLICATION_STATUSES.indexOf(item.status);

  const arrow = (step: -1 | 1) => {
    const target = APPLICATION_STATUSES[index + step];
    const Icon = step === -1 ? ArrowLeft : ArrowRight;
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={!target}
        aria-label={
          target
            ? `Move ${item.company} to ${STATUS_LABELS[target]}`
            : `${item.company} cannot move further`
        }
        onClick={() => target && onMove(item.id, target)}
      >
        <Icon aria-hidden="true" />
      </Button>
    );
  };

  return (
    <div className={cn(cardStyle, isDragging && "opacity-40")}>
      <Link
        ref={setNodeRef}
        {...attributes}
        {...listeners}
        href={`/dashboard/applications/${item.id}/edit`}
        // Turns off the browser's own link dragging.
        draggable={false}
        className="flex cursor-grab flex-col rounded-t-lg px-3 pt-3 pb-1 hover:bg-muted/50"
      >
        <CardText item={item} />
      </Link>
      <div className="flex items-center justify-between gap-1 px-2 pb-2">
        {arrow(-1)}
        <span className="truncate text-xs">{item.salary ?? "—"}</span>
        {arrow(1)}
      </div>
    </div>
  );
}

function CardText({ item }: { item: Item }) {
  return (
    <>
      <span className="flex items-center gap-1 text-sm text-muted-foreground">
        <Building2 aria-hidden="true" className="size-3.5 shrink-0" />
        <span className="truncate">{item.company}</span>
      </span>
      <span className="truncate font-medium">{item.role}</span>
      {item.location && (
        <span className="truncate text-sm text-muted-foreground">
          {item.location}
        </span>
      )}
      <span className="mt-2 text-xs text-muted-foreground">{item.applied}</span>
    </>
  );
}

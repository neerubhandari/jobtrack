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
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useId, useOptimistic, useState, useTransition } from "react";

import { moveCard } from "@/app/dashboard/applications/actions";
import { Badge } from "@/components/ui/badge";
import { STATUS_STYLES } from "@/lib/dashboard";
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
  applied: string;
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

  function handleDragEnd({ active, over }: DragEndEvent) {
    finishDrag();
    const id = String(active.id);
    const status = over?.id as ApplicationStatusValue | undefined;
    if (!status || status === active.data.current?.status) return;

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

  return (
    <section aria-labelledby="pipeline-heading" className="flex flex-col gap-3">
      <h2
        id="pipeline-heading"
        className="text-sm font-semibold tracking-wide text-muted-foreground uppercase"
      >
        Pipeline view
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
        {/* Scrolls sideways on narrow screens. */}
        <div className="flex gap-3 overflow-x-auto pb-1">
          {APPLICATION_STATUSES.map((status) => (
            <Column
              key={status}
              status={status}
              items={items.filter((item) => item.status === status)}
            />
          ))}
        </div>
        {/* The copy that follows the pointer, outside the scrolling columns. */}
        <DragOverlay>
          {active && (
            <div className={cn(cardStyle, "cursor-grabbing shadow-lg")}>
              <CardText item={active} />
            </div>
          )}
        </DragOverlay>
      </DndContext>
    </section>
  );
}

function Column({
  status,
  items,
}: {
  status: ApplicationStatusValue;
  items: Item[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      aria-label={`${STATUS_LABELS[status]} column`}
      className={cn(
        "flex min-h-64 min-w-52 flex-1 basis-0 flex-col gap-2 rounded-xl bg-muted/50 p-3 ring-1 ring-foreground/10",
        isOver && "bg-indigo-50 ring-2 ring-indigo-400",
      )}
    >
      <div className="flex items-center justify-between">
        <h3
          className={`text-xs font-semibold tracking-wide uppercase ${STATUS_STYLES[status].text}`}
        >
          {STATUS_LABELS[status]}
        </h3>
        <Badge variant="secondary">{items.length}</Badge>
      </div>
      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground italic">
          Empty
        </p>
      ) : (
        <ul className="flex max-h-112 flex-col gap-2 overflow-y-auto">
          {items.map((item) => (
            <li key={item.id}>
              <DraggableCard item={item} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const cardStyle =
  "flex flex-col gap-0.5 rounded-lg border bg-card p-3 select-none";

function DraggableCard({ item }: { item: Item }) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: item.id,
    data: { status: item.status },
    attributes: { role: "link", roleDescription: "draggable application" },
  });

  return (
    <Link
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      href={`/dashboard/applications/${item.id}/edit`}
      // Turns off the browser's own link dragging.
      draggable={false}
      className={cn(
        cardStyle,
        "cursor-grab hover:border-primary focus-visible:border-primary",
        isDragging && "opacity-40",
      )}
    >
      <CardText item={item} />
    </Link>
  );
}

function CardText({ item }: { item: Item }) {
  return (
    <>
      <span className="truncate text-sm font-semibold">{item.company}</span>
      <span className="truncate text-xs text-muted-foreground">
        {item.role}
      </span>
      <span className="mt-2 text-xs text-muted-foreground">{item.applied}</span>
    </>
  );
}

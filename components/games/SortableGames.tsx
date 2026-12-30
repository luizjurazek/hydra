"use client";

import {
  closestCenter,
  type CollisionDetection,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { rectSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { type DropPosition, reorderGroup } from "@/lib/reorder";
import type { Game } from "@/lib/sheetSchema";

interface SortableGamesProps {
  games: Game[];
  enabled: boolean;
  onMove: (id: string, targetId: string, position: DropPosition) => void;
  children: React.ReactNode;
}

/** A card can only be dropped on cards of its own status; dropped anywhere else, it goes back. */
const sameGroupOnly: CollisionDetection = (args) => {
  const [closest] = closestCenter(args);
  const sameGroup = closest?.data?.droppableContainer.data.current?.group === args.active.data.current?.group;
  return sameGroup ? [closest] : [];
};

export function SortableGames({ games, enabled, onMove, children }: SortableGamesProps) {
  // The distance and delay keep a plain click/tap (and touch scrolling) from starting a drag.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 6 } }),
    // Enter is left out of "start" so it still opens the game.
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] },
    })
  );

  const ids = enabled ? games.filter((g) => reorderGroup(g)).map((g) => g.id) : [];

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id) return;
    const from = ids.indexOf(String(active.id));
    const to = ids.indexOf(String(over.id));
    onMove(String(active.id), String(over.id), from < to ? "after" : "before");
  }

  return (
    <DndContext id="games" sensors={sensors} collisionDetection={sameGroupOnly} onDragEnd={handleDragEnd}>
      <SortableContext items={ids} strategy={rectSortingStrategy}>
        {children}
      </SortableContext>
    </DndContext>
  );
}

/** Props that make one card or table row draggable inside <SortableGames>. */
export function useSortableGame(game: Game, enabled: boolean) {
  const group = enabled ? reorderGroup(game) : null;
  const { listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: game.id,
    data: { group },
    disabled: { draggable: !group },
  });

  return {
    draggable: group !== null,
    props: {
      ref: setNodeRef,
      ...(group ? listeners : {}),
      style: {
        transform: CSS.Translate.toString(transform),
        transition,
        ...(isDragging ? { position: "relative" as const, zIndex: 20, opacity: 0.85 } : {}),
      },
    },
  };
}

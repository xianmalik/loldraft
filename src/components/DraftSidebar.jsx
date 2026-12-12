"use client";

import DraftSlot from "@/components/DraftSlot";
import EditableTeamName from "@/components/EditableTeamName";
import { cn } from "@/lib/utils";
import useDraftStore from "@/stores/draftStore";

function SectionLabel({ children, isRight }) {
  return (
    <div
      className={cn(
        "text-[11px] font-medium uppercase tracking-[0.06em] text-faint mb-2",
        isRight && "text-right"
      )}
    >
      {children}
    </div>
  );
}

// `side` is the map side this column represents ("blue" = left, "red" = right).
// When a game is swapped, the opposite team's data is shown in this column.
export default function DraftSidebar({ side, className }) {
  const { games, currentGameIndex } = useDraftStore();
  const isBlue = side === "blue";
  const isRight = !isBlue;
  const isSwapped = games[currentGameIndex]?.swapped ?? false;

  const teamKey = isBlue === !isSwapped ? "blue" : "red";
  const banKey = `${teamKey}Ban`;
  const prefix = isBlue ? "B" : "R";

  const banGroup = (indices) => (
    <div className={cn("flex gap-1.5", isRight && "flex-row-reverse")}>
      {indices.map((i) => (
        <DraftSlot key={i} side={banKey} index={i} type="ban" displayAs={side} />
      ))}
    </div>
  );

  const pick = (i) => (
    <DraftSlot key={i} side={teamKey} index={i} displayAs={side} label={`${prefix}${i + 1}`} />
  );

  return (
    <section className={cn("flex flex-col min-w-0", className)} aria-label={`${side} side`}>
      <header
        className={cn(
          "flex items-center justify-between gap-3 mb-5",
          isRight && "flex-row-reverse"
        )}
      >
        <div className={cn("flex items-center gap-2.5 min-w-0", isRight && "flex-row-reverse")}>
          <span
            className={cn(
              "w-[3px] h-[18px] rounded-full shrink-0",
              isBlue ? "bg-team-blue" : "bg-team-red"
            )}
          />
          <EditableTeamName side={teamKey} align={isRight ? "right" : "left"} />
        </div>
        <span className="text-xs text-faint shrink-0">{isBlue ? "Blue side" : "Red side"}</span>
      </header>

      <div className="mb-6">
        <SectionLabel isRight={isRight}>Bans</SectionLabel>
        <div className={cn("flex gap-3", isRight && "flex-row-reverse")}>
          {banGroup([0, 1, 2])}
          {banGroup([3, 4])}
        </div>
      </div>

      <div>
        <SectionLabel isRight={isRight}>Picks</SectionLabel>
        <div className="flex flex-col gap-2">
          {[0, 1, 2].map(pick)}
          <div className="h-2" />
          {[3, 4].map(pick)}
        </div>
      </div>
    </section>
  );
}

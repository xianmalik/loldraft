"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import useChampionStore from "@/stores/championStore";
import useDraftStore from "@/stores/draftStore";

const DDRAGON = "https://ddragon.leagueoflegends.com/cdn";

function FearlessHistory({ side, index }) {
  const { games, currentGameIndex, isFearless } = useDraftStore();
  const { patch } = useChampionStore();
  if (!isFearless || currentGameIndex === 0) return null;

  const history = games
    .slice(0, currentGameIndex)
    .map((g, gi) => ({ champ: (g[side] ?? [])[index], gameNum: gi + 1 }))
    .filter(({ champ }) => champ);

  if (history.length === 0) return null;

  return (
    <div className="relative flex gap-1 shrink-0">
      {history.map(({ champ, gameNum }) => (
        <div
          key={gameNum}
          title={`Game ${gameNum}: ${champ.name || champ.id}`}
          className="relative w-7 h-7 rounded-[5px] overflow-hidden border border-white/10"
        >
          <Image
            src={`${DDRAGON}/${patch}/img/champion/${champ.id}.png`}
            alt={champ.name || champ.id}
            fill
            sizes="28px"
            className="object-cover grayscale opacity-60"
          />
          <span className="absolute bottom-0 right-0.5 font-mono text-[8px] leading-tight text-white [text-shadow:0_0_3px_#000]">
            G{gameNum}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * @param side      game data key: "blue" | "red" | "blueBan" | "redBan"
 * @param displayAs column the slot renders in ("blue" | "red"), drives accent + mirroring
 * @param label     short slot label, e.g. "B1"
 */
export default function DraftSlot({ side, index, type = "pick", displayAs = "blue", label }) {
  const {
    games,
    currentGameIndex,
    currentSide,
    currentSelection,
    user,
    draftId,
    draftOwnerId,
    setCurrentSide,
    setCurrentSelection,
    removeChamp,
    selectChamp,
    swapSlots,
    advanceSelection,
  } = useDraftStore();
  const { champions, patch } = useChampionStore();
  const [isDragOver, setIsDragOver] = useState(false);

  const isReadOnly = Boolean(draftId && user?.id !== draftOwnerId);
  const isBan = type === "ban";
  const data = games[currentGameIndex]?.[side]?.[index] ?? null;
  const isActive = !isReadOnly && currentSide === side && currentSelection === index;
  const isRight = displayAs.startsWith("red");
  const name = data ? data.name || data.id : null;

  const select = () => {
    if (isReadOnly) return;
    setCurrentSide(side);
    setCurrentSelection(index);
  };

  const handleDragStart = (e) => {
    if (isReadOnly || !data) return;
    e.dataTransfer.setData("payload", JSON.stringify({ type: "slot", side, index }));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (isReadOnly) return;
    let payload;
    try {
      payload = JSON.parse(e.dataTransfer.getData("payload"));
    } catch {
      return;
    }
    if (payload.type === "champion") {
      const champ = champions?.[payload.champKey];
      if (champ && selectChamp(champ, side, index) && isActive) advanceSelection();
    } else if (payload.type === "slot") {
      swapSlots(payload.side, payload.index, side, index);
    }
  };

  const accentBorder = isRight ? "border-team-red" : "border-team-blue";
  const accentBg = isRight ? "bg-team-red/[0.06]" : "bg-team-blue/[0.06]";
  const accentText = isRight ? "text-team-red" : "text-team-blue";

  const removeButton = data && !isReadOnly && (
    <button
      type="button"
      aria-label={`Remove ${name}`}
      onClick={(e) => {
        e.stopPropagation();
        removeChamp(side, index);
      }}
      className={cn(
        "z-20 grid place-items-center rounded-md bg-black/70 text-white/80 hover:text-white hover:bg-black transition-opacity",
        isBan ? "absolute -top-1.5 -right-1.5 w-5 h-5" : "relative shrink-0 w-6 h-6",
        isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
      )}
    >
      <X size={isBan ? 11 : 13} strokeWidth={2.5} />
    </button>
  );

  const interactive = {
    role: isReadOnly ? undefined : "button",
    tabIndex: isReadOnly ? undefined : 0,
    "aria-label": isReadOnly
      ? undefined
      : `${label ?? (isBan ? "Ban" : "Pick")}${name ? `: ${name}` : ""}`,
    "aria-pressed": isReadOnly ? undefined : isActive,
    "data-active": isActive || undefined,
    "data-filled": Boolean(data) || undefined,
    draggable: !isReadOnly && !!data,
    onDragStart: handleDragStart,
    onClick: select,
    onKeyDown: (e) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        select();
      }
    },
    onDragOver: (e) => e.preventDefault(),
    onDragEnter: () => !isReadOnly && setIsDragOver(true),
    onDragLeave: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setIsDragOver(false);
    },
    onDrop: handleDrop,
  };

  if (isBan) {
    return (
      <div
        {...interactive}
        className={cn(
          "group relative w-11 h-11 rounded-md border outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
          !isReadOnly && "cursor-pointer",
          data ? "border-border" : "border-dashed border-input",
          !data && !isReadOnly && "hover:border-faint",
          isActive && cn(accentBorder, accentBg, "border-solid"),
          isDragOver && "border-solid border-foreground/60"
        )}
      >
        {data && (
          <div className="absolute inset-0 rounded-[5px] overflow-hidden">
            <Image
              src={`${DDRAGON}/${patch}/img/champion/${data.id}.png`}
              alt={name}
              fill
              sizes="44px"
              className="object-cover grayscale brightness-[.55] group-hover:brightness-75 transition-[filter]"
            />
            <div className="absolute left-[-20%] right-[-20%] top-1/2 h-px bg-white/50 -rotate-45" />
          </div>
        )}
        {removeButton}
      </div>
    );
  }

  return (
    <div
      {...interactive}
      className={cn(
        "group relative h-[68px] w-full rounded-[10px] border overflow-hidden outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
        "flex items-center justify-between gap-3 px-3.5",
        isRight && "flex-row-reverse",
        !isReadOnly && "cursor-pointer",
        data ? "bg-card border-border" : "border-dashed border-input",
        !data && !isReadOnly && "hover:border-faint",
        isActive && cn(accentBorder, "border-solid", !data && accentBg),
        isDragOver && "border-solid border-foreground/60"
      )}
    >
      {data && (
        <>
          <div className={cn("absolute inset-y-0 w-[68%]", isRight ? "left-0" : "right-0")}>
            <Image
              src={`${DDRAGON}/img/champion/splash/${data.id}_0.jpg`}
              alt=""
              fill
              sizes="240px"
              className="object-cover object-[center_22%]"
            />
          </div>
          <div
            className={cn(
              "absolute inset-0 from-card from-[32%] via-card/70 via-[55%] to-transparent",
              isRight ? "bg-gradient-to-l" : "bg-gradient-to-r"
            )}
          />
        </>
      )}

      <div className={cn("relative flex flex-col min-w-0", isRight && "items-end text-right")}>
        {label && <span className="font-mono text-[11px] text-faint leading-4">{label}</span>}
        {data ? (
          <span className="text-[15px] font-semibold leading-5 truncate">{name}</span>
        ) : isActive ? (
          <span
            className={cn("text-[13px] font-medium leading-5", accentText)}
            data-export-text="Empty"
          >
            Selecting…
          </span>
        ) : (
          <span className="text-[13px] text-faint leading-5">Empty</span>
        )}
      </div>

      <div
        className={cn("relative flex items-center gap-2 shrink-0", isRight && "flex-row-reverse")}
      >
        <FearlessHistory side={side} index={index} />
        {data && !isReadOnly && removeButton}
      </div>
    </div>
  );
}

"use client";

import { ArrowRight, Eye, Search, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useDebounce } from "@/hooks/useDebounce";
import { useFilteredChampions } from "@/hooks/useFilteredChampions";
import { DEBOUNCE_MS, posList } from "@/lib/const";
import { cn } from "@/lib/utils";
import useChampionStore from "@/stores/championStore";
import useDraftStore from "@/stores/draftStore";

const MAX_GAMES = 5;

function StatusLine({ isReadOnly }) {
  const { games, currentGameIndex, currentSide, currentSelection, blueTeamName, redTeamName } =
    useDraftStore();
  const game = games[currentGameIndex];

  if (isReadOnly) {
    return (
      <span className="flex items-center gap-2">
        <Eye size={14} />
        Viewing a shared draft
      </span>
    );
  }

  const isComplete = ["blueBan", "redBan", "blue", "red"].every((k) => game?.[k]?.every(Boolean));
  if (isComplete) return <span>Draft complete</span>;

  const isBan = currentSide.endsWith("Ban");
  const teamKey = isBan ? currentSide.slice(0, -3) : currentSide;
  const onBlueSide = (teamKey === "blue") !== Boolean(game?.swapped);
  const teamName = teamKey === "blue" ? blueTeamName : redTeamName;
  const occupant = game?.[currentSide]?.[currentSelection];

  return (
    <span className="flex items-center gap-2 min-w-0">
      <span
        className={cn(
          "w-[7px] h-[7px] rounded-full shrink-0",
          onBlueSide ? "bg-team-blue" : "bg-team-red"
        )}
      />
      <span className="truncate">
        <span className="text-foreground font-medium">{teamName}</span>
        {" · "}
        {isBan ? "Ban" : "Pick"} {currentSelection + 1}
        {occupant && (
          <span className="text-faint"> — replacing {occupant.name || occupant.id}</span>
        )}
      </span>
    </span>
  );
}

export default function ChampionPool({ className }) {
  const [inputValue, setInputValue] = useState("");
  const [selectedRole, setSelectedRole] = useState(null);
  const [isMac, setIsMac] = useState(true);
  const searchInputRef = useRef(null);
  const searchTerm = useDebounce(inputValue, DEBOUNCE_MS.SEARCH);

  const {
    games,
    currentGameIndex,
    isFearless,
    currentSide,
    currentSelection,
    user,
    draftId,
    draftOwnerId,
    selectChamp,
    advanceSelection,
    addNextGame,
  } = useDraftStore();
  const { champions, patch } = useChampionStore();

  const isReadOnly = Boolean(draftId && user?.id !== draftOwnerId);
  const currentGame = games[currentGameIndex];
  const filteredChampions = useFilteredChampions(champions, searchTerm, selectedRole);

  // champion id -> reason it can't be picked in the current game
  const unavailable = useMemo(() => {
    const map = new Map();
    if (isFearless) {
      games.slice(0, currentGameIndex).forEach((g, gi) => {
        for (const c of [...(g.blue ?? []), ...(g.red ?? [])]) if (c) map.set(c.id, `G${gi + 1}`);
      });
    }
    for (const c of [...(currentGame?.blueBan ?? []), ...(currentGame?.redBan ?? [])]) {
      if (c) map.set(c.id, "Banned");
    }
    for (const c of [...(currentGame?.blue ?? []), ...(currentGame?.red ?? [])]) {
      if (c) map.set(c.id, "Picked");
    }
    return map;
  }, [games, currentGameIndex, currentGame, isFearless]);

  const totalCount = champions ? Object.keys(champions).length : 0;
  const isGameFull = currentGame?.blue.every(Boolean) && currentGame?.red.every(Boolean);
  const showContinue =
    !isReadOnly &&
    isFearless &&
    isGameFull &&
    games.length < MAX_GAMES &&
    currentGameIndex === games.length - 1;

  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const pick = (key) => {
    const champ = champions?.[key];
    if (isReadOnly || !champ || unavailable.has(champ.id)) return false;
    if (selectChamp(champ, currentSide, currentSelection)) {
      advanceSelection();
      return true;
    }
    return false;
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Escape") {
      setInputValue("");
    } else if (e.key === "Enter") {
      const first = filteredChampions.find(([, c]) => !unavailable.has(c.id));
      if (first && pick(first[0])) setInputValue("");
    }
  };

  return (
    <section className={cn("flex flex-col min-w-0", className)} aria-label="Champion pool">
      <div
        className="flex items-center justify-between gap-4 h-8 mb-3 text-[13px] text-muted-foreground"
        data-export-hide
      >
        <StatusLine isReadOnly={isReadOnly} />
        {!isReadOnly && (
          <span className="hidden 2xl:inline text-xs text-faint whitespace-nowrap">
            Click a champion, or drag it onto any slot
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 mb-3" data-export-hide>
        <label className="w-full sm:flex-1 shrink-0 flex items-center gap-2.5 h-10 px-3 rounded-[9px] bg-card border focus-within:border-ring transition-colors">
          <Search size={16} className="text-faint shrink-0" />
          <input
            ref={searchInputRef}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="Search champions"
            aria-label="Search champions"
            className="flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-faint"
          />
          {inputValue ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setInputValue("");
                searchInputRef.current?.focus();
              }}
              className="p-1 rounded text-faint hover:text-foreground"
            >
              <X size={14} />
            </button>
          ) : (
            <kbd className="hidden sm:inline font-mono text-[11px] text-muted-foreground border border-input rounded-[5px] px-1.5 leading-[18px]">
              {isMac ? "⌘K" : "Ctrl K"}
            </kbd>
          )}
        </label>

        <fieldset
          aria-label="Filter by role"
          className="flex items-center gap-0.5 p-[3px] rounded-[9px] bg-card border self-start sm:self-auto"
        >
          <button
            type="button"
            aria-pressed={selectedRole === null}
            onClick={() => setSelectedRole(null)}
            className={cn(
              "h-8 px-2.5 rounded-md text-xs font-medium transition-colors",
              selectedRole === null
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            All
          </button>
          {posList.map((pos) => {
            const active = selectedRole === pos.value;
            return (
              <button
                type="button"
                key={pos.value}
                aria-pressed={active}
                onClick={() => setSelectedRole(active ? null : pos.value)}
                title={pos.name}
                className={cn(
                  "grid place-items-center w-[34px] h-8 rounded-md transition-colors",
                  active ? "bg-secondary" : "hover:bg-white/5"
                )}
              >
                <Image
                  src={pos.img}
                  alt={pos.name}
                  width={18}
                  height={18}
                  className={cn(
                    "object-contain grayscale brightness-[1.8] transition-opacity",
                    active ? "opacity-100" : "opacity-50"
                  )}
                />
              </button>
            );
          })}
        </fieldset>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <ScrollArea className="h-[min(62vh,640px)] min-h-[360px] xl:h-[calc(100vh-17rem)] xl:max-h-[760px]">
          {filteredChampions.length === 0 ? (
            <div className="h-60 grid place-items-center text-sm text-muted-foreground">
              {champions ? `No champions match “${inputValue}”` : "Loading champions…"}
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-x-2.5 gap-y-3.5 p-4">
              {filteredChampions.map(([key, champ]) => {
                const reason = unavailable.get(champ.id);
                const disabled = Boolean(reason) || isReadOnly;
                return (
                  <button
                    type="button"
                    key={champ.id}
                    disabled={disabled}
                    draggable={!disabled}
                    onDragStart={(e) =>
                      e.dataTransfer.setData(
                        "payload",
                        JSON.stringify({ type: "champion", champKey: key })
                      )
                    }
                    onClick={() => pick(key)}
                    title={
                      reason
                        ? `${champ.name} — ${reason === "Banned" || reason === "Picked" ? reason.toLowerCase() : `used in game ${reason.slice(1)}`}`
                        : champ.name
                    }
                    className="group relative flex flex-col items-center gap-1.5 min-w-0 outline-none disabled:cursor-not-allowed"
                  >
                    <div
                      className={cn(
                        "relative w-full aspect-square rounded-lg overflow-hidden border border-transparent transition-colors",
                        !disabled &&
                          "group-hover:border-white/50 group-focus-visible:border-white/70"
                      )}
                    >
                      <Image
                        src={`https://ddragon.leagueoflegends.com/cdn/${patch}/img/champion/${champ.id}.png`}
                        alt=""
                        fill
                        sizes="80px"
                        className={cn("object-cover", reason && "grayscale opacity-25")}
                      />
                      {reason && (
                        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px] font-medium leading-4 px-1.5 rounded bg-background/85 border border-input whitespace-nowrap">
                          {reason}
                        </span>
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-xs max-w-full truncate transition-colors",
                        reason ? "text-faint" : "text-muted-foreground group-hover:text-foreground"
                      )}
                    >
                      {champ.name}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </div>

      <div
        className="flex items-center justify-between gap-4 mt-2.5 text-xs text-faint"
        data-export-hide
      >
        <span>
          {totalCount} champions
          {unavailable.size > 0 && ` · ${unavailable.size} unavailable`}
        </span>
        {isFearless && currentGameIndex > 0 && <span>G1, G2… = picked in an earlier game</span>}
      </div>

      {showContinue && (
        <button
          type="button"
          onClick={addNextGame}
          data-export-hide
          className="mt-4 w-full h-10 rounded-lg border border-input text-[13px] font-medium hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
        >
          Continue to game {games.length + 1}
          <ArrowRight size={14} />
        </button>
      )}
    </section>
  );
}

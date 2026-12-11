"use client";

import { ArrowLeftRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import useDraftStore from "@/stores/draftStore";

const MAX_GAMES = 5;

function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group flex items-center gap-2 text-[13px] text-muted-foreground hover:text-foreground transition-colors outline-none"
    >
      <span
        className={cn(
          "relative w-[30px] h-[18px] rounded-full transition-colors group-focus-visible:ring-2 group-focus-visible:ring-ring",
          checked ? "bg-foreground" : "bg-input"
        )}
      >
        <span
          className={cn(
            "absolute top-[2px] left-[2px] w-[14px] h-[14px] rounded-full transition-transform",
            checked ? "translate-x-3 bg-background" : "bg-muted-foreground"
          )}
        />
      </span>
      {label}
    </button>
  );
}

export default function GameTabs() {
  const {
    games,
    currentGameIndex,
    isFearless,
    user,
    draftId,
    draftOwnerId,
    setCurrentGameIndex,
    setIsFearless,
    toggleSideSwap,
    addNextGame,
  } = useDraftStore();

  const isReadOnly = Boolean(draftId && user?.id !== draftOwnerId);
  const isSwapped = games[currentGameIndex]?.swapped ?? false;
  const lastGame = games[games.length - 1];
  const canAddNextGame = lastGame.blue.some(Boolean) || lastGame.red.some(Boolean);
  const showTabs = games.length > 1 || (isFearless && !isReadOnly);

  return (
    <div className="border-b" data-export-hide>
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 py-3 flex flex-wrap items-center justify-between gap-3 min-h-[60px]">
        {showTabs ? (
          <div
            role="tablist"
            aria-label="Games"
            className="flex items-center gap-0.5 p-[3px] rounded-[9px] bg-card border overflow-x-auto"
          >
            {games.map((_, i) => (
              <button
                type="button"
                role="tab"
                aria-selected={currentGameIndex === i}
                key={`game-tab-${i}`}
                onClick={() => setCurrentGameIndex(i)}
                className={cn(
                  "h-7 px-3 rounded-md text-[13px] font-medium whitespace-nowrap transition-colors",
                  currentGameIndex === i
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                Game {i + 1}
              </button>
            ))}
            {!isReadOnly && isFearless && games.length < MAX_GAMES && (
              <button
                type="button"
                onClick={addNextGame}
                disabled={!canAddNextGame}
                title={
                  canAddNextGame
                    ? `Start game ${games.length + 1}`
                    : "Make a pick before adding a game"
                }
                className="h-7 px-2.5 rounded-md text-[13px] font-medium text-faint hover:text-foreground transition-colors disabled:opacity-50 disabled:hover:text-faint disabled:cursor-not-allowed flex items-center gap-1 whitespace-nowrap"
              >
                <Plus size={13} />
                Game {games.length + 1}
              </button>
            )}
          </div>
        ) : (
          <p className="text-[13px] text-muted-foreground">
            {isReadOnly ? "Single game draft" : "Single game · turn on Fearless to play a series"}
          </p>
        )}

        <div className="flex items-center gap-4">
          {isReadOnly ? (
            isFearless && (
              <span className="text-[13px] text-muted-foreground border rounded-md px-2 py-0.5">
                Fearless
              </span>
            )
          ) : (
            <>
              <Switch checked={isFearless} onChange={(v) => setIsFearless(v)} label="Fearless" />
              {currentGameIndex > 0 && (
                <button
                  type="button"
                  onClick={toggleSideSwap}
                  aria-pressed={isSwapped}
                  title="Swap which team plays blue side this game"
                  className={cn(
                    "inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-[13px] font-medium transition-colors",
                    isSwapped
                      ? "border-foreground/40 bg-secondary text-foreground"
                      : "border-input text-foreground hover:bg-white/5"
                  )}
                >
                  <ArrowLeftRight size={14} />
                  {isSwapped ? "Sides swapped" : "Swap sides"}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

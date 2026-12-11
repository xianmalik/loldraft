"use client";

import { Pencil } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import useDraftStore from "@/stores/draftStore";

// `side` is the team key whose name is shown; `align` is the column it renders in.
export default function EditableTeamName({ side, align = "left" }) {
  const [isEditing, setIsEditing] = useState(false);
  const { blueTeamName, redTeamName, setTeamName, user, draftId, draftOwnerId } = useDraftStore();
  const isReadOnly = Boolean(draftId && user?.id !== draftOwnerId);

  const isRight = align === "right";
  const value = side === "blue" ? blueTeamName : redTeamName;
  const placeholder = side === "blue" ? "Blue Team" : "Red Team";

  if (isEditing && !isReadOnly) {
    return (
      <input
        // biome-ignore lint/a11y/noAutofocus: entering edit mode is an explicit user action
        autoFocus
        value={value}
        onChange={(e) => setTeamName(side, e.target.value)}
        onBlur={() => setIsEditing(false)}
        onKeyDown={(e) => (e.key === "Enter" || e.key === "Escape") && setIsEditing(false)}
        onFocus={(e) => e.target.select()}
        maxLength={64}
        aria-label="Team name"
        className={cn(
          "w-full min-w-0 h-8 bg-card border border-input rounded-md px-2 text-lg font-semibold tracking-tight outline-none focus:border-ring",
          isRight && "text-right"
        )}
        placeholder={placeholder}
      />
    );
  }

  if (isReadOnly) {
    return (
      <h2 className={cn("text-lg font-semibold tracking-tight truncate", isRight && "text-right")}>
        {value || placeholder}
      </h2>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setIsEditing(true)}
      title="Rename team"
      className={cn(
        "group flex items-center gap-2 min-w-0 h-8 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isRight && "flex-row-reverse"
      )}
    >
      <h2 className="text-lg font-semibold tracking-tight truncate">{value || placeholder}</h2>
      <Pencil
        size={13}
        className="shrink-0 text-faint opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity"
      />
    </button>
  );
}

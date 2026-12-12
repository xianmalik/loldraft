"use client";

import { Globe, Lock, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { formatDate, formatTime } from "../lib/dateUtils";
import { deleteDraft, getUserDrafts, transformDraftsForModal } from "../lib/drafts";
import useChampionStore from "../stores/championStore";
import ChampionAvatar from "./ChampionAvatar";
import { Modal } from "./ui/modal";

export default function MyDraftsModal({ isOpen, onClose, user }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [drafts, setDrafts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const { champions, preloadChampionImages } = useChampionStore();

  const fetchUserDrafts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const rawDrafts = await getUserDrafts(user.id);
      const transformedDrafts = transformDraftsForModal(rawDrafts);
      setDrafts(transformedDrafts);

      if (transformedDrafts.length > 0 && champions) {
        const allChampions = transformedDrafts.flatMap((draft) => [
          ...draft.blueTeam.champions,
          ...draft.redTeam.champions,
        ]);
        preloadChampionImages(allChampions).catch(() => {});
      }
    } catch (_err) {
      setError("Failed to load drafts");
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, champions, preloadChampionImages]);

  useEffect(() => {
    if (isOpen && user?.id) {
      fetchUserDrafts();
    } else if (!isOpen) {
      setConfirmDeleteId(null);
    }
  }, [isOpen, user?.id, fetchUserDrafts]);

  const handleDeleteDraft = async (e, draftId) => {
    e.stopPropagation();

    if (confirmDeleteId !== draftId) {
      setConfirmDeleteId(draftId);
      return;
    }

    setDeletingId(draftId);
    const { error } = await deleteDraft(draftId, user.id);
    setDeletingId(null);
    setConfirmDeleteId(null);

    if (error) {
      toast.error("Failed to delete draft.");
      return;
    }

    setDrafts((prev) => prev.filter((d) => d.id !== draftId));
    toast.success("Draft deleted.");
  };

  const filteredDrafts = useMemo(() => {
    if (!searchQuery) return drafts;

    const query = searchQuery.toLowerCase();
    return drafts.filter(
      (draft) =>
        draft.name.toLowerCase().includes(query) ||
        draft.blueTeam.name.toLowerCase().includes(query) ||
        draft.redTeam.name.toLowerCase().includes(query) ||
        draft.blueTeam.champions.some((champ) => champ.toLowerCase().includes(query)) ||
        draft.redTeam.champions.some((champ) => champ.toLowerCase().includes(query))
    );
  }, [searchQuery, drafts]);

  const handleDraftClick = (draftId) => {
    // Navigate to draft page
    window.location.href = `/?draft=${draftId}`;
  };

  const teamRow = (team, dotClass) => (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5 w-24 min-w-0">
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
        <span className="text-xs text-muted-foreground truncate">{team.name}</span>
      </div>
      <div className="flex-1 grid grid-cols-5 gap-1">
        {team.champions.map((champion) => (
          <ChampionAvatar key={champion} championName={champion} size="small" showTooltip={true} />
        ))}
        {Array.from({ length: Math.max(0, 5 - team.champions.length) }, (_, i) => (
          <div
            key={`empty-${team.champions.length + i}`}
            className="aspect-square rounded-md border border-dashed border-input"
          />
        ))}
      </div>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="My drafts">
      <label className="flex items-center gap-2.5 h-10 px-3 mb-5 rounded-lg bg-background border focus-within:border-ring transition-colors">
        <Search size={16} className="text-faint shrink-0" />
        <input
          type="text"
          placeholder="Search by name, team or champion"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 min-w-0 bg-transparent outline-none text-sm placeholder:text-faint"
        />
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {isLoading ? (
          <div className="col-span-full py-16 flex items-center justify-center gap-3 text-sm text-muted-foreground">
            <span className="w-4 h-4 rounded-full border-2 border-input border-t-foreground animate-spin" />
            Loading drafts…
          </div>
        ) : error ? (
          <div className="col-span-full py-16 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <button
              type="button"
              onClick={fetchUserDrafts}
              className="mt-4 h-8 px-3 rounded-lg border border-input text-[13px] font-medium hover:bg-white/5 transition-colors"
            >
              Try again
            </button>
          </div>
        ) : filteredDrafts.length === 0 ? (
          <div className="col-span-full py-16 text-center">
            <p className="text-sm font-medium">
              {searchQuery ? "No drafts match your search" : "No saved drafts yet"}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {searchQuery
                ? "Try a different team or champion name."
                : "Drafts you save will show up here."}
            </p>
          </div>
        ) : (
          filteredDrafts.map((draft) => (
            // biome-ignore lint/a11y/useSemanticElements: card contains a nested delete button, so it can't be an <a>
            <div
              key={draft.id}
              role="link"
              tabIndex={0}
              onClick={() => handleDraftClick(draft.id)}
              onKeyDown={(e) =>
                e.key === "Enter" && e.target === e.currentTarget && handleDraftClick(draft.id)
              }
              className="group rounded-lg border bg-background/40 p-4 hover:border-input hover:bg-white/[0.02] transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div className="flex items-start justify-between gap-2 mb-1">
                <h3 className="text-sm font-medium truncate">{draft.name}</h3>
                <button
                  type="button"
                  disabled={deletingId === draft.id}
                  onClick={(e) => handleDeleteDraft(e, draft.id)}
                  aria-label="Delete draft"
                  title="Delete draft"
                  className={`shrink-0 inline-flex items-center gap-1 h-6 px-1.5 rounded-md text-xs transition-colors disabled:opacity-50 ${
                    confirmDeleteId === draft.id
                      ? "bg-destructive text-destructive-foreground"
                      : "text-faint opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:text-foreground hover:bg-white/5"
                  }`}
                >
                  <Trash2 size={12} />
                  {confirmDeleteId === draft.id &&
                    (deletingId === draft.id ? "Deleting…" : "Delete?")}
                </button>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-faint mb-4">
                <span>
                  {formatDate(draft.createdAt)} · {formatTime(draft.createdAt)}
                </span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  {draft.isPublic ? <Globe size={11} /> : <Lock size={11} />}
                  {draft.isPublic ? "Public" : "Private"}
                </span>
                {draft.isFearless && (
                  <>
                    <span>·</span>
                    <span>
                      Fearless, {draft.gameCount} game{draft.gameCount !== 1 ? "s" : ""}
                    </span>
                  </>
                )}
              </div>
              <div className="space-y-2">
                {teamRow(draft.blueTeam, "bg-team-blue")}
                {teamRow(draft.redTeam, "bg-team-red")}
              </div>
            </div>
          ))
        )}
      </div>
    </Modal>
  );
}

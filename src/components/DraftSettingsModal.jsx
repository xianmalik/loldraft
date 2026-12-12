"use client";

import { Check, Copy, Globe, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";
import useDraftStore from "@/stores/draftStore";

export default function DraftSettingsModal({ isOpen, onClose }) {
  const [linkCopied, setLinkCopied] = useState(false);
  const { isPublic, setIsPublic, draftId, draftOwnerId, user } = useDraftStore();

  const isReadOnly = Boolean(draftId && user?.id !== draftOwnerId);
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setLinkCopied(true);
    toast.success("Link copied");
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const setVisibility = (next) => {
    if (isReadOnly || next === isPublic) return;
    setIsPublic(next);
    toast.success(
      next ? "Anyone with the link can view. Save to apply." : "Draft is private. Save to apply."
    );
  };

  const options = [
    { value: false, icon: Lock, title: "Private", desc: "Only you can open this draft" },
    { value: true, icon: Globe, title: "Public", desc: "Anyone with the link can view" },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Share draft" className="max-w-md">
      <div className="space-y-5">
        {!isReadOnly && (
          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-muted-foreground mb-2">Visibility</legend>
            {options.map(({ value, icon: Icon, title, desc }) => {
              const active = isPublic === value;
              return (
                <label
                  key={title}
                  className={cn(
                    "w-full flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                    active ? "border-foreground/40 bg-secondary/60" : "hover:bg-white/[0.03]"
                  )}
                >
                  <input
                    type="radio"
                    name="visibility"
                    className="sr-only"
                    checked={active}
                    onChange={() => setVisibility(value)}
                  />
                  <Icon size={16} className="text-muted-foreground shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{title}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                  <span
                    className={cn(
                      "w-4 h-4 rounded-full border grid place-items-center",
                      active ? "border-foreground" : "border-input"
                    )}
                  >
                    {active && <span className="w-2 h-2 rounded-full bg-foreground" />}
                  </span>
                </label>
              );
            })}
          </fieldset>
        )}

        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">Link</p>
          {draftId ? (
            <>
              <div className="flex items-center gap-2">
                <input
                  readOnly
                  value={shareUrl}
                  aria-label="Draft link"
                  onFocus={(e) => e.target.select()}
                  className="flex-1 min-w-0 h-9 px-3 rounded-lg bg-background border text-xs font-mono text-muted-foreground outline-none focus:border-ring"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-primary text-primary-foreground text-[13px] font-medium hover:bg-primary/90 transition-colors"
                >
                  {linkCopied ? <Check size={14} /> : <Copy size={14} />}
                  {linkCopied ? "Copied" : "Copy"}
                </button>
              </div>
              {!isPublic && !isReadOnly && (
                <p className="text-xs text-faint">
                  This link only works for you while the draft is private.
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground border border-dashed rounded-lg p-3">
              Save the draft first to get a shareable link.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}

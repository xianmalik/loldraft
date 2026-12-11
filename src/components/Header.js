"use client";

import {
  ChevronDown,
  Download,
  FolderOpen,
  Link2,
  LogIn,
  LogOut,
  Plus,
  RotateCcw,
  User,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import useDraftStore from "@/stores/draftStore";
import MyDraftsModal from "./MyDraftsModal";

const baseBtn =
  "inline-flex items-center gap-1.5 h-8 px-2.5 sm:px-3 rounded-lg text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none";
const ghostBtn = `${baseBtn} text-muted-foreground hover:text-foreground hover:bg-white/5`;
const outlineBtn = `${baseBtn} border border-input text-foreground hover:bg-white/5`;
const primaryBtn = `${baseBtn} bg-primary text-primary-foreground hover:bg-primary/90`;

export default function Header({
  user,
  avatarUrl,
  isReadOnly,
  onLogout,
  onLoginClick,
  onSave,
  onDownload,
  onReset,
  onShare,
}) {
  const [isDraftsModalOpen, setIsDraftsModalOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { blueTeamName, redTeamName } = useDraftStore();

  useEffect(() => {
    if (!confirmReset) return;
    const t = setTimeout(() => setConfirmReset(false), 3000);
    return () => clearTimeout(t);
  }, [confirmReset]);

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    onReset();
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <header
        data-export-hide
        className="sticky top-0 z-[100] border-b bg-background/90 backdrop-blur"
      >
        <nav className="max-w-[1600px] mx-auto px-4 lg:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <a href="/" className="flex items-center gap-2.5 shrink-0">
              <Image
                src="/assets/img/arena-draft-logo.png"
                alt=""
                width={28}
                height={28}
                className="w-7 h-7"
              />
              <span className="text-[15px] font-semibold tracking-tight">ArenaDraft</span>
            </a>
            <span className="hidden md:inline text-faint">/</span>
            <span className="hidden md:inline text-sm text-muted-foreground font-medium truncate">
              {blueTeamName} vs {redTeamName}
            </span>
            {isReadOnly && (
              <span className="hidden md:inline text-[11px] font-medium text-muted-foreground border rounded-md px-1.5 py-0.5">
                View only
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => (window.location.href = "/")}
              className={cn(ghostBtn, "hidden sm:inline-flex")}
            >
              <Plus size={15} />
              <span className="hidden lg:inline">New</span>
            </button>
            {!isReadOnly && (
              <button
                type="button"
                onClick={handleReset}
                className={cn(ghostBtn, confirmReset && "text-destructive hover:text-destructive")}
                title="Clear all picks and bans"
              >
                <RotateCcw size={15} />
                <span className={confirmReset ? "inline" : "hidden lg:inline"}>
                  {confirmReset ? "Confirm reset" : "Reset"}
                </span>
              </button>
            )}

            <div className="hidden sm:block w-px h-5 bg-border mx-1.5" />

            <button
              type="button"
              onClick={onDownload}
              className={outlineBtn}
              title="Export as image"
            >
              <Download size={15} />
              <span className="hidden sm:inline">Export</span>
            </button>
            <button type="button" onClick={onShare} className={outlineBtn} title="Share">
              <Link2 size={15} />
              <span className="hidden sm:inline">Share</span>
            </button>
            {!isReadOnly && (
              <button type="button" onClick={handleSave} disabled={isSaving} className={primaryBtn}>
                {isSaving ? "Saving…" : "Save"}
              </button>
            )}

            <div className="ml-1.5">
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-1 rounded-full p-0.5 pr-1 text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Avatar className="w-7 h-7">
                        {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
                        <AvatarFallback className="bg-secondary text-foreground font-semibold text-xs">
                          {user.email?.[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <ChevronDown size={14} />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-60">
                    <DropdownMenuLabel className="font-normal">
                      <p className="text-xs text-muted-foreground">Signed in as</p>
                      <p className="text-sm font-medium truncate">{user.email}</p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => (window.location.href = "/profile")}
                      className="gap-2.5 cursor-pointer"
                    >
                      <User size={15} className="text-muted-foreground" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setIsDraftsModalOpen(true)}
                      className="gap-2.5 cursor-pointer"
                    >
                      <FolderOpen size={15} className="text-muted-foreground" />
                      My drafts
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onLogout} className="gap-2.5 cursor-pointer">
                      <LogOut size={15} className="text-muted-foreground" />
                      Log out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <button type="button" onClick={onLoginClick} className={ghostBtn}>
                  <LogIn size={15} />
                  <span className="hidden sm:inline">Log in</span>
                </button>
              )}
            </div>
          </div>
        </nav>
      </header>

      <MyDraftsModal
        isOpen={isDraftsModalOpen}
        onClose={() => setIsDraftsModalOpen(false)}
        user={user}
      />
    </>
  );
}

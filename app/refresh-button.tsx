"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function RefreshButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleRefresh = () => {
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={handleRefresh}
      disabled={isPending}
      className="rounded-lg bg-slate-900/50 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-slate-900/70 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isPending ? "Refreshing..." : "Refresh now"}
    </button>
  );
}

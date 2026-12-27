"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FootballMatchData,
  MatchStatus,
  TOURNAMENT_INFO,
  WinnerSlot,
} from "@/lib/football-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  ExternalLink,
  Loader2,
  RefreshCw,
  Save,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";

export function FootballManager() {
  const [matches, setMatches] = useState<FootballMatchData[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<
    Record<
      string,
      {
        status: MatchStatus;
        scoreA: string;
        scoreB: string;
        winnerSlot: WinnerSlot;
        statusNote: string;
      }
    >
  >({});

  const loadMatches = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/football");
      if (!res.ok) throw new Error("Failed to fetch");
      const data: FootballMatchData[] = await res.json();
      setMatches(data);
      const nextDrafts: typeof drafts = {};
      for (const m of data) {
        nextDrafts[m.id] = {
          status: m.status,
          scoreA: m.scoreA !== null ? String(m.scoreA) : "",
          scoreB: m.scoreB !== null ? String(m.scoreB) : "",
          winnerSlot: m.winnerSlot || null,
          statusNote: m.statusNote || "",
        };
      }
      setDrafts(nextDrafts);
    } catch {
      toast.error("Could not load football tournament fixtures");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMatches();
  }, []);

  const updateDraft = (
    id: string,
    patch: Partial<(typeof drafts)[string]>
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        ...patch,
      },
    }));
  };

  const handleSaveMatch = async (matchId: string) => {
    const draft = drafts[matchId];
    if (!draft) return;

    setSavingId(matchId);
    try {
      const res = await fetch(`/api/admin/football/${matchId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: draft.status,
          scoreA: draft.scoreA === "" ? null : Number(draft.scoreA),
          scoreB: draft.scoreB === "" ? null : Number(draft.scoreB),
          winnerSlot: draft.status === "completed" ? draft.winnerSlot : null,
          statusNote: draft.statusNote || null,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Update failed");
      }

      toast.success(`Saved ${matchId} & refreshed knockout bracket`);
      await loadMatches();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save match");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-amber-200/80 bg-amber-50/40">
        <CardContent className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-bold text-gray-900">
              <Trophy className="h-4 w-4 text-amber-600" />
              <span>{TOURNAMENT_INFO.title}</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Marking a match &ldquo;Completed&rdquo; with an official Winner
              automatically advances that team into the next Quarter-Final,
              Semi-Final, or Final slot.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadMatches}
              disabled={loading}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Button asChild size="sm" className="bg-amber-600 hover:bg-amber-700">
              <Link href="/football" target="_blank">
                <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                View Live Page
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="py-12 text-center text-sm text-muted-foreground">
          Loading tournament fixtures...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {matches.map((match) => {
            const draft = drafts[match.id];
            if (!draft) return null;
            const teamA = match.resolvedTeamA || match.teamA;
            const teamB = match.resolvedTeamB || match.teamB;
            const isSaving = savingId === match.id;

            return (
              <Card key={match.id} className="border-border/80">
                <CardHeader className="pb-3 border-b border-border/60">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="font-bold">
                        {match.id}
                      </Badge>
                      <CardTitle className="text-sm font-bold">
                        {match.roundLabel}
                      </CardTitle>
                    </div>
                    <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {match.dateLabel} · {match.timeLabel}
                    </span>
                  </div>
                </CardHeader>

                <CardContent className="pt-4 space-y-4">
                  {/* Teams & Score Row */}
                  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                    <div>
                      <div className="text-xs font-bold text-gray-900 truncate">
                        {teamA}
                      </div>
                      {match.resolvedTeamALoc && (
                        <div className="text-[11px] text-muted-foreground">
                          {match.resolvedTeamALoc}
                        </div>
                      )}
                      <Input
                        type="number"
                        min={0}
                        placeholder="Score A"
                        value={draft.scoreA}
                        onChange={(e) =>
                          updateDraft(match.id, { scoreA: e.target.value })
                        }
                        className="mt-1.5 h-8 text-xs"
                      />
                    </div>

                    <div className="text-xs font-bold text-muted-foreground px-1 pt-5">
                      VS
                    </div>

                    <div>
                      <div className="text-xs font-bold text-gray-900 truncate text-right">
                        {teamB}
                      </div>
                      {match.resolvedTeamBLoc && (
                        <div className="text-[11px] text-muted-foreground text-right">
                          {match.resolvedTeamBLoc}
                        </div>
                      )}
                      <Input
                        type="number"
                        min={0}
                        placeholder="Score B"
                        value={draft.scoreB}
                        onChange={(e) =>
                          updateDraft(match.id, { scoreB: e.target.value })
                        }
                        className="mt-1.5 h-8 text-xs text-right"
                      />
                    </div>
                  </div>

                  {/* Status + Official Winner + Note */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="text-[11px] font-medium text-muted-foreground block mb-1">
                        Status
                      </label>
                      <Select
                        value={draft.status}
                        onValueChange={(val) =>
                          updateDraft(match.id, {
                            status: val as MatchStatus,
                            ...(val !== "completed" ? { winnerSlot: null } : {}),
                          })
                        }
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="upcoming">Upcoming</SelectItem>
                          <SelectItem value="live">Live Now</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-[11px] font-medium text-muted-foreground block mb-1">
                        Confirmed Winner
                      </label>
                      <Select
                        value={draft.winnerSlot || "none"}
                        disabled={draft.status !== "completed"}
                        onValueChange={(val) =>
                          updateDraft(match.id, {
                            winnerSlot:
                              val === "A" || val === "B" ? val : null,
                          })
                        }
                      >
                        <SelectTrigger className="h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Pending</SelectItem>
                          <SelectItem value="A">{teamA}</SelectItem>
                          <SelectItem value="B">{teamB}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label className="text-[11px] font-medium text-muted-foreground block mb-1">
                        Note (e.g. FT / Pens)
                      </label>
                      <Input
                        value={draft.statusNote}
                        onChange={(e) =>
                          updateDraft(match.id, { statusNote: e.target.value })
                        }
                        placeholder="FT / Pens 4-3"
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-1">
                    <Button
                      type="button"
                      size="sm"
                      disabled={isSaving}
                      onClick={() => handleSaveMatch(match.id)}
                      className="bg-amber-600 hover:bg-amber-700 text-white h-8 text-xs"
                    >
                      {isSaving ? (
                        <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5 mr-1.5" />
                      )}
                      Save {match.id}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

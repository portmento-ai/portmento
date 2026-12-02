"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MessageSquarePlus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ReviewStatusBadge } from "@/components/shared/eval-badges";
import { formatDateTime } from "@/lib/utils";
import { submitReview, getReviewLog } from "@/lib/actions/eval-runs";
import { cn } from "@/lib/utils";
import type { EvalScenarioResultDetail, EvalReviewLog } from "@/types/evals";

interface ReviewPanelProps {
  result: EvalScenarioResultDetail;
  reviewLog: EvalReviewLog[];
  reviewerUserNanoId: string;
}

function StarRating({ value, onChange }: { value: number | null; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState<number | null>(null);
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onMouseEnter={() => setHovered(n)}
          onMouseLeave={() => setHovered(null)}
          onClick={() => onChange(n)}
          className="p-0.5"
        >
          <Star
            className={cn(
              "h-5 w-5 transition-colors",
              (hovered ?? value ?? 0) >= n
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground",
            )}
          />
        </button>
      ))}
    </div>
  );
}

export function ReviewPanel({ result, reviewLog, reviewerUserNanoId }: ReviewPanelProps) {
  const [action, setAction] = useState("approved");
  const [score, setScore] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await submitReview(result.nanoId, {
      action,
      score: score ?? undefined,
      notes: notes || undefined,
      reviewerUserNanoId,
    });
    setLoading(false);
    if (res.success) {
      toast.success("Review submitted");
      setNotes("");
    } else {
      toast.error(res.error);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Human Review</CardTitle>
            <ReviewStatusBadge status={result.reviewStatus} />
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Action</Label>
              <Select value={action} onValueChange={setAction}>
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="approved">Approve</SelectItem>
                  <SelectItem value="rejected">Reject</SelectItem>
                  <SelectItem value="disputed">Dispute</SelectItem>
                  <SelectItem value="skipped">Skip</SelectItem>
                  <SelectItem value="note_added">Add note</SelectItem>
                  <SelectItem value="score_changed">Change score</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Score (optional)</Label>
              <StarRating value={score} onChange={setScore} />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Notes</Label>
              <Textarea
                rows={3}
                placeholder="Add adjudication notes..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="text-sm resize-none"
              />
            </div>

            <Button type="submit" size="sm" disabled={loading} className="w-full">
              <MessageSquarePlus className="h-3.5 w-3.5 mr-1.5" />
              {loading ? "Submitting..." : "Submit review"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {reviewLog.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Adjudication history</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {reviewLog.map((entry, i) => (
                <div key={entry.id}>
                  {i > 0 && <Separator className="mb-3" />}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-medium capitalize">
                          {entry.action.replace("_", " ")}
                        </span>
                        {entry.newReviewStatus && (
                          <ReviewStatusBadge status={entry.newReviewStatus} />
                        )}
                        {entry.newScore != null && (
                          <span className="text-xs text-muted-foreground">
                            Score: {entry.newScore}/5
                          </span>
                        )}
                      </div>
                      {entry.notes && (
                        <p className="mt-1 text-xs text-muted-foreground">{entry.notes}</p>
                      )}
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {entry.reviewedByName} · {formatDateTime(entry.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

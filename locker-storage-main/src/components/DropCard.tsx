import { Drop } from "@/lib/drops";
import { Badge } from "@/components/ui/badge";
import { Mic, File, Video, Link2 } from "lucide-react";
import { differenceInDays } from "date-fns";
import { useState, useEffect } from "react";
import { resolveFileUrl } from "@/lib/storage";

interface DropCardProps {
  drop: Drop;
  onClick: (drop: Drop) => void;
}

const DropCard = ({ drop, onClick }: DropCardProps) => {
  const daysOld = differenceInDays(new Date(), new Date(drop.created_at));
  const isExpiring = daysOld >= 20;
  const daysLeft = 30 - daysOld;
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (drop.file_url) {
      resolveFileUrl(drop.file_url).then(setResolvedUrl);
    }
  }, [drop.file_url]);

  const displayUrl = resolvedUrl || drop.file_url;

  return (
    <button
      onClick={() => onClick(drop)}
      className={`w-full text-left rounded-xl border border-border bg-card p-3 transition-colors ${
        isExpiring ? "opacity-60" : ""
      }`}
    >
      {drop.type === "image" && displayUrl && (
        <div className="mb-2 overflow-hidden rounded-lg">
          <img src={displayUrl} alt="Drop" className="w-full object-cover" loading="lazy" />
        </div>
      )}

      {drop.type === "video" && displayUrl && (
        <div className="mb-2 overflow-hidden rounded-lg">
          <video src={displayUrl} className="w-full object-cover" muted preload="metadata" />
          <div className="flex items-center gap-1 mt-1">
            <Video className="h-3 w-3 text-muted-foreground" />
            <span className="text-[10px] text-muted-foreground">Video</span>
          </div>
        </div>
      )}

      {drop.type === "link" && (
        <div className="mb-2 space-y-1">
          <div className="flex items-center gap-1.5">
            <Link2 className="h-3 w-3 text-primary shrink-0" />
            <p className="text-sm font-medium text-foreground line-clamp-2">
              {drop.metadata?.title || drop.content}
            </p>
          </div>
          {drop.metadata?.description && (
            <p className="text-xs text-muted-foreground line-clamp-2">{drop.metadata.description}</p>
          )}
        </div>
      )}

      {drop.type === "text" && (
        <p className="text-sm text-foreground line-clamp-6 whitespace-pre-wrap">{drop.content}</p>
      )}

      {drop.type === "audio" && (
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
            <Mic className="h-4 w-4 text-foreground" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-foreground truncate">{drop.metadata?.filename || "Voice memo"}</p>
            {drop.metadata?.duration && (
              <p className="text-[10px] text-muted-foreground">{Math.floor(drop.metadata.duration / 60)}:{(drop.metadata.duration % 60).toString().padStart(2, "0")}</p>
            )}
          </div>
        </div>
      )}

      {drop.type === "file" && (
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted">
            <File className="h-4 w-4 text-foreground" />
          </div>
          <p className="text-sm text-foreground truncate">{drop.metadata?.filename || "File"}</p>
        </div>
      )}

      <div className="mt-2 flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground">
          {new Date(drop.created_at).toLocaleDateString()}
        </span>
        {isExpiring && (
          <Badge variant="destructive" className="text-[10px] px-1.5 py-0">
            {daysLeft <= 0 ? "Expired" : `${daysLeft}d left`}
          </Badge>
        )}
      </div>
    </button>
  );
};

export default DropCard;

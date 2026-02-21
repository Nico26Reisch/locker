import { Drop } from "@/lib/drops";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2, Download, Copy } from "lucide-react";
import { deleteDrop } from "@/lib/drops";
import { resolveFileUrl } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useState, useEffect } from "react";

interface DropDetailProps {
  drop: Drop | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted: () => void;
}

const DropDetail = ({ drop, open, onOpenChange, onDeleted }: DropDetailProps) => {
  const { toast } = useToast();
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (drop?.file_url) {
      resolveFileUrl(drop.file_url).then(setResolvedUrl);
    } else {
      setResolvedUrl(null);
    }
  }, [drop?.id, drop?.file_url]);

  if (!drop) return null;

  const displayUrl = resolvedUrl || drop.file_url;

  const handleDelete = () => {
    deleteDrop(drop.id);
    onDeleted();
    onOpenChange(false);
  };

  const handleCopy = async () => {
    const content = drop.content || drop.file_url || "";
    try {
      await navigator.clipboard.writeText(content);
      toast({ title: "Copied to clipboard" });
    } catch {
      toast({ title: "Copy failed", variant: "destructive" });
    }
  };

  const handleDownload = async () => {
    if (displayUrl) {
      const a = document.createElement("a");
      a.href = displayUrl;
      a.download = drop.metadata?.filename || "download";
      a.click();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md mx-auto">
        <DialogHeader>
          <DialogTitle className="capitalize">{drop.type} Drop</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {drop.type === "image" && displayUrl && (
            <img src={displayUrl} alt="Drop" className="w-full rounded-lg" />
          )}
          {drop.type === "video" && displayUrl && (
            <video controls className="w-full rounded-lg" src={displayUrl} preload="auto" />
          )}
          {drop.type === "link" && (
            <a href={drop.content || "#"} target="_blank" rel="noopener noreferrer" className="block text-primary hover:underline break-all">
              {drop.content}
            </a>
          )}
          {drop.type === "text" && (
            <p className="text-sm text-foreground whitespace-pre-wrap">{drop.content}</p>
          )}
          {drop.type === "audio" && displayUrl && (
            <audio controls className="w-full" src={displayUrl} preload="auto" />
          )}
          {drop.type === "file" && (
            <p className="text-sm text-muted-foreground">{drop.metadata?.filename || "File"}</p>
          )}
          <p className="text-xs text-muted-foreground">
            Dropped {format(new Date(drop.created_at), "MMM d, yyyy 'at' h:mm a")}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleCopy} className="flex-1">
              <Copy className="h-4 w-4 mr-1" /> Copy
            </Button>
            {displayUrl && (
              <Button variant="outline" size="sm" onClick={handleDownload} className="flex-1">
                <Download className="h-4 w-4 mr-1" /> Save
              </Button>
            )}
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DropDetail;

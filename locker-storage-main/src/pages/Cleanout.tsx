import { useState, useEffect } from "react";
import { getOldDrops, deleteDrops, Drop } from "@/lib/drops";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Share2, Trash2, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

const Cleanout = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [drops, setDrops] = useState<Drop[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    setDrops(getOldDrops(30));
  }, []);

  const toggleSelect = (id: string) => {
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };

  const handleTrash = (ids: string[]) => {
    deleteDrops(ids);
    setDrops((prev) => prev.filter((d) => !ids.includes(d.id)));
    setSelected(new Set());
    toast({ title: `${ids.length} item(s) removed` });
  };

  const handleKeep = async (drop: Drop) => {
    const content = drop.content || drop.file_url || "";
    if (navigator.share) {
      await navigator.share({ text: content });
    } else {
      await navigator.clipboard.writeText(content);
      toast({ title: "Copied to clipboard" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => navigate("/")}><ArrowLeft className="h-5 w-5" /></Button>
            <h1 className="text-lg font-bold text-foreground">Monthly Clean-out</h1>
          </div>
          {selected.size > 0 && (
            <Button variant="destructive" size="sm" onClick={() => handleTrash(Array.from(selected))}>
              <Trash2 className="h-4 w-4 mr-1" /> Trash ({selected.size})
            </Button>
          )}
        </div>
      </header>
      <main className="px-4 py-4 space-y-3 pb-20">
        {drops.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground py-20">Nothing to clean out! 🎉</p>
        ) : (
          drops.map((drop) => (
            <div key={drop.id} className={`flex items-center gap-3 rounded-xl border p-3 transition-colors ${selected.has(drop.id) ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
              <button onClick={() => toggleSelect(drop.id)} className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${selected.has(drop.id) ? "border-primary bg-primary" : "border-muted-foreground/30"}`}>
                {selected.has(drop.id) && <Check className="h-3 w-3 text-primary-foreground" />}
              </button>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate capitalize">{drop.type}</p>
                <p className="text-xs text-muted-foreground truncate">{drop.content || drop.metadata?.filename || "—"}</p>
                <p className="text-[10px] text-muted-foreground">{format(new Date(drop.created_at), "MMM d, yyyy")}</p>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleKeep(drop)}><Share2 className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleTrash([drop.id])}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  );
};

export default Cleanout;

import { useState, useCallback } from "react";
import { getAllDrops, Drop } from "@/lib/drops";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Plus, Trash2, Settings } from "lucide-react";
import DropCard from "@/components/DropCard";
import QuickDrop from "@/components/QuickDrop";
import DropDetail from "@/components/DropDetail";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { differenceInDays } from "date-fns";

const Dashboard = () => {
  const navigate = useNavigate();
  const [drops, setDrops] = useState<Drop[]>(getAllDrops);
  const [search, setSearch] = useState("");
  const [quickDropOpen, setQuickDropOpen] = useState(false);
  const [selectedDrop, setSelectedDrop] = useState<Drop | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const refresh = useCallback(() => setDrops(getAllDrops()), []);

  const filtered = drops.filter((d) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return d.content?.toLowerCase().includes(q) || d.type.includes(q) || d.metadata?.title?.toLowerCase().includes(q) || d.metadata?.filename?.toLowerCase().includes(q);
  });

  const hasOldDrops = drops.some((d) => differenceInDays(new Date(), new Date(d.created_at)) > 30);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border pt-[max(env(safe-area-inset-top),12px)]">
        <div className="flex items-center justify-between px-4 py-3">
          <h1 className="text-lg font-bold tracking-tight text-foreground">Locker</h1>
          <div className="flex items-center gap-1">
            {hasOldDrops && (
              <Button variant="ghost" size="icon" onClick={() => navigate("/cleanout")} className="text-destructive">
                <Trash2 className="h-5 w-5" />
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={() => navigate("/settings")}>
              <Settings className="h-5 w-5" />
            </Button>
          </div>
        </div>
        <div className="px-4 pb-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search drops..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-muted border-0 h-9" />
          </div>
        </div>
      </header>

      <main className="px-4 py-4">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-muted-foreground text-sm">{drops.length === 0 ? "Your locker is empty. Drop something!" : "No drops match your search."}</p>
          </div>
        ) : (
          <div className="masonry-grid">
            <AnimatePresence>
              {filtered.map((drop, i) => (
                <motion.div key={drop.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: i * 0.03 }}>
                  <DropCard drop={drop} onClick={(d) => { setSelectedDrop(d); setDetailOpen(true); }} />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      <button onClick={() => setQuickDropOpen(true)} className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary shadow-lg shadow-primary/30 active:scale-90 transition-transform">
        <Plus className="h-6 w-6 text-primary-foreground" />
      </button>

      <QuickDrop open={quickDropOpen} onOpenChange={setQuickDropOpen} onDropCreated={refresh} />
      <DropDetail drop={selectedDrop} open={detailOpen} onOpenChange={setDetailOpen} onDeleted={refresh} />
    </div>
  );
};

export default Dashboard;

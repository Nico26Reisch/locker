import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sun, Moon, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Switch } from "@/components/ui/switch";
import { clearAllDrops, getRetentionDays, setRetentionDays } from "@/lib/drops";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const RETENTION_OPTIONS = [
  { label: "24h", value: "1" },
  { label: "7d", value: "7" },
  { label: "14d", value: "14" },
  { label: "28d", value: "28" },
  { label: "Never", value: "never" },
] as const;

const Settings = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [dark, setDark] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("locker_theme");
      if (stored === "light") return false;
      return true; // default dark
    }
    return true;
  });
  const [retention, setRetention] = useState(() => {
    const d = getRetentionDays();
    return d === Infinity ? "never" : String(d);
  });
  const [clearConfirm, setClearConfirm] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("locker_theme", dark ? "dark" : "light");
  }, [dark]);

  const handleRetentionChange = (val: string) => {
    if (!val) return;
    setRetention(val);
    const days = val === "never" ? Infinity : parseInt(val);
    setRetentionDays(val === "never" ? "never" : parseInt(val));
    toast({ title: `Auto-clear: ${val === "never" ? "never" : val === "1" ? "24 hours" : `${val} days`}` });
  };

  const handleClearAll = () => {
    clearAllDrops();
    setClearConfirm(false);
    toast({ title: "Locker cleared", description: "All drops have been removed." });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border pt-[max(env(safe-area-inset-top),12px)]">
        <div className="flex items-center gap-2 px-4 py-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-lg font-bold text-foreground">Settings</h1>
        </div>
      </header>

      <main className="px-4 py-6 space-y-6">
        {/* Appearance */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Appearance</h2>
          <div className="flex items-center justify-between rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              {dark ? <Moon className="h-5 w-5 text-foreground" /> : <Sun className="h-5 w-5 text-foreground" />}
              <div>
                <p className="text-sm font-medium text-foreground">Dark Mode</p>
                <p className="text-xs text-muted-foreground">{dark ? "On" : "Off"}</p>
              </div>
            </div>
            <Switch checked={dark} onCheckedChange={setDark} />
          </div>
        </div>

        {/* Auto-Clear */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Auto-Clear Timer</h2>
          <p className="text-xs text-muted-foreground">Drops older than this are automatically removed.</p>
          <ToggleGroup
            type="single"
            value={retention}
            onValueChange={handleRetentionChange}
            className="w-full justify-between"
          >
            {RETENTION_OPTIONS.map((opt) => (
              <ToggleGroupItem
                key={opt.value}
                value={opt.value}
                className="flex-1 text-sm font-medium data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
              >
                {opt.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {/* Danger Zone */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-destructive">Danger Zone</h2>
          <button
            onClick={() => setClearConfirm(true)}
            className="flex w-full items-center gap-3 rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-left transition-colors hover:bg-destructive/10"
          >
            <Trash2 className="h-5 w-5 text-destructive" />
            <div>
              <p className="text-sm font-medium text-destructive">Clear Entire Locker</p>
              <p className="text-xs text-muted-foreground">Permanently remove all drops</p>
            </div>
          </button>
        </div>

        {/* About */}
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">About</h2>
          <div className="rounded-xl border border-border bg-card p-4 space-y-2">
            <p className="text-sm font-medium text-foreground">Locker</p>
            <p className="text-xs text-muted-foreground">Your digital staging area. All data is stored locally on this device.</p>
          </div>
          <p className="text-[10px] text-muted-foreground/50 text-center pt-2">NR Digital</p>
        </div>
      </main>

      <Dialog open={clearConfirm} onOpenChange={setClearConfirm}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Clear Locker?</DialogTitle>
            <DialogDescription>This will permanently delete all your drops. This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setClearConfirm(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleClearAll}>Clear Everything</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Settings;

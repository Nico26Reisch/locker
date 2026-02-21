import { useState } from "react";
import LockScreen from "@/pages/LockScreen";
import Dashboard from "@/pages/Dashboard";

const Index = () => {
  const [locked, setLocked] = useState(true);

  if (locked) {
    return <LockScreen onUnlock={() => setLocked(false)} />;
  }

  return <Dashboard />;
};

export default Index;

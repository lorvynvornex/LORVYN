import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Brand } from "../components/Brand";
import { enterDemo } from "../lib/api";

export default function DemoEntry() {
  const navigate = useNavigate();
  const [message,setMessage] = useState("Preparing the LORVYN demo workspace...");
  useEffect(() => {
    let alive = true;
    enterDemo()
      .then(() => { if (alive) navigate("/app", { replace: true }); })
      .catch(() => { if (alive) { setMessage("Opening the local preview workspace..."); navigate("/app?preview=1", { replace: true }); } });
    return () => { alive = false; };
  }, [navigate]);
  return <main className="grid min-h-screen place-items-center bg-[#09090d] text-white">
    <div className="text-center"><div className="mb-6 flex justify-center"><Brand/></div><div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-violet-300/20 border-t-violet-300"/><p className="text-xs text-white/45">{message}</p></div>
  </main>;
}

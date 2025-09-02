import { useEffect, useState } from "react";

export default function Toast({ message, duration=2000, onClose }) {
  const [open, setOpen] = useState(Boolean(message));
  useEffect(() => {
    if (!message) return;
    setOpen(true);
    const t = setTimeout(() => { setOpen(false); onClose?.(); }, duration);
    return () => clearTimeout(t);
  }, [message]);
  if (!open) return null;
  return <div className="toast">{message}</div>
}

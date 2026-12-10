import { useEffect } from 'react';

export default function Notice({ text, onClose, kind }) {
  useEffect(() => {
    if (!text) return;
    const timer = setTimeout(onClose, 6000);
    return () => clearTimeout(timer);
  }, [text, onClose]);

  if (!text) return null;
  return (
    <div className={`notice${kind ? ` ${kind}` : ''}`} role={kind ? 'status' : 'alert'}>
      <span>{text}</span>
      <button onClick={onClose} aria-label="Закрыть">×</button>
    </div>
  );
}

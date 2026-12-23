/* HeartPin · shared UI atoms */
import { useState, useEffect } from "react";
import { CHAR } from "../chars.js";

export function Avatar({ who, size = 44, ring }) {
  const c = CHAR[who] || CHAR.bara;
  return (
    <img
      src={c.src} alt={c.name} className="hp-avatar"
      style={{ width: size, height: size, outline: ring ? `3px solid ${ring}` : "none" }}
    />
  );
}

// placeholder photo: soft tinted stripes + monospace caption (real photos via photo.src)
export function Photo({ photo, className = "", onClick }) {
  const ratio = (photo && photo.ratio) || "4/3";
  const tint = (photo && photo.tint) || "cool";
  const src = photo && photo.src;
  const style = { aspectRatio: ratio.replace("/", " / ") };
  if (src) { style.backgroundImage = `url(${src})`; style.backgroundSize = "cover"; style.backgroundPosition = "center"; }
  return (
    <div
      className={`hp-photo tint-${tint} ${src ? "has-img" : ""} ${onClick ? "is-tap" : ""} ${className}`}
      style={style} onClick={onClick}
    >
      {!src && <span className="hp-photo-cap">{photo ? photo.label : "사진"}</span>}
    </div>
  );
}

export function Speech({ who, text, compact, editable, onSave }) {
  const c = CHAR[who] || CHAR.bara;
  const tone = who === "bara" ? "bara" : "nyong";
  const [ed, setEd] = useState(false);
  const [val, setVal] = useState(text);
  useEffect(() => { setVal(text); }, [text]);
  const commit = () => { setEd(false); if (val.trim() && val !== text && onSave) onSave(val.trim()); else setVal(text); };
  return (
    <div className={`hp-speech tone-${tone} ${compact ? "compact" : ""} ${editable ? "editable" : ""}`}>
      <Avatar who={who} size={compact ? 34 : 46} />
      <div className="hp-bubble">
        <span className="hp-who">
          {c.name}
          {editable && !ed && <button className="hp-edit-pen" type="button" onClick={() => setEd(true)} aria-label="대사 편집">✎</button>}
        </span>
        {ed
          ? <textarea
              className="hp-bubble-edit" value={val} autoFocus rows={2}
              onChange={(e) => setVal(e.target.value)} onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); commit(); }
                else if (e.key === "Escape") { setVal(text); setEd(false); }
              }}
            />
          : <p className={editable ? "tap" : ""} onClick={editable ? () => setEd(true) : undefined}>{text}</p>}
      </div>
    </div>
  );
}

export function Chip({ children, tint, active, onClick }) {
  return (
    <button className={`hp-chip ${tint ? "t-" + tint : ""} ${active ? "active" : ""}`} onClick={onClick} type="button">
      {children}
    </button>
  );
}

const ICONS = {
  map: <><path d="m3 6 5-3 8 3 5-3v15l-5 3-8-3-5 3Z" /><path d="M8 3v15M16 6v15" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m5 18 5-5 4 4 2-2 3 3" /></>,
  inbox: <><path d="M4 7h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" /><path d="M8 7V4h8v3M8 14h2l2 2 2-2h2" /></>,
  pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  plane: <><path d="M21 16 3 11l7-2 3-6 2 1-1 6 5 2Z" /><path d="m10 14-2 5 2 1 4-5" /></>,
  camera: <><path d="M5 7h3l2-3h4l2 3h3a2 2 0 0 1 2 2v9H3V9a2 2 0 0 1 2-2Z" /><circle cx="12" cy="13" r="4" /></>,
  sparkle: <><path d="m12 3 1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5Z" /><path d="m18 15 .8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8Z" /></>,
  play: <path d="m9 6 9 6-9 6Z" />,
  pause: <path d="M9 7v10M15 7v10" />,
  star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z" />,
  warning: <><path d="M12 3 2.8 20h18.4Z" /><path d="M12 9v5M12 17h.01" /></>,
  loader: <path d="M20 12a8 8 0 1 1-2.3-5.7" />,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 10h18" /></>,
  check: <path d="m5 12 4 4L19 6" />,
};

export function Icon({ name, size = 18, className = "", decorative = true }) {
  const glyph = ICONS[name];
  if (!glyph) return null;
  return (
    <svg
      className={`hp-icon ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={decorative ? "true" : undefined}
      focusable="false"
    >
      {glyph}
    </svg>
  );
}

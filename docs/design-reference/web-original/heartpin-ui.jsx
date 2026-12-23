/* HeartPin · shared UI atoms */
(function () {
  const { createElement: h, useState, useEffect } = React;

  const CHAR = {
    bara: { src: "assets/bara.webp", name: "바라" },
    nyong: { src: "assets/nyong.jpeg", name: "뇽이" }
  };

  function Avatar({ who, size = 44, ring }) {
    const c = CHAR[who] || CHAR.bara;
    return h("img", {
      src: c.src, alt: c.name, className: "hp-avatar",
      style: { width: size, height: size, outline: ring ? `3px solid ${ring}` : "none" }
    });
  }

  // placeholder photo: soft tinted stripes + monospace caption
  function Photo({ photo, className = "", onClick }) {
    const ratio = (photo && photo.ratio) || "4/3";
    const tint = (photo && photo.tint) || "cool";
    const src = photo && photo.src;
    const style = { aspectRatio: ratio.replace("/", " / ") };
    if (src) { style.backgroundImage = `url(${src})`; style.backgroundSize = "cover"; style.backgroundPosition = "center"; }
    return h("div", {
      className: `hp-photo tint-${tint} ${src ? "has-img" : ""} ${onClick ? "is-tap" : ""} ${className}`,
      style, onClick
    },
      !src && h("span", { className: "hp-photo-cap" }, photo ? photo.label : "사진")
    );
  }

  function Speech({ who, text, compact, editable, onSave }) {
    const c = CHAR[who] || CHAR.bara;
    const tone = who === "bara" ? "bara" : "nyong";
    const [ed, setEd] = useState(false);
    const [val, setVal] = useState(text);
    useEffect(() => { setVal(text); }, [text]);
    const commit = () => { setEd(false); if (val.trim() && val !== text && onSave) onSave(val.trim()); else setVal(text); };
    return h("div", { className: `hp-speech tone-${tone} ${compact ? "compact" : ""} ${editable ? "editable" : ""}` },
      h(Avatar, { who, size: compact ? 34 : 46 }),
      h("div", { className: "hp-bubble" },
        h("span", { className: "hp-who" }, c.name, editable && !ed && h("button", { className: "hp-edit-pen", type: "button", onClick: () => setEd(true), "aria-label": "대사 편집" }, "✎")),
        ed
          ? h("textarea", { className: "hp-bubble-edit", value: val, autoFocus: true, rows: 2,
              onChange: (e) => setVal(e.target.value), onBlur: commit,
              onKeyDown: (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); commit(); } else if (e.key === "Escape") { setVal(text); setEd(false); } } })
          : h("p", { className: editable ? "tap" : "", onClick: editable ? () => setEd(true) : undefined }, text)
      )
    );
  }

  function Chip({ children, tint, active, onClick }) {
    return h("button", {
      className: `hp-chip ${tint ? "t-" + tint : ""} ${active ? "active" : ""}`,
      onClick, type: "button"
    }, children);
  }

  function IconBtn({ children, label, onClick, disabled, tone }) {
    return h("button", {
      className: `hp-iconbtn ${tone ? "tone-" + tone : ""}`, onClick, disabled,
      "aria-label": label, title: label, type: "button"
    }, children);
  }

  Object.assign(window, { HPAvatar: Avatar, HPPhoto: Photo, HPSpeech: Speech, HPChip: Chip, HPIconBtn: IconBtn, HP_CHAR: CHAR });
})();

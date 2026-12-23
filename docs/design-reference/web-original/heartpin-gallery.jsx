/* HeartPin · Moment viewer — docked over the map area, ‹ 사진 › pager */
(function () {
  const { createElement: h } = React;
  const { HPPhoto } = window;

  function Gallery({ spot, photoIndex, onClose, onSelect, onPrev, onNext }) {
    if (!spot) return null;
    const photo = spot.photos[photoIndex];
    const many = spot.photos.length > 1;
    return h("div", { className: "hp-gallery", onClick: onClose },
      h("div", { className: "hp-gallery-inner", onClick: (e) => e.stopPropagation() },
        h("div", { className: "hp-gallery-top" },
          h("div", null,
            h("div", { className: "hp-gallery-spot" }, spot.name),
            h("div", { className: "hp-gallery-meta" }, `${spot.dayLabel} · ${spot.time}`)
          ),
          h("button", { className: "hp-gallery-close", onClick: onClose, type: "button", "aria-label": "닫기" }, "✕")
        ),
        h("div", { className: "hp-gallery-stage" },
          many && h("button", { className: "hp-gallery-arrow left", onClick: onPrev, type: "button", disabled: photoIndex === 0, "aria-label": "이전 사진" }, "‹"),
          h(HPPhoto, { photo, className: "hp-gallery-photo" }),
          many && h("button", { className: "hp-gallery-arrow right", onClick: onNext, type: "button", disabled: photoIndex === spot.photos.length - 1, "aria-label": "다음 사진" }, "›")
        ),
        // explicit  ‹ 사진 N/M ›  pager (only when the spot has multiple moments)
        many && h("div", { className: "hp-gallery-pager" },
          h("button", { className: "hp-pager-btn", onClick: onPrev, type: "button", disabled: photoIndex === 0, "aria-label": "이전 사진" }, "‹"),
          h("span", { className: "hp-pager-label" }, "사진 ", h("b", null, photoIndex + 1), " / ", spot.photos.length),
          h("button", { className: "hp-pager-btn", onClick: onNext, type: "button", disabled: photoIndex === spot.photos.length - 1, "aria-label": "다음 사진" }, "›")
        ),
        h("div", { className: "hp-gallery-react" },
          h("img", { src: window.HP_CHAR.nyong.src, className: "hp-avatar", style: { width: 40, height: 40 }, alt: "뇽이" }),
          h("p", null, spot.reaction)
        ),
        many && h("div", { className: "hp-gallery-strip" },
          spot.photos.map((p, i) => h("button", {
            key: i, type: "button",
            className: `hp-gallery-thumb ${i === photoIndex ? "on" : ""}`,
            onClick: () => onSelect(i)
          }, h(HPPhoto, { photo: p })))
        )
      )
    );
  }

  window.HPGallery = Gallery;
})();

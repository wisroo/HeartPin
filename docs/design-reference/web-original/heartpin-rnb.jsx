/* HeartPin · RNB record panel (overview list + card-news deck) */
(function () {
  const { createElement: h, useState, useEffect } = React;
  const { HPPhoto, HPSpeech, HPChip } = window;

  function CollapsedRail({ onExpand }) {
    return h("div", { className: "hp-rnb-rail" },
      h("button", { className: "hp-rail-btn", onClick: onExpand, type: "button", "aria-label": "기록 패널 펼치기" }, "‹"),
      h("div", { className: "hp-rail-text" }, "우리 기록"),
      h("img", { src: window.HP_CHAR.bara.src, className: "hp-rail-char", alt: "바라" })
    );
  }

  function Overview({ regions, region, onRegion, trips, onSelectTrip }) {
    return h("div", { className: "hp-rnb-body" },
      h("div", { className: "hp-rnb-head" },
        h("div", null,
          h("h2", { className: "hp-rnb-title" }, "우리 둘의 여정"),
          h("p", { className: "hp-rnb-sub" }, "핀을 눌러 그날로 떠나거나, 아래에서 골라봐")
        )
      ),
      h("div", { className: "hp-seg" },
        Object.values(regions).map((r) =>
          h("button", { key: r.key, type: "button", className: `hp-seg-btn ${region === r.key ? "on" : ""}`, onClick: () => onRegion(r.key) }, r.label)
        )
      ),
      h("div", { className: "hp-trip-list" },
        trips.map((t) => {
          const n = window.HP_ORDERED(t).length;
          const photos = window.HP_ORDERED(t).reduce((a, s) => a + s.photos.length, 0);
          return h("button", { key: t.id, type: "button", className: "hp-trip-card", onClick: () => onSelectTrip(t.id) },
            h(HPPhoto, { photo: t.cover, className: "hp-trip-cover" }),
            h("div", { className: "hp-trip-meta" },
              h("div", { className: "hp-trip-name" }, t.title),
              h("div", { className: "hp-trip-date" }, t.dateLabel),
              h("div", { className: "hp-trip-stats" }, `Spot ${n} · 사진 ${photos}`),
              h("div", { className: "hp-trip-tags" }, t.tags.map((tg) => h("span", { key: tg, className: "hp-tag" }, "#" + tg)))
            ),
            h("span", { className: "hp-trip-go" }, "여정 열기 →")
          );
        })
      ),
      h("div", { className: "hp-rnb-foot" },
        h(HPSpeech, { who: "bara", text: "사진을 불러오면 날짜·장소별로 정리해 둘게. 오늘은 어디부터 다시 가볼까?", compact: true })
      )
    );
  }

  function Deck({ trip, spots, spotIndex, onBack, onSelectSpot, onPrev, onNext, onOpenGallery, onPlayJourney, onEditSpot }) {
    const s = spots[spotIndex];
    return h("div", { className: "hp-rnb-body" },
      h("div", { className: "hp-crumb" },
        h("button", { type: "button", className: "hp-crumb-back", onClick: onBack }, "‹ 전체 여정"),
        h("span", { className: "hp-crumb-sep" }, "/"),
        h("b", null, trip.title.replace(/^\d+박 \d+일 /, "")),
        h("span", { className: "hp-crumb-sep" }, "·"),
        h("span", { className: "hp-crumb-day" }, `${s.dayLabel} ${s.dayDate}`)
      ),

      h("button", { className: "hp-play-journey", type: "button", onClick: onPlayJourney },
        h("span", { className: "hp-play-ico" }, "▶"),
        h("span", null, "이 여정 재생하기"),
        h("span", { className: "hp-play-sub" }, "풀스크린 시네마틱")
      ),

      h("div", { className: "hp-deck", key: s.id },
        h("div", { className: "hp-card" },
          h("div", { className: "hp-card-cover", onClick: () => onOpenGallery(spotIndex, 0) },
            h(HPPhoto, { photo: s.photos[0], className: "hp-cover-photo" }),
            h("span", { className: "hp-card-time" }, s.time),
            h("span", { className: "hp-card-count" }, `📷 ${s.photos.length}`)
          ),
          h("div", { className: "hp-card-main" },
            h("div", { className: "hp-card-moodrow" },
              h("span", { className: "hp-card-day" }, s.dayLabel),
              h(HPChip, { tint: "cool" }, s.mood)
            ),
            h("h3", { className: "hp-card-name" }, s.name),
            h("div", { className: "hp-card-talk" },
              h(HPSpeech, { who: "bara", text: s.guide, editable: true, onSave: (txt) => onEditSpot && onEditSpot(s.id, "guide", txt) }),
              h(HPSpeech, { who: "nyong", text: s.reaction, editable: true, onSave: (txt) => onEditSpot && onEditSpot(s.id, "reaction", txt) })
            ),
            h("div", { className: "hp-thumbs" },
              s.photos.map((p, i) => h("button", { key: i, type: "button", className: "hp-thumb-btn", onClick: () => onOpenGallery(spotIndex, i) },
                h(HPPhoto, { photo: p, className: "hp-thumb" })
              ))
            )
          )
        )
      ),

      h("div", { className: "hp-deck-nav" },
        h("button", { type: "button", className: "hp-nav-btn", onClick: onPrev, disabled: spotIndex === 0 }, "‹ 이전 장소"),
        h("div", { className: "hp-deck-dots" },
          spots.map((_, i) => h("span", { key: i, className: `hp-dot ${i === spotIndex ? "on" : ""}`, onClick: () => onSelectSpot(i) }))
        ),
        h("button", { type: "button", className: "hp-nav-btn", onClick: onNext, disabled: spotIndex === spots.length - 1 }, "다음 ›")
      ),

      // ordered timeline list
      h("div", { className: "hp-timeline" },
        h("div", { className: "hp-timeline-head" }, "여정 순서"),
        spots.map((sp, i) => h("button", {
          key: sp.id, type: "button",
          className: `hp-tl-item ${i === spotIndex ? "on" : ""} ${i < spotIndex ? "done" : ""}`,
          onClick: () => onSelectSpot(i)
        },
          h("span", { className: "hp-tl-num" }, i + 1),
          h("div", { className: "hp-tl-meta" },
            h("div", { className: "hp-tl-name" }, sp.name),
            h("div", { className: "hp-tl-sub" }, `${sp.dayLabel} · ${sp.time}`)
          ),
          i === spotIndex && h("span", { className: "hp-tl-here" }, "지금 여기")
        ))
      )
    );
  }

  function RNB(props) {
    if (props.collapsed) return h("div", { className: "hp-rnb collapsed" }, h(CollapsedRail, { onExpand: props.onToggleCollapse }));
    return h("div", { className: "hp-rnb" },
      h("button", { className: "hp-collapse-btn", onClick: props.onToggleCollapse, type: "button", "aria-label": "기록 패널 접기" }, "›"),
      props.view === "overview"
        ? h(Overview, props)
        : h(Deck, props)
    );
  }

  window.HPRnb = RNB;
})();

/* HeartPin · Home (entry screen) */
(function () {
  const { createElement: h } = React;
  const { HPPhoto } = window;

  function Home({ regions, region, trips, onRegion, onOpenTrip, onOpenMap, onNewTrip, onUpload, onInbox, inboxCount }) {
    return h("div", { className: "hp-home" },
      h("div", { className: "hp-home-inner" },

        h("header", { className: "hp-home-top" },
          h("div", { className: "hp-brand" },
            h("span", { className: "hp-logo" }),
            h("div", null, h("h1", null, "HeartPin"), h("span", { className: "hp-brand-sub" }, "우리 둘만의 여정"))
          ),
          h("button", { className: "hp-home-inbox", type: "button", onClick: onInbox },
            "정리함 ", h("b", null, inboxCount))
        ),

        h("section", { className: "hp-hero" },
          h("div", { className: "hp-hero-text" },
            h("h2", null, "다시 떠나볼까?"),
            h("p", null, "우리가 다녀온 곳, 핀으로 모아둔 기억"),
            h("div", { className: "hp-hero-actions" },
              h("button", { className: "hp-hero-btn", type: "button", onClick: onOpenMap }, h("span", null, "🗺️"), " 지도에서 보기"),
              h("button", { className: "hp-hero-btn ghost", type: "button", onClick: onNewTrip }, h("span", null, "＋"), " 새 여행 만들기")
            )
          ),
          h("div", { className: "hp-hero-chars" },
            h("div", { className: "hp-hero-speech" }, "오늘은 어디부터 다시 가볼까?"),
            h("img", { className: "hp-hero-bara", src: window.HP_CHAR.bara.src, alt: "바라" }),
            h("img", { className: "hp-hero-nyong", src: window.HP_CHAR.nyong.src, alt: "뇽이" })
          )
        ),

        h("div", { className: "hp-home-seg" },
          Object.values(regions).map((r) =>
            h("button", { key: r.key, type: "button", className: `hp-home-segbtn ${region === r.key ? "on" : ""}`, onClick: () => onRegion(r.key) },
              r.key === "domestic" ? "🇰🇷 " : "✈ ", r.label, h("span", { className: "hp-seg-n" }, r.trips.length)))
        ),

        h("section", { className: "hp-home-sec" },
          h("div", { className: "hp-home-sechead" }, h("h3", null, "최근 여행"), h("span", null, `${trips.length}개`)),
          h("div", { className: "hp-home-trips" },
            trips.map((t) => {
              const n = window.HP_ORDERED(t).length;
              const photos = window.HP_ORDERED(t).reduce((a, s) => a + s.photos.length, 0);
              return h("button", { key: t.id, type: "button", className: "hp-htrip", onClick: () => onOpenTrip(t.id) },
                h(HPPhoto, { photo: t.cover, className: "hp-htrip-cover" }),
                h("div", { className: "hp-htrip-meta" },
                  h("div", { className: "hp-htrip-name" }, t.title),
                  h("div", { className: "hp-htrip-date" }, t.dateLabel),
                  h("div", { className: "hp-htrip-stats" }, `Spot ${n} · 사진 ${photos}`),
                  h("div", { className: "hp-htrip-tags" }, t.tags.map((tg) => h("span", { key: tg, className: "hp-tag" }, "#" + tg)))
                ),
                h("span", { className: "hp-htrip-go" }, "여정 열기 →")
              );
            }),
            h("button", { className: "hp-htrip hp-htrip-new", type: "button", onClick: onNewTrip },
              h("span", { className: "hp-htrip-plus" }, "＋"),
              h("span", { className: "hp-htrip-newt" }, "새 여행 만들기"),
              h("span", { className: "hp-htrip-newsub" }, "사진을 올리면 자동으로 정리해요")
            )
          )
        ),

        h("section", { className: "hp-home-quick" },
          h("button", { className: "hp-qbtn", type: "button", onClick: onUpload },
            h("span", { className: "hp-qbtn-ico" }, "🖼️"),
            h("span", null, h("b", null, "사진 불러오기"), h("small", null, "여러 장 끌어다 놓기"))),
          h("button", { className: "hp-qbtn", type: "button", onClick: onInbox },
            h("span", { className: "hp-qbtn-ico" }, "🗂️"),
            h("span", null, h("b", null, "정리함"), h("small", null, `손볼 사진 ${inboxCount}장`)))
        )
      )
    );
  }

  window.HPHome = Home;
})();

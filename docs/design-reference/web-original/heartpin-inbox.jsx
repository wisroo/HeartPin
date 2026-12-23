/* HeartPin · Inbox (정리함) — full-screen photo organizer */
(function () {
  const { createElement: h, useState } = React;
  const { HPPhoto } = window;

  const TABS = [
    { key: "unsorted", label: "미분류", desc: "GIS·날짜 정보로 자동 정리했어요. 사진을 골라 여정에 배치해 주세요." },
    { key: "noloc", label: "위치 없음", desc: "위치 정보가 빠진 사진이에요. 배치할 때 장소를 직접 지정해 채워 주세요." },
    { key: "blurry", label: "검토함", desc: "흐릿해서 따로 빼뒀어요. 바로 지우지 않으니 천천히 남길지 정해 주세요." }
  ];
  const tripShort = (t) => t.replace(/^\d+박 \d+일 /, "");

  function suggestLine(item) {
    const s = window.HP_SUGGEST(item);
    if (!s) return "추정 불가";
    if (item.lat != null && s.spotName) return `${tripShort(s.tripTitle)} · ${s.spotName} 근처`;
    return `${tripShort(s.tripTitle)} · ${s.dayLabel || "날짜 추정"} · 위치 지정 필요`;
  }

  function Inbox({ items, setItems, onClose, onPlace, onNewTrip }) {
    const [tab, setTab] = useState("unsorted");
    const [sel, setSel] = useState(() => new Set());
    const [confirm, setConfirm] = useState(null);
    const [toast, setToast] = useState(null);
    const allTrips = [].concat.apply([], Object.values(window.HP_DATA.regions).map(function (r) { return r.trips; }));
    const spotsOf = (tripId) => { const t = allTrips.find((x) => x.id === tripId); return t ? window.HP_ORDERED(t) : []; };

    const counts = { unsorted: 0, noloc: 0, blurry: 0 };
    items.forEach((i) => { counts[i.kind]++; });
    const list = items.filter((i) => i.kind === tab);
    const tabInfo = TABS.find((t) => t.key === tab);

    const toggle = (id) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
    const selInTab = [...sel].filter((id) => { const it = items.find((x) => x.id === id); return it && it.kind === tab; });

    const flash = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2600); };

    const openPlace = () => {
      const rows = selInTab.map((id) => {
        const item = items.find((x) => x.id === id);
        const sug = window.HP_SUGGEST(item);
        return { item, sug, tripId: (sug && sug.tripId) || "", spotId: (sug && sug.spotId) || "", memo: item.autoLabel };
      });
      setConfirm({ rows });
    };
    const setRow = (i, patch) => setConfirm((c) => ({ rows: c.rows.map((r, j) => j === i ? { ...r, ...patch } : r) }));
    const placeValid = confirm && confirm.rows.every((r) => r.tripId && r.spotId && (r.spotId !== "__new__" || (r.newSpotName || "").trim()));
    const doPlace = () => {
      if (onPlace) onPlace(confirm.rows);
      const ids = confirm.rows.map((r) => r.item.id);
      setItems(items.filter((i) => !ids.includes(i.id)));
      setSel(new Set()); setConfirm(null);
      flash(`${ids.length}장을 여정에 배치했어요 ✓`);
    };
    const newTripFromSel = () => {
      const its = selInTab.map((id) => items.find((x) => x.id === id)).filter(Boolean);
      const ok = onNewTrip && onNewTrip(its);
      if (!ok) flash("위치 정보가 있는 사진이 필요해요");
    };

    const keep = (id) => setItems(items.map((i) => i.id === id ? { ...i, kind: i.lat != null ? "unsorted" : "noloc", blur: false } : i));
    const discard = (id) => { setItems(items.filter((i) => i.id !== id)); setSel((s) => { const n = new Set(s); n.delete(id); return n; }); };
    const discardSelected = () => { const ids = new Set(selInTab); setItems(items.filter((i) => !ids.has(i.id))); setSel(new Set()); flash(`${ids.size}장을 정리했어요`); };

    return h("div", { className: "hp-inbox" },
      h("div", { className: "hp-inbox-head" },
        h("div", { className: "hp-inbox-htext" },
          h("h2", null, "정리함"),
          h("p", null, `자동 분류 ${items.length}장 · 손볼 사진을 골라보세요`)
        ),
        h("div", { className: "hp-inbox-help" },
          h("img", { src: window.HP_CHAR.bara.src, alt: "바라" }),
          h("p", null, "사진 정보(날짜·위치)로 미리 정리해 뒀어. 확인만 해주면 여정에 쏙 넣을게!")
        ),
        h("button", { className: "hp-inbox-close", onClick: onClose, type: "button", "aria-label": "닫기" }, "✕")
      ),

      h("div", { className: "hp-inbox-tabs" },
        TABS.map((t) => h("button", {
          key: t.key, type: "button", className: `hp-inbox-tab ${tab === t.key ? "on" : ""} ${t.key === "blurry" ? "warn" : ""}`,
          onClick: () => setTab(t.key)
        }, t.label, h("span", { className: "hp-tab-n" }, counts[t.key])))
      ),
      h("p", { className: "hp-inbox-desc" }, tabInfo.desc),

      list.length === 0
        ? h("div", { className: "hp-inbox-empty" },
          h("img", { src: window.HP_CHAR.nyong.src, alt: "뇽이" }),
          h("p", null, "여긴 다 정리했어요! 🎉"))
        : h("div", { className: "hp-inbox-grid" },
          list.map((it) => h("div", {
            key: it.id, className: `hp-icard ${sel.has(it.id) ? "sel" : ""}`,
            onClick: tab === "blurry" ? undefined : () => toggle(it.id)
          },
            h("div", { className: `hp-icard-photo ${it.blur ? "blur" : ""}` },
              h(HPPhoto, { photo: { label: it.autoLabel, ratio: "4/3", tint: it.tint, src: it.src } }),
              tab !== "blurry" && h("span", { className: "hp-icard-check" }, sel.has(it.id) ? "✓" : "")
            ),
            h("div", { className: "hp-icard-body" },
              h("div", { className: "hp-icard-name" }, it.autoLabel),
              h("div", { className: "hp-imeta" }, "📅 ", it.date.replace(/-/g, ".").slice(2), " · ", it.time),
              h("div", { className: "hp-imeta" }, it.lat != null ? `📍 ${it.lat.toFixed(4)}, ${it.lng.toFixed(4)}` : "📍 위치 정보 없음"),
              h("div", { className: `hp-isug ${it.lat == null ? "need" : ""}` }, "✦ ", suggestLine(it)),
              tab === "blurry" && h("div", { className: "hp-iblur-acts" },
                h("button", { type: "button", className: "hp-mini keep", onClick: () => keep(it.id) }, "남기기"),
                h("button", { type: "button", className: "hp-mini drop", onClick: () => discard(it.id) }, "버리기")
              )
            )
          ))
        ),

      // bottom action bar
      selInTab.length > 0 && h("div", { className: "hp-inbox-bar" },
        h("span", { className: "hp-inbox-selinfo" }, h("b", null, selInTab.length), "장 선택됨"),
        h("button", { type: "button", className: "hp-bar-ghost", onClick: () => setSel(new Set()) }, "선택 해제"),
        tab === "blurry"
          ? h("button", { type: "button", className: "hp-bar-act drop", onClick: discardSelected }, "선택한 사진 버리기")
          : h(React.Fragment, null,
              h("button", { type: "button", className: "hp-bar-ghost", onClick: newTripFromSel }, "새 여행으로"),
              h("button", { type: "button", className: "hp-bar-act", onClick: openPlace }, "여정에 배치하기 →"))
      ),

      // placement confirmation
      confirm && h("div", { className: "hp-confirm", onClick: () => setConfirm(null) },
        h("div", { className: "hp-confirm-card", onClick: (e) => e.stopPropagation() },
          h("div", { className: "hp-confirm-head" },
            h("h3", null, "이렇게 배치할까요?"),
            h("p", null, "날짜·위치로 자동 정리했어요. 장소나 메모를 고쳐도 돼요.")
          ),
          h("div", { className: "hp-confirm-rows" },
            confirm.rows.map((r, i) => h("div", { key: r.item.id, className: "hp-crow" },
              h("div", { className: "hp-crow-photo" }, h(HPPhoto, { photo: { label: r.item.autoLabel, ratio: "1/1", tint: r.item.tint, src: r.item.src } })),
              h("div", { className: "hp-crow-fields" },
                h("div", { className: "hp-crow-auto" },
                  h("span", null, "📅 ", r.item.date.replace(/-/g, ".").slice(2), " ", r.item.time),
                  h("span", null, r.item.lat != null ? `📍 ${r.item.lat.toFixed(3)}, ${r.item.lng.toFixed(3)}` : "📍 위치 없음")
                ),
                h("div", { className: "hp-field-row" },
                  h("div", { className: "hp-field" },
                    h("label", null, "여정"),
                    h("select", { className: `hp-select ${r.tripId ? "" : "need"}`, value: r.tripId, onChange: (e) => setRow(i, { tripId: e.target.value, spotId: "" }) },
                      h("option", { value: "" }, "여정 선택…"),
                      allTrips.map((t) => h("option", { key: t.id, value: t.id }, tripShort(t.title))))
                  ),
                  h("div", { className: "hp-field" },
                    h("label", null, "장소"),
                    h("select", { className: `hp-select ${r.spotId ? "" : "need"}`, value: r.spotId, disabled: !r.tripId, onChange: (e) => setRow(i, { spotId: e.target.value }) },
                      h("option", { value: "" }, "장소 선택…"),
                      spotsOf(r.tripId).map((s) => h("option", { key: s.id, value: s.id }, `${s.dayLabel} · ${s.name}`)),
                      r.tripId && h("option", { value: "__new__" }, "+ 새 장소 추가")),
                    r.spotId === "__new__" && h("input", { className: `hp-input nspot ${(r.newSpotName || "").trim() ? "" : "need"}`, placeholder: "새 장소 이름 (핀 = 사진 위치)", value: r.newSpotName || "", onChange: (e) => setRow(i, { newSpotName: e.target.value }) })
                  )
                ),
                h("div", { className: "hp-field" },
                  h("label", null, "메모"),
                  h("input", { className: "hp-input", value: r.memo, onChange: (e) => setRow(i, { memo: e.target.value }) })
                )
              )
            ))
          ),
          h("div", { className: "hp-confirm-foot" },
            !placeValid && h("span", { className: "hp-confirm-warn" }, "장소가 비어 있는 사진이 있어요" ),
            h("button", { type: "button", className: "hp-bar-ghost", onClick: () => setConfirm(null) }, "취소"),
            h("button", { type: "button", className: "hp-bar-act", disabled: !placeValid, onClick: doPlace }, `이대로 배치 (${confirm.rows.length})`)
          )
        )
      ),

      toast && h("div", { className: "hp-toast" }, toast)
    );
  }

  window.HPInbox = Inbox;
})();

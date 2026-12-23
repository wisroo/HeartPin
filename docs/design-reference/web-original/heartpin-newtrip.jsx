/* HeartPin · auto-build a Trip tree from photo meta + preview/confirm */
(function () {
  const { createElement: h, useState } = React;
  const { HPPhoto } = window;

  function hav(a, b, c, d) {
    const R = 6371, dx = (c - a) * Math.PI / 180, dy = (d - b) * Math.PI / 180;
    const s = Math.sin(dx / 2) ** 2 + Math.cos(a * Math.PI / 180) * Math.cos(c * Math.PI / 180) * Math.sin(dy / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
  }
  const WD = ["일", "월", "화", "수", "목", "금", "토"];
  const inKorea = (la, lo) => la > 33 && la < 39 && lo > 124 && lo < 132;

  // items: [{id,date,time,lat,lng,src,autoLabel,tint}]
  window.HP_BUILD_TRIP = function (items) {
    const valid = items.filter((i) => i.lat != null && i.date);
    if (!valid.length) return null;
    const byDate = {};
    valid.forEach((i) => { (byDate[i.date] = byDate[i.date] || []).push(i); });
    const dates = Object.keys(byDate).sort();
    let spotNo = 0, allLat = 0, allLng = 0, allN = 0;
    const days = dates.map((date, di) => {
      const pool = byDate[date].slice().sort((a, b) => (a.time || "").localeCompare(b.time || ""));
      const clusters = [];
      pool.forEach((p) => {
        let c = clusters.find((cl) => hav(cl.lat, cl.lng, p.lat, p.lng) < 0.3); // ~300m
        if (!c) { c = { lat: p.lat, lng: p.lng, items: [] }; clusters.push(c); }
        c.items.push(p);
        c.lat = c.items.reduce((s, x) => s + x.lat, 0) / c.items.length;
        c.lng = c.items.reduce((s, x) => s + x.lng, 0) / c.items.length;
      });
      const spots = clusters.map((c) => {
        spotNo++; allLat += c.lat; allLng += c.lng; allN++;
        const name = "장소 " + spotNo;
        const ln = window.HP_AUTOLINE({ time: c.items[0].time });
        return {
          id: "sp" + Date.now() + "_" + spotNo, name, time: c.items[0].time || "12:00",
          lat: +c.lat.toFixed(5), lng: +c.lng.toFixed(5), mood: "우리 기록",
          guide: ln.guide, reaction: ln.reaction,
          photos: c.items.map((x) => ({ src: x.src, label: x.autoLabel, ratio: "4/3", tint: x.tint }))
        };
      });
      const dd = new Date(date + "T00:00:00");
      return { label: "Day " + (di + 1), date: `${date.slice(5, 7)}.${date.slice(8, 10)} ${WD[dd.getDay()]}`, spots };
    });
    const cLat = allLat / allN, cLng = allLng / allN;
    const region = inKorea(cLat, cLng) ? "domestic" : "intl";
    const nights = Math.max(0, dates.length - 1);
    const fmt = (s) => s.replace(/-/g, ".").slice(2);
    const firstSpot = days[0].spots[0];
    return {
      id: "trip" + Date.now(), region, start: dates[0],
      title: nights > 0 ? `${nights}박 ${dates.length}일 여행` : "당일 여행",
      dateLabel: `${dates[0].replace(/-/g, ".")} – ${dates[dates.length - 1].slice(5).replace("-", ".")}`,
      cover: firstSpot.photos[0],
      tags: [region === "domestic" ? "국내" : "국외", "새 여행"],
      days, _sourceIds: items.map((i) => i.id)
    };
  };

  function Preview({ draft, onCancel, onSave }) {
    const [trip, setTrip] = useState(draft);
    const totalSpots = trip.days.reduce((a, d) => a + d.spots.length, 0);
    const totalPhotos = trip.days.reduce((a, d) => a + d.spots.reduce((b, s) => b + s.photos.length, 0), 0);
    const setSpotName = (di, si, v) => setTrip((t) => ({ ...t, days: t.days.map((d, j) => j !== di ? d : { ...d, spots: d.spots.map((s, k) => k !== si ? s : { ...s, name: v }) }) }));

    return h("div", { className: "hp-preview", onClick: onCancel },
      h("div", { className: "hp-preview-card", onClick: (e) => e.stopPropagation() },
        h("div", { className: "hp-preview-head" },
          h("div", null,
            h("div", { className: "hp-preview-kicker" }, "✦ 이렇게 정리했어요"),
            h("input", { className: "hp-preview-title", value: trip.title, onChange: (e) => setTrip((t) => ({ ...t, title: e.target.value })) })
          ),
          h("button", { className: "hp-preview-close", type: "button", onClick: onCancel, "aria-label": "닫기" }, "✕")
        ),
        h("div", { className: "hp-preview-meta" },
          h("span", { className: "hp-chip t-" + (trip.region === "domestic" ? "cool" : "warm") }, trip.region === "domestic" ? "🇰🇷 국내" : "✈ 국외"),
          h("span", null, trip.dateLabel),
          h("span", null, `Day ${trip.days.length} · 장소 ${totalSpots} · 사진 ${totalPhotos}`)
        ),
        h("div", { className: "hp-preview-body" },
          trip.days.map((d, di) => h("div", { key: di, className: "hp-pv-day" },
            h("div", { className: "hp-pv-daylabel" }, d.label, h("span", null, d.date)),
            d.spots.map((s, si) => h("div", { key: s.id, className: "hp-pv-spot" },
              h("span", { className: "hp-pv-num" }, "📍"),
              h("div", { className: "hp-pv-spotmain" },
                h("input", { className: "hp-pv-name", value: s.name, onChange: (e) => setSpotName(di, si, e.target.value) }),
                h("div", { className: "hp-pv-thumbs" },
                  s.photos.slice(0, 5).map((p, k) => h(HPPhoto, { key: k, photo: p, className: "hp-pv-thumb" })),
                  s.photos.length > 5 && h("span", { className: "hp-pv-more" }, "+" + (s.photos.length - 5))
                )
              ),
              h("span", { className: "hp-pv-count" }, s.photos.length + "장")
            ))
          ))
        ),
        h("div", { className: "hp-preview-foot" },
          h("span", { className: "hp-preview-note" }, "장소 이름은 나중에 위치로 자동 채워져요" ),
          h("button", { className: "hp-bar-ghost", type: "button", onClick: onCancel }, "취소"),
          h("button", { className: "hp-bar-act", type: "button", onClick: () => onSave(trip) }, "이 여행 저장")
        )
      )
    );
  }

  window.HPTripPreview = Preview;
})();

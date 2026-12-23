/* HeartPin · Journey — fullscreen cinematic playback */
(function () {
  const { createElement: h, useRef, useEffect, useState } = React;
  const { HPPhoto } = window;
  const U = () => window.HP_MAPUTIL;

  function Journey({ trip, onClose }) {
    const spots = window.HP_ORDERED(trip);
    const elRef = useRef(null), mapRef = useRef(null), lgRef = useRef(null);
    const total = spots.length + 2;          // intro + spots + ending
    const [step, setStep] = useState(0);     // 0=intro, 1..n=spots, n+1=ending
    const [playing, setPlaying] = useState(true);
    const [photoI, setPhotoI] = useState(0);

    const isSpot = step >= 1 && step <= spots.length;
    const sIdx = step - 1;
    const spot = isSpot ? spots[sIdx] : null;

    // init map
    useEffect(() => {
      const map = L.map(elRef.current, { zoomControl: false, attributionControl: true, minZoom: 3 });
      L.tileLayer(U().TILES, { attribution: U().ATTR, subdomains: "abcd", maxZoom: 19 }).addTo(map);
      mapRef.current = map; lgRef.current = L.layerGroup().addTo(map);
      map.fitBounds(spots.map((s) => [s.lat, s.lng]), { padding: [140, 140] });
      const onKey = (e) => {
        if (e.key === "Escape") onClose();
        else if (e.key === "ArrowRight") setStep((s) => Math.min(total - 1, s + 1));
        else if (e.key === "ArrowLeft") setStep((s) => Math.max(0, s - 1));
        else if (e.key === " ") { e.preventDefault(); setPlaying((p) => !p); }
      };
      window.addEventListener("keydown", onKey);
      return () => { window.removeEventListener("keydown", onKey); map.remove(); };
    }, []);

    // draw + camera per step
    useEffect(() => {
      const map = mapRef.current, lg = lgRef.current; if (!map) return;
      lg.clearLayers();
      const geo = spots.map((s) => [s.lat, s.lng]);
      L.polyline(U().smooth(geo, 16), { color: "#e3814f", weight: 3.5, opacity: 0.4, dashArray: "1 11", lineCap: "round" }).addTo(lg);
      const upto = step > spots.length ? spots.length - 1 : sIdx;
      if (upto >= 1) L.polyline(U().smooth(geo.slice(0, upto + 1), 16), { color: "#e3814f", weight: 4.5, opacity: 0.95, dashArray: "1 11", lineCap: "round" }).addTo(lg);
      spots.forEach((s, i) => {
        const state = isSpot && i === sIdx ? "active" : ((step > spots.length || i < sIdx) ? "done" : "");
        L.marker([s.lat, s.lng], { icon: U().pinIcon(i + 1, s.name, state), zIndexOffset: i === sIdx ? 1000 : 0 }).addTo(lg);
      });
      if (isSpot) {
        L.marker([spot.lat, spot.lng], { icon: U().charIcon(), zIndexOffset: 2000, interactive: false }).addTo(lg);
        map.flyTo([spot.lat, spot.lng], 14, { duration: 2.0 });
      } else {
        map.flyToBounds(geo, { padding: [140, 140], duration: 1.4 });
      }
      setPhotoI(0);
    }, [step]);

    // scene auto-advance
    useEffect(() => {
      if (!playing) return;
      if (step >= total - 1) { setPlaying(false); return; }
      const dur = step === 0 ? 4600 : 8200;
      const id = setTimeout(() => setStep((s) => Math.min(total - 1, s + 1)), dur);
      return () => clearTimeout(id);
    }, [step, playing]);

    // cycle moments inside a spot scene
    useEffect(() => {
      if (!isSpot || !playing || spot.photos.length < 2) return;
      const id = setInterval(() => setPhotoI((p) => (p + 1) % spot.photos.length), 2600);
      return () => clearInterval(id);
    }, [step, playing, isSpot]);

    const go = (d) => setStep((s) => Math.max(0, Math.min(total - 1, s + d)));

    return h("div", { className: "hp-journey" },
      h("div", { className: "hp-jmap", ref: elRef }),
      h("div", { className: "hp-journey-veil" }),

      // top bar
      h("div", { className: "hp-jtop" },
        h("div", { className: "hp-jtitle" }, "여정 재생 · ", h("b", null, trip.title)),
        h("div", { className: "hp-jprogress" },
          Array.from({ length: total }).map((_, i) =>
            h("span", { key: i, className: `hp-jbar ${i <= step ? "on" : ""}` }))
        ),
        h("button", { className: "hp-jclose", onClick: onClose, type: "button", "aria-label": "닫기" }, "✕")
      ),

      // intro
      step === 0 && h("div", { className: "hp-jcard intro" },
        h("div", { className: "hp-jchip" }, trip.region === "domestic" ? "🇰🇷 국내" : "✈ 국외"),
        h("h2", null, trip.title),
        h("p", { className: "hp-jdate" }, trip.dateLabel),
        h("p", { className: "hp-jstat" }, `Spot ${spots.length} · ${spots.reduce((a, s) => a + s.photos.length, 0)}컷의 기억`),
        h("div", { className: "hp-jchars" },
          h("img", { src: window.HP_CHAR.bara.src, alt: "바라" }),
          h("img", { src: window.HP_CHAR.nyong.src, alt: "뇽이" })
        ),
        h("div", { className: "hp-jgo" }, "이제 출발해볼까? ▶")
      ),

      // spot scene
      isSpot && h("div", { className: "hp-jscene", key: step },
        h("div", { className: "hp-jspotchip" }, `${spot.dayLabel} · ${spot.dayDate}`),
        h("div", { className: "hp-jpolaroid" },
          h(HPPhoto, { photo: spot.photos[photoI], className: "hp-jphoto" }),
          h("div", { className: "hp-jcap" }, spot.name,
            spot.photos.length > 1 && h("span", { className: "hp-jdots" },
              spot.photos.map((_, i) => h("i", { key: i, className: i === photoI ? "on" : "" })))
          )
        ),
        h("div", { className: "hp-jsubs" },
          h("div", { className: "hp-jsub bara" },
            h("img", { src: window.HP_CHAR.bara.src, alt: "바라" }),
            h("p", null, h("b", null, "바라 "), spot.guide)
          ),
          h("div", { className: "hp-jsub nyong" },
            h("img", { src: window.HP_CHAR.nyong.src, alt: "뇽이" }),
            h("p", null, h("b", null, "뇽이 "), spot.reaction)
          )
        )
      ),

      // ending
      step === total - 1 && h("div", { className: "hp-jcard end" },
        h("div", { className: "hp-jbadge" }, "★"),
        h("h2", null, "여정 완료!"),
        h("p", { className: "hp-jstat" }, `${trip.title} · ${spots.length}곳을 함께 돌았어요`),
        h("div", { className: "hp-jchars" },
          h("img", { src: window.HP_CHAR.bara.src, alt: "바라" }),
          h("img", { src: window.HP_CHAR.nyong.src, alt: "뇽이" })
        ),
        h("div", { className: "hp-jend-btns" },
          h("button", { className: "hp-jbtn", type: "button", onClick: () => { setStep(0); setPlaying(true); } }, "↺ 다시 보기"),
          h("button", { className: "hp-jbtn ghost", type: "button", onClick: onClose }, "닫기")
        )
      ),

      // transport controls
      h("div", { className: "hp-jctrl" },
        h("button", { className: "hp-jctrl-btn", onClick: () => go(-1), disabled: step === 0, type: "button", "aria-label": "이전" }, "‹"),
        h("button", { className: "hp-jctrl-btn play", onClick: () => setPlaying((p) => !p), type: "button", "aria-label": "재생/일시정지" }, playing ? "❚❚" : "▶"),
        h("button", { className: "hp-jctrl-btn", onClick: () => go(1), disabled: step === total - 1, type: "button", "aria-label": "다음" }, "›")
      )
    );
  }

  window.HPJourney = Journey;
})();

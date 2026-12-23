/* HeartPin · Leaflet map — cozy tiles, custom markers, curved timeline */
(function () {
  const { createElement: h, useRef, useEffect } = React;

  const TILES = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
  const ATTR = '&copy; OpenStreetMap &copy; CARTO';

  // Catmull-Rom spline through latlng points -> smooth dashed curve
  function smooth(points, seg) {
    if (points.length < 3) return points;
    const out = [];
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i - 1] || points[i], p1 = points[i], p2 = points[i + 1], p3 = points[i + 2] || p2;
      for (let t = 0; t <= seg; t++) {
        const s = t / seg, s2 = s * s, s3 = s2 * s;
        const lat = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * s + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * s2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * s3);
        const lng = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * s + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * s2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * s3);
        out.push([lat, lng]);
      }
    }
    return out;
  }

  function pinIcon(n, name, state) {
    const extra = state === "active"
      ? `<span class="hp-pin-ring"></span><span class="hp-pin-label">${name}</span>` : "";
    return L.divIcon({
      className: `hp-leafpin ${state}`,
      html: `<div class="hp-pin-head"><span>${n}</span></div>${extra}`,
      iconSize: [34, 42], iconAnchor: [17, 34]
    });
  }
  function charIcon() {
    return L.divIcon({
      className: "hp-leafchars",
      html: `<img class="hp-mapchar bara" src="${window.HP_CHAR.bara.src}"/><img class="hp-mapchar nyong" src="${window.HP_CHAR.nyong.src}"/>`,
      iconSize: [88, 50], iconAnchor: [44, -6]
    });
  }
  function tripIcon(t, n) {
    const short = t.title.replace(/^\d+박 \d+일 /, "");
    return L.divIcon({
      className: "hp-leaftrip",
      html: `<span class="hp-trippin-bub"><b>${short}</b><small>${n} spots</small></span><span class="hp-trippin-stem"></span>`,
      iconSize: [150, 62], iconAnchor: [75, 62]
    });
  }

  function MapLeaflet(props) {
    const { region, view, trips, trip, tripId, spotIndex, onSelectTrip, onSelectSpot, skin = "cozy", showChars = true } = props;
    const elRef = useRef(null), mapRef = useRef(null), layerRef = useRef(null);

    // init
    useEffect(() => {
      const map = L.map(elRef.current, {
        zoomControl: false, attributionControl: true,
        zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false,
        minZoom: 3
      });
      map.setView([35.15, 129.06], 11);
      L.tileLayer(TILES, { attribution: ATTR, subdomains: "abcd", maxZoom: 19 }).addTo(map);
      L.control.zoom({ position: "topright" }).addTo(map);
      mapRef.current = map;
      layerRef.current = L.layerGroup().addTo(map);
      const ro = new ResizeObserver(() => map.invalidateSize(false));
      ro.observe(elRef.current);
      return () => { ro.disconnect(); map.remove(); mapRef.current = null; };
    }, []);

    // camera: fit on view/region/trip change (not on every card flip)
    useEffect(() => {
      const map = mapRef.current; if (!map) return;
      if (view === "overview") {
        const pts = trips.map((t) => {
          const o = window.HP_ORDERED(t);
          return [o.reduce((a, s) => a + s.lat, 0) / o.length, o.reduce((a, s) => a + s.lng, 0) / o.length];
        });
        if (pts.length === 1) map.setView(pts[0], region === "domestic" ? 11 : 6);
        else map.fitBounds(pts, { padding: [80, 80] });
      } else if (trip) {
        const o = window.HP_ORDERED(trip);
        map.fitBounds(o.map((s) => [s.lat, s.lng]), { padding: [72, 72] });
      }
    }, [view, region, tripId]);

    // markers + path: redraw on state change
    useEffect(() => {
      const map = mapRef.current, lg = layerRef.current; if (!map || !lg) return;
      lg.clearLayers();
      if (view === "overview") {
        trips.forEach((t) => {
          const o = window.HP_ORDERED(t);
          const lat = o.reduce((a, s) => a + s.lat, 0) / o.length, lng = o.reduce((a, s) => a + s.lng, 0) / o.length;
          L.marker([lat, lng], { icon: tripIcon(t, o.length) }).addTo(lg).on("click", () => onSelectTrip(t.id));
        });
      } else if (trip) {
        const spots = window.HP_ORDERED(trip);
        const geo = spots.map((s) => [s.lat, s.lng]);
        L.polyline(smooth(geo, 16), { color: "#e3814f", weight: 3.5, opacity: 0.42, dashArray: "1 11", lineCap: "round" }).addTo(lg);
        if (spotIndex >= 1) L.polyline(smooth(geo.slice(0, spotIndex + 1), 16), { color: "#e3814f", weight: 4.5, opacity: 0.95, dashArray: "1 11", lineCap: "round" }).addTo(lg);
        spots.forEach((s, i) => {
          const state = i === spotIndex ? "active" : (i < spotIndex ? "done" : "");
          L.marker([s.lat, s.lng], { icon: pinIcon(i + 1, s.name, state), zIndexOffset: i === spotIndex ? 1000 : i * 10 })
            .addTo(lg).on("click", () => onSelectSpot(i));
        });
        const a = spots[spotIndex];
        if (showChars && a) L.marker([a.lat, a.lng], { icon: charIcon(), zIndexOffset: 2000, interactive: false }).addTo(lg);
      }
    }, [view, region, tripId, spotIndex, showChars]);

    return h("div", { className: `hp-map skin-${skin}` },
      h("div", { className: "hp-leaflet", ref: elRef }),
      h("div", { className: "hp-map-badge" }, region === "domestic" ? "🇰🇷 국내" : "✈ 국외")
    );
  }

  window.HPMapBoard = MapLeaflet;
  window.HP_MAPUTIL = { smooth, pinIcon, charIcon, TILES, ATTR };
})();

/* Recovery entry, 2026-10-29. Original hpm-app.jsx was not in the saved bundle.
   Composes the preserved Claude Design screens; this is not the original entry. */
(function () {
  function Preview() {
    const [platform, setPlatform] = useState("ios");
    const [settings, setSettings] = useState({ theme: "coral", mapSkin: "cozy", tone: "다정", showChars: true, alerts: false, myChar: "bara", anniv: "2025-05-13" });
    const [tab, setTab] = useState("journey");
    const [detail, setDetail] = useState(null);
    const [mapTrip, setMapTrip] = useState(allTrips()[0]);
    const [mapIndex, setMapIndex] = useState(0);
    const [layers, setLayers] = useState([]);
    const [message, setMessage] = useState("");
    const [size, setSize] = useState({ w: innerWidth, h: innerHeight });
    useEffect(() => {
      const resize = () => setSize({ w: innerWidth, h: innerHeight });
      addEventListener("resize", resize);
      return () => removeEventListener("resize", resize);
    }, []);
    useEffect(() => {
      if (!message) return;
      const timer = setTimeout(() => setMessage(""), 2000);
      return () => clearTimeout(timer);
    }, [message]);
    const push = (layer) => setLayers((v) => [...v, layer]);
    const nav = {
      back: () => layers.length ? setLayers((v) => v.slice(0, -1)) : detail ? setDetail(null) : setTab("journey"),
      close: () => setLayers([]),
      toast: setMessage,
      setSettings: (patch) => setSettings((v) => ({ ...v, ...patch })),
      openTrip: setDetail,
      openMap: (trip, idx) => { setMapTrip(trip); setMapIndex(idx || 0); setDetail(null); setLayers([]); setTab("map"); },
      openMoment: (spot, idx) => push({ type: "moment", spot, idx }),
      openMomentItem: (item) => push({ type: "moment", spot: { name: item.autoLabel, photos: [item], reaction: "이 사진 마음에 들어!" }, idx: 0 }),
      openPlayer: (trip) => push({ type: "player", trip }),
      openSettings: () => push({ type: "settings" }),
      openCouple: () => push({ type: "couple" }),
    };
    const common = { nav, settings, tone: settings.tone };
    const tabs = [["journey", "여정"], ["map", "지도"], ["upload", "올리기"], ["inbox", "정리함"], ["profile", "우리"]];
    return <div className="hpm-stage">
      <div className="hpm-controls">
        <select aria-label="미리보기 기기" value={platform} onChange={(e) => setPlatform(e.target.value)}><option value="ios">iOS</option><option value="android">Android</option></select>
        <select aria-label="색 테마" value={settings.theme} onChange={(e) => nav.setSettings({ theme: e.target.value })}>{HPM_THEMES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
      </div>
      <PhoneFrame platform={platform} theme={settings.theme} scale={Math.max(.2, Math.min(1, (size.w - 20) / 384, (size.h - 120) / 836))}>
        <StatusBar platform={platform} onMap={tab === "map"} />
        {tab === "journey" && (detail ? <TripDetail trip={detail} {...common} /> : <JourneyScreen {...common} />)}
        {tab === "map" && <MapScreen key={`${mapTrip.id}:${mapIndex}`} trip={mapTrip} initialSpotIdx={mapIndex} {...common} />}
        {tab === "inbox" && <InboxScreen {...common} />}
        {tab === "profile" && <ProfileScreen {...common} />}
        <nav className="hpm-tabbar">{tabs.map(([key, label]) => {
          const Glyph = key === "upload" ? Ico.plus : Ico[key];
          return <button key={key} aria-label={label} className={key === "upload" ? "hpm-fab" : `hpm-tab ${tab === key ? "on" : ""}`} onClick={() => { if (key === "upload") push({ type: "upload" }); else { setTab(key); setDetail(null); setLayers([]); } }}><span className="ti"><Glyph /></span>{key !== "upload" && <span className="tl">{label}</span>}</button>;
        })}</nav>
        {layers.map((layer, i) => <React.Fragment key={i}>
          {layer.type === "moment" && <MomentViewer spot={layer.spot} startIdx={layer.idx} {...common} />}
          {layer.type === "player" && <JourneyPlayer trip={layer.trip} {...common} />}
          {layer.type === "settings" && <SettingsScreen {...common} />}
          {layer.type === "couple" && <CoupleScreen {...common} />}
          {layer.type === "upload" && <UploadFlow {...common} />}
        </React.Fragment>)}
        {message && <div className="hpm-toast">{message}</div>}
      </PhoneFrame>
      <div className="hpm-caption">Claude Design 보관 화면 · 누락된 시작 파일 재구성 · 샘플 데이터</div>
    </div>;
  }
  ReactDOM.createRoot(document.getElementById("root")).render(<Preview />);
})();

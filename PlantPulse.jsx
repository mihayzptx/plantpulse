import { useState, useEffect, useRef } from "react";

// ─── Fonts ─────────────────────────────────────────────────────────────────
const FontLink = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Barlow:wght@300;400;500;600&family=Barlow+Condensed:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    html{scroll-behavior:smooth}
    body{background:#0d0f10;color:#e8eaed;font-family:'Barlow',sans-serif;font-size:16px;line-height:1.6;-webkit-font-smoothing:antialiased}
    a{color:inherit;text-decoration:none}
    ::-webkit-scrollbar{width:4px}
    ::-webkit-scrollbar-track{background:#0d0f10}
    ::-webkit-scrollbar-thumb{background:#2a2e36}
    @keyframes blink{0%,100%{opacity:1}50%{opacity:0.2}}
    @keyframes pulse-red{0%,100%{box-shadow:0 0 0 0 rgba(224,82,82,0.4)}50%{box-shadow:0 0 0 6px rgba(224,82,82,0)}}
    @keyframes pulse-green{0%,100%{box-shadow:0 0 0 0 rgba(61,184,122,0.5)}50%{box-shadow:0 0 0 6px rgba(61,184,122,0)}}
    @keyframes scanline{0%{transform:translateY(-100%)}100%{transform:translateY(100vh)}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
    @keyframes ticker{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
  `}</style>
);

// ─── Theme tokens ───────────────────────────────────────────────────────────
const C = {
  bg:      "#0d0f10",
  bg2:     "#13161a",
  bg3:     "#1a1e24",
  border:  "rgba(255,255,255,0.07)",
  border2: "rgba(255,255,255,0.14)",
  text:    "#e8eaed",
  muted:   "#6b7585",
  accent:  "#e8a219",
  blue:    "#3a7bd5",
  green:   "#3db87a",
  red:     "#e05252",
};
const F = {
  head: "'Barlow Condensed',sans-serif",
  body: "'Barlow',sans-serif",
  mono: "'DM Mono',monospace",
};

// ─── Reveal hook ────────────────────────────────────────────────────────────
function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold: 0.15 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

// ─── Animated counter ───────────────────────────────────────────────────────
function Counter({ target, prefix = "", suffix = "", duration = 1400 }) {
  const [ref, visible] = useReveal();
  const [val, setVal] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    if (!visible || started.current) return;
    started.current = true;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [visible, target, duration]);
  return (
    <span ref={ref} style={{ fontFamily: F.mono, fontSize: 36, fontWeight: 500, color: C.accent, display: "block", lineHeight: 1, marginBottom: 8 }}>
      {prefix}{val.toLocaleString()}{suffix}
    </span>
  );
}

// ─── Live HMI Panel ─────────────────────────────────────────────────────────
const MACHINES = [
  { id: "CNC-001", type: "CNC MACHINING CTR", status: "RUNNING",  temp: null,   cycles: 1847, alert: false },
  { id: "CNC-002", type: "CNC LATHE",         status: "IDLE",     temp: null,   cycles: 623,  alert: false },
  { id: "PACK-01", type: "PACKAGING LINE",    status: "RUNNING",  temp: null,   cycles: 4201, alert: false },
  { id: "COLD-A",  type: "COLD STORAGE",      status: "ALERT",    temp: 44.8,   cycles: null, alert: true  },
];

function LiveHMI() {
  const [tick, setTick] = useState(0);
  const [cycles, setCycles] = useState({ "CNC-001": 1847, "PACK-01": 4201 });
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);
      setTime(new Date());
      setCycles(prev => ({
        "CNC-001": prev["CNC-001"] + (Math.random() > 0.5 ? 1 : 0),
        "PACK-01": prev["PACK-01"] + (Math.random() > 0.3 ? 2 : 1),
      }));
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  const statusColor = (s) => s === "RUNNING" ? C.green : s === "IDLE" ? C.muted : C.red;
  const statusBg    = (s) => s === "RUNNING" ? "rgba(61,184,122,0.08)" : s === "IDLE" ? "rgba(255,255,255,0.03)" : "rgba(224,82,82,0.08)";
  const dotAnim     = (s) => s === "RUNNING" ? "pulse-green 2s ease-in-out infinite" : s === "ALERT" ? "pulse-red 1.2s ease-in-out infinite" : "none";

  return (
    <div style={{ border: `1px solid ${C.border2}`, background: C.bg3, overflow: "hidden", position: "relative" }}>
      {/* scanline effect */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden", zIndex: 2 }}>
        <div style={{ position: "absolute", left: 0, right: 0, height: 2, background: "linear-gradient(to bottom, transparent, rgba(232,162,25,0.06), transparent)", animation: "scanline 6s linear infinite" }} />
      </div>

      {/* HMI top bar */}
      <div style={{ background: C.bg2, borderBottom: `1px solid ${C.border}`, padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", gap: 6 }}>
            {["#e05252","#e8a219","#3db87a"].map((c,i) => <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
          </div>
          <span style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, letterSpacing: "0.08em", textTransform: "uppercase" }}>plantpulse / floor-monitor / live</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.green, animation: "blink 2s ease-in-out infinite" }} />
          <span style={{ fontFamily: F.mono, fontSize: 11, color: C.muted }}>
            {time.toLocaleTimeString("en-US", { hour12: false })}
          </span>
        </div>
      </div>

      {/* Machine rows */}
      {MACHINES.map((m) => {
        const c = cycles[m.id] ?? m.cycles;
        return (
          <div key={m.id} style={{ display: "grid", gridTemplateColumns: "90px 1fr auto auto", alignItems: "center", gap: 16, padding: "14px 16px", borderBottom: `1px solid ${C.border}`, background: statusBg(m.status), transition: "background 0.4s" }}>
            <div>
              <div style={{ fontFamily: F.mono, fontSize: 13, fontWeight: 500, color: statusColor(m.status) }}>{m.id}</div>
              <div style={{ fontFamily: F.mono, fontSize: 9, color: C.muted, letterSpacing: "0.06em", marginTop: 2 }}>{m.type}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: statusColor(m.status), animation: dotAnim(m.status) }} />
              <span style={{ fontFamily: F.mono, fontSize: 11, color: statusColor(m.status), letterSpacing: "0.1em" }}>{m.status}</span>
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, textAlign: "right" }}>
              {m.temp != null && (
                <span style={{ color: C.red, fontWeight: 500 }}>{m.temp}°F <span style={{ color: C.red, animation: "blink 1s step-end infinite" }}>⬆</span></span>
              )}
              {c != null && (
                <span style={{ color: C.muted }}>CYC: <span style={{ color: C.text }}>{c.toLocaleString()}</span></span>
              )}
            </div>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor(m.status), opacity: 0.4 }} />
          </div>
        );
      })}

      {/* Alert row */}
      <div style={{ padding: "10px 16px", borderTop: `1px solid rgba(224,82,82,0.3)`, background: "rgba(224,82,82,0.05)", display: "flex", gap: 8, alignItems: "center" }}>
        <span style={{ fontFamily: F.mono, fontSize: 10, color: C.red, letterSpacing: "0.1em" }}>ALERT</span>
        <span style={{ fontFamily: F.mono, fontSize: 10, color: C.muted }}>COLD-A temp exceeded 41.0°F at 03:47:11 — SMS sent to ops-manager</span>
      </div>
    </div>
  );
}

// ─── Uptime Bar ─────────────────────────────────────────────────────────────
const UPTIME_DAYS = [
  { day: "MON", segs: [{ pct: 92, color: C.green }, { pct: 5, color: C.red }, { pct: 3, color: C.muted }] },
  { day: "TUE", segs: [{ pct: 100, color: C.green }] },
  { day: "WED", segs: [{ pct: 78, color: C.green }, { pct: 18, color: "#e8a219" }, { pct: 4, color: C.muted }] },
  { day: "THU", segs: [{ pct: 97, color: C.green }, { pct: 3, color: C.red }] },
  { day: "FRI", segs: [{ pct: 89, color: C.green }, { pct: 11, color: C.red }] },
  { day: "SAT", segs: [{ pct: 64, color: C.green }, { pct: 36, color: C.muted }] },
  { day: "SUN", segs: [{ pct: 0, color: C.muted }] },
];

function UptimeBar() {
  return (
    <div style={{ background: C.bg2, border: `1px solid ${C.border}`, borderTop: "none", padding: "14px 16px" }}>
      <div style={{ display: "flex", gap: 6, justifyContent: "space-between", marginBottom: 8 }}>
        {UPTIME_DAYS.map((d) => (
          <div key={d.day} style={{ flex: 1 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 1, height: 40, marginBottom: 4 }}>
              {d.segs.map((s, i) => (
                <div key={i} style={{ background: s.color, flex: s.pct, borderRadius: 1, opacity: s.pct === 0 ? 0.15 : 0.85, minHeight: s.pct > 0 ? 2 : 0 }} />
              ))}
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 9, color: C.muted, letterSpacing: "0.06em", textAlign: "center" }}>{d.day}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 4 }}>
        {[{ c: C.green, l: "Running" }, { c: C.red, l: "Down" }, { c: "#e8a219", l: "Idle" }, { c: C.muted, l: "Off" }].map(x => (
          <div key={x.l} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 6, height: 6, borderRadius: 1, background: x.c }} />
            <span style={{ fontFamily: F.mono, fontSize: 9, color: C.muted, letterSpacing: "0.06em" }}>{x.l}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Animated Terminal ───────────────────────────────────────────────────────
const TERM_LINES = [
  { type: "comment", text: "// Cold storage unit A — 02:14:33" },
  { type: "pair", key: "sensor_id", val: '"cs-unit-A"', color: C.green },
  { type: "pair", key: "temp_f   ", val: "37.2",       color: C.green },
  { type: "pair", key: "humidity ", val: "68%",        color: C.green },
  { type: "pair", key: "status   ", val: "WITHIN_RANGE", color: C.green },
  { type: "blank" },
  { type: "comment", text: "// 03:47:11 — Compressor event" },
  { type: "pair", key: "temp_f   ", val: "44.8 — rising", color: C.accent },
  { type: "alert", label: "ALERT", key: "threshold", val: "exceeded 41.0°F" },
  { type: "alert", label: "ALERT", key: "sms_sent ", val: "ops-manager" },
  { type: "blank" },
  { type: "comment", text: "// 04:02:55 — Corrective action logged" },
  { type: "pair", key: "temp_f   ", val: "38.1 — restored", color: C.green },
  { type: "pair", key: "event_log", val: "SharePoint / FDA_TempLog", color: C.green },
  { type: "pair", key: "duration ", val: "15m 44s out of range", color: C.green },
  { type: "blank" },
  { type: "cursor" },
];

function AnimatedTerminal() {
  const [ref, visible] = useReveal();
  const [shown, setShown] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (!visible || started.current) return;
    started.current = true;
    let i = 0;
    const step = () => {
      i++;
      setShown(i);
      if (i < TERM_LINES.length) setTimeout(step, TERM_LINES[i - 1].type === "blank" ? 80 : 330);
    };
    setTimeout(step, 400);
  }, [visible]);

  const renderLine = (l, idx) => {
    if (l.type === "blank") return <div key={idx} style={{ height: 14 }} />;
    if (l.type === "cursor") return <div key={idx}><span style={{ fontFamily: F.mono, fontSize: 12, color: C.muted }}>// Monitoring... </span><span style={{ display: "inline-block", width: 8, height: 14, background: C.text, verticalAlign: "middle", animation: "blink 1s step-end infinite" }} /></div>;
    if (l.type === "comment") return <div key={idx} style={{ fontFamily: F.mono, fontSize: 12, color: C.muted }}>{l.text}</div>;
    if (l.type === "pair") return <div key={idx}><span style={{ fontFamily: F.mono, fontSize: 12, color: C.blue }}>{l.key}</span><span style={{ fontFamily: F.mono, fontSize: 12, color: C.muted }}>  </span><span style={{ fontFamily: F.mono, fontSize: 12, color: l.color }}>{l.val}</span></div>;
    if (l.type === "alert") return <div key={idx}><span style={{ fontFamily: F.mono, fontSize: 12, color: C.red, fontWeight: 500 }}>{l.label}</span><span style={{ fontFamily: F.mono, fontSize: 12, color: C.muted }}>  </span><span style={{ fontFamily: F.mono, fontSize: 12, color: C.blue }}>{l.key}</span><span style={{ fontFamily: F.mono, fontSize: 12, color: C.muted }}>  </span><span style={{ fontFamily: F.mono, fontSize: 12, color: C.accent }}>{l.val}</span></div>;
    return null;
  };

  return (
    <div ref={ref} style={{ border: `1px solid ${C.border2}`, background: C.bg3, overflow: "hidden" }}>
      <div style={{ background: C.bg2, borderBottom: `1px solid ${C.border}`, padding: "10px 16px", display: "flex", alignItems: "center", gap: 8 }}>
        {["#e05252","#e8a219","#3db87a"].map((c,i) => <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
        <span style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, marginLeft: 8, letterSpacing: "0.08em", textTransform: "uppercase" }}>plantpulse / cold-storage-A / live</span>
      </div>
      <div style={{ padding: "20px", lineHeight: 2.1, minHeight: 320 }}>
        {TERM_LINES.slice(0, shown).map((l, i) => renderLine(l, i))}
      </div>
    </div>
  );
}

// ─── Break-Even Calculator ───────────────────────────────────────────────────
function Calculator() {
  const [ref, visible] = useReveal();
  const [rate, setRate] = useState(300);
  const pilot = 3500;
  const stopsToBreakEven = Math.ceil(pilot / rate);
  const hoursDown = Math.ceil(pilot / rate);
  const daysAt1Stop = Math.round(stopsToBreakEven * 7);
  const daysAt2Stop = Math.round(stopsToBreakEven * 3.5);

  return (
    <div ref={ref} style={{ border: `1px solid ${C.border2}`, background: C.bg2, padding: 32, opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(20px)", transition: "opacity 0.5s, transform 0.5s" }}>
      <div style={{ fontFamily: F.mono, fontSize: 10, color: C.accent, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 20 }}>Break-even calculator</div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
          <span style={{ fontFamily: F.body, fontSize: 14, color: C.muted }}>Your hourly downtime cost</span>
          <span style={{ fontFamily: F.mono, fontSize: 14, color: C.accent, fontWeight: 500 }}>${rate.toLocaleString()}/hr</span>
        </div>
        <input
          type="range" min={50} max={1000} step={25} value={rate}
          onChange={e => setRate(Number(e.target.value))}
          style={{ width: "100%", accentColor: C.accent, cursor: "pointer", height: 4 }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
          <span style={{ fontFamily: F.mono, fontSize: 9, color: C.muted }}>$50/hr</span>
          <span style={{ fontFamily: F.mono, fontSize: 9, color: C.muted }}>$1,000/hr</span>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: C.bg, border: `1px solid ${C.border}`, padding: "16px 20px" }}>
          <div style={{ fontFamily: F.mono, fontSize: 9, color: C.muted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Stops to break even</div>
          <div style={{ fontFamily: F.head, fontSize: 40, fontWeight: 700, color: C.accent, lineHeight: 1 }}>{stopsToBreakEven}</div>
          <div style={{ fontFamily: F.mono, fontSize: 10, color: C.muted, marginTop: 4 }}>at 1hr avg per stop</div>
        </div>
        <div style={{ background: C.bg, border: `1px solid ${C.border}`, padding: "16px 20px" }}>
          <div style={{ fontFamily: F.mono, fontSize: 9, color: C.muted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>Days to break even</div>
          <div style={{ fontFamily: F.head, fontSize: 40, fontWeight: 700, color: C.accent, lineHeight: 1 }}>
            {rate >= 300 ? "30–60" : rate >= 150 ? "45–90" : "60–120"}
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 10, color: C.muted, marginTop: 4 }}>typical observed range</div>
        </div>
      </div>
      <div style={{ marginTop: 16, padding: "12px 16px", background: "rgba(232,162,25,0.06)", border: `1px solid rgba(232,162,25,0.2)` }}>
        <span style={{ fontFamily: F.mono, fontSize: 11, color: C.muted }}>
          At ${rate}/hr, preventing <strong style={{ color: C.text }}>{stopsToBreakEven} stops</strong> of 1hr each covers the full pilot cost.
        </span>
      </div>
    </div>
  );
}

// ─── Industry Tabs ──────────────────────────────────────────────────────────
const VERTICALS = [
  {
    label: "Machine Shop",
    headline: "You know what CNC downtime costs. Your shift log doesn't.",
    sub: "Metal fabrication / precision machining",
    desc: "Unplanned stops in a CNC shop don't announce themselves. By the time a machinist flags the issue, the machine has been idle for 20 minutes. You're tracking production in a shift log filled out from memory at the end of the day.",
    pains: [
      "You can't tell if a machine stopped for 4 minutes or 40 until you check the log",
      "Root cause analysis is guesswork — no timestamped data to trace a failure",
      "Maintenance scheduling is calendar-based, not condition-based",
      "Spindle utilization reports are estimates, not measurements",
    ],
    cards: [
      { title: "Machine state monitoring", body: "Running, idle, stopped, alarm. Every state change timestamped. No operator input required. Feeds directly into your OEE calculation." },
      { title: "Vibration trending", body: "Catches bearing wear before it becomes a failure. Builds your maintenance schedule from actual readings, not a fixed calendar interval." },
    ],
    quote: "We had a machine going idle 18 minutes per shift for six weeks. Total: 36 hours. Nobody noticed until we saw the data.",
    quoteRole: "Shop Owner, Houston precision machining",
  },
  {
    label: "Food Mfg",
    headline: "The auditor doesn't care what you think the temp was.",
    sub: "Food manufacturing / cold chain",
    desc: "FDA and SQF auditors ask for temperature logs. Right now you're checking manually twice a day and writing it in a notebook. When they ask for last Tuesday overnight, you tell them you check manually. That is the audit finding.",
    pains: [
      "Manual temperature checks miss overnight events entirely",
      "Audit requests for specific time windows expose gaps in your records",
      "No alert when cold storage fails at 2am — you find out at 6am shift start",
      "Corrective action documentation is written after the fact from memory",
    ],
    cards: [
      { title: "Continuous cold chain logging", body: "Every reading timestamped and stored in SharePoint automatically. Uneditable. Audit-ready. The FDA log you wish you'd always had." },
      { title: "Threshold alerts", body: "SMS to the ops manager the moment a unit crosses your critical limit. Corrective action gets started before product is compromised." },
    ],
    quote: "Our auditor asked for temp records from a specific 6-hour window three months ago. We handed them the exact printout in 2 minutes.",
    quoteRole: "Plant Manager, RTE food facility",
  },
  {
    label: "Packaging",
    headline: "Missing a Thursday shipment is a contract conversation.",
    sub: "Contract packaging / co-packing",
    desc: "In contract packaging, the machine that fails at 2am is the machine that costs you a Friday delivery. The customer doesn't care about your equipment failure. They care about the pallet that wasn't on the truck.",
    pains: [
      "Line stoppages overnight go undetected until the morning crew arrives",
      "Throughput reports are estimates — you're invoicing on guesswork",
      "No early warning on filler or sealer issues before full failure",
      "Missed shipments trigger contract penalty clauses",
    ],
    cards: [
      { title: "Cycle and throughput counters", body: "Actual unit counts per shift, per line, per run. Accurate customer reporting. Your invoice matches what actually shipped." },
      { title: "24/7 downtime alerts", body: "If the line goes down at 3am, you know at 3am. Not at 6am when the shift supervisor walks in." },
    ],
    quote: "We had a filler go down at 2:47am. SMS hit the manager at 2:48am. Line was back up by 4:15am. That shipment made the truck.",
    quoteRole: "Operations Director, contract packaging",
  },
];

function VerticalTabs() {
  const [active, setActive] = useState(0);
  const [ref, visible] = useReveal();
  const v = VERTICALS[active];

  return (
    <div ref={ref} style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(20px)", transition: "opacity 0.5s, transform 0.5s" }}>
      <div style={{ display: "flex", gap: 0, border: `1px solid ${C.border2}`, width: "fit-content", marginBottom: 40 }}>
        {VERTICALS.map((v, i) => (
          <button key={i} onClick={() => setActive(i)} style={{ fontFamily: F.head, fontSize: 13, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", padding: "10px 22px", color: active === i ? "#000" : C.muted, background: active === i ? C.accent : "transparent", border: "none", borderRight: i < 2 ? `1px solid ${C.border2}` : "none", cursor: "pointer", transition: "background 0.15s, color 0.15s" }}>
            {v.label}
          </button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "start" }}>
        <div>
          <h3 style={{ fontFamily: F.head, fontSize: 28, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.02em", marginBottom: 8, lineHeight: 1.1 }}>{v.headline}</h3>
          <span style={{ fontFamily: F.mono, fontSize: 11, color: C.accent, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 20, display: "block" }}>{v.sub}</span>
          <p style={{ fontSize: 15, color: C.muted, lineHeight: 1.7, fontWeight: 300, marginBottom: 28 }}>{v.desc}</p>
          <ul style={{ listStyle: "none", border: `1px solid ${C.border}` }}>
            {v.pains.map((p, i) => (
              <li key={i} style={{ padding: "14px 20px", borderBottom: i < v.pains.length - 1 ? `1px solid ${C.border}` : "none", fontSize: 13, color: C.muted, fontWeight: 300, lineHeight: 1.5, display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span style={{ fontFamily: F.mono, fontSize: 10, color: C.accent, flexShrink: 0, marginTop: 2 }}>0{i+1}</span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div>
          {v.cards.map((c, i) => (
            <div key={i} style={{ background: C.bg, border: `1px solid ${C.border2}`, padding: 28, marginBottom: 16 }}>
              <h4 style={{ fontFamily: F.head, fontSize: 16, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 8 }}>{c.title}</h4>
              <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6, fontWeight: 300 }}>{c.body}</p>
            </div>
          ))}
          <div style={{ background: C.bg, border: `1px solid ${C.accent}`, padding: "20px 24px" }}>
            <span style={{ fontFamily: F.mono, fontSize: 10, color: C.accent, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 8, display: "block" }}>Field report</span>
            <p style={{ fontSize: 15, color: C.text, fontWeight: 300, lineHeight: 1.6, fontStyle: "italic" }}>"{v.quote}"</p>
            <p style={{ fontSize: 12, color: C.muted, marginTop: 8, fontWeight: 300 }}>{v.quoteRole}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Reveal wrapper ─────────────────────────────────────────────────────────
function Reveal({ children, delay = 0, style = {} }) {
  const [ref, visible] = useReveal();
  return (
    <div ref={ref} style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(24px)", transition: `opacity 0.5s ${delay}ms ease, transform 0.5s ${delay}ms ease`, ...style }}>
      {children}
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────
export default function PlantPulse() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  const S = { // section base
    padding: "100px 48px",
  };
  const inner = { maxWidth: 1100, margin: "0 auto" };

  return (
    <>
      <FontLink />

      {/* NAV */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 48px", height: 64, borderBottom: `1px solid ${scrolled ? C.border : "transparent"}`, background: scrolled ? "rgba(13,15,16,0.96)" : "rgba(13,15,16,0.7)", backdropFilter: "blur(12px)", transition: "background 0.3s, border-color 0.3s" }}>
        <div style={{ fontFamily: F.head, fontSize: 20, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>
          Plant<span style={{ color: C.accent }}>Pulse</span>
        </div>
        <ul style={{ display: "flex", gap: 32, listStyle: "none" }}>
          {[["#verticals","Industries"],["#how","How It Works"],["#pricing","Pricing"],["#contact","Contact"]].map(([href, label]) => (
            <li key={href}><a href={href} style={{ fontSize: 13, fontWeight: 500, letterSpacing: "0.06em", textTransform: "uppercase", color: C.muted, transition: "color 0.2s" }} onMouseEnter={e => e.target.style.color = C.text} onMouseLeave={e => e.target.style.color = C.muted}>{label}</a></li>
          ))}
        </ul>
        <a href="#contact" style={{ background: C.accent, color: "#000", fontFamily: F.head, fontSize: 13, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", padding: "9px 20px", transition: "opacity 0.2s" }} onMouseEnter={e => e.target.style.opacity = "0.85"} onMouseLeave={e => e.target.style.opacity = "1"}>
          Book a Floor Walk
        </a>
      </nav>

      {/* HERO */}
      <section style={{ minHeight: "100vh", display: "flex", alignItems: "center", padding: "120px 48px 80px", position: "relative", overflow: "hidden" }}>
        {/* background grid */}
        <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.025) 1px,transparent 1px)", backgroundSize: "60px 60px", pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: -200, right: -100, width: 700, height: 700, borderRadius: "50%", background: "radial-gradient(circle,rgba(232,162,25,0.07) 0%,transparent 70%)", pointerEvents: "none" }} />

        <div style={{ position: "relative", maxWidth: 1100, margin: "0 auto", width: "100%", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, alignItems: "center" }}>
          {/* left */}
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: F.mono, fontSize: 12, color: C.accent, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 28, border: `1px solid rgba(232,162,25,0.3)`, padding: "6px 12px", animation: "fadeUp 0.6s ease both" }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: C.accent, animation: "blink 1.4s ease-in-out infinite", display: "block", flexShrink: 0 }} />
              For owner-operated manufacturers
            </div>
            <h1 style={{ fontFamily: F.head, fontSize: "clamp(50px,6.5vw,84px)", fontWeight: 800, lineHeight: 0.92, letterSpacing: "-0.01em", textTransform: "uppercase", marginBottom: 28, animation: "fadeUp 0.6s 0.1s ease both" }}>
              Know what's<br />happening on<br />your <span style={{ color: C.accent }}>floor.</span>
            </h1>
            <p style={{ fontSize: 18, color: C.muted, maxWidth: 520, lineHeight: 1.7, marginBottom: 40, fontWeight: 300, animation: "fadeUp 0.6s 0.2s ease both" }}>
              You run production in Excel. Equipment stops and you find out ten minutes later. Shift logs are filled from memory. We fix that with 1-2 sensors, a one-day install, and zero changes to how you already work.
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 20, animation: "fadeUp 0.6s 0.3s ease both" }}>
              <a href="#contact" style={{ display: "inline-block", background: C.accent, color: "#000", fontFamily: F.head, fontSize: 15, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", padding: "14px 32px", transition: "opacity 0.2s" }} onMouseEnter={e => e.target.style.opacity="0.85"} onMouseLeave={e => e.target.style.opacity="1"}>
                Book a Free Floor Walk
              </a>
              <a href="#how" style={{ color: C.muted, fontSize: 14, fontWeight: 500, letterSpacing: "0.04em", paddingBottom: 2, borderBottom: `1px solid ${C.border2}`, transition: "color 0.2s" }} onMouseEnter={e => e.target.style.color=C.text} onMouseLeave={e => e.target.style.color=C.muted}>
                See how it works
              </a>
            </div>
          </div>

          {/* right — live HMI */}
          <div style={{ animation: "fadeUp 0.6s 0.4s ease both" }}>
            <LiveHMI />
            <UptimeBar />
            <div style={{ padding: "10px 16px", background: C.bg2, border: `1px solid ${C.border}`, borderTop: "none", display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontFamily: F.mono, fontSize: 9, color: C.muted, letterSpacing: "0.06em" }}>7-DAY UPTIME SUMMARY — CNC-001</span>
              <span style={{ fontFamily: F.mono, fontSize: 9, color: C.green }}>93.2% UPTIME</span>
            </div>
          </div>
        </div>
      </section>

      {/* PROOF STRIP */}
      <div style={{ borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, padding: "18px 48px", background: C.bg2, display: "flex", alignItems: "center", gap: 0, overflow: "hidden" }}>
        <span style={{ fontFamily: F.mono, fontSize: 10, color: C.muted, letterSpacing: "0.12em", textTransform: "uppercase", whiteSpace: "nowrap", marginRight: 32, flexShrink: 0 }}>Live in Houston shops</span>
        <div style={{ display: "flex", gap: 40, flexWrap: "wrap" }}>
          {["CNC machine shops","Food manufacturers","Contract packagers","Zero proprietary lock-in","Data in your Excel"].map(x => (
            <span key={x} style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, letterSpacing: "0.06em" }}><strong style={{ color: C.text, fontWeight: 500 }}>✓</strong> {x}</span>
          ))}
        </div>
      </div>

      {/* STATS BAR */}
      <div style={{ borderBottom: `1px solid ${C.border}`, padding: "0 48px", background: C.bg }}>
        <div style={{ ...inner, display: "grid", gridTemplateColumns: "repeat(4,1fr)" }}>
          {[
            { target: 8, suffix: " hrs", label: "Max install time\nNo production stop" },
            { prefix: "$", target: 300, suffix: "/hr", label: "Avg CNC downtime cost\nIndustry baseline" },
            { target: 30, suffix: " days", label: "Typical break-even\nFrom first sensor" },
            { prefix: "<$", target: 3500, label: "Pilot cost, all-in\nCancel anytime" },
          ].map((s, i) => (
            <div key={i} style={{ padding: "32px", borderRight: i < 3 ? `1px solid ${C.border}` : "none" }}>
              <Counter target={s.target} prefix={s.prefix} suffix={s.suffix} />
              <span style={{ fontSize: 12, color: C.muted, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 500, lineHeight: 1.5, whiteSpace: "pre-line", display: "block" }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* VERTICALS */}
      <section id="verticals" style={{ ...S, background: C.bg2 }}>
        <div style={inner}>
          <Reveal><span style={{ fontFamily: F.mono, fontSize: 11, color: C.accent, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 16, display: "block" }}>Industries we serve</span></Reveal>
          <Reveal delay={100}><h2 style={{ fontFamily: F.head, fontSize: "clamp(32px,4vw,52px)", fontWeight: 700, textTransform: "uppercase", lineHeight: 1, letterSpacing: "-0.01em", marginBottom: 16 }}>Your vertical. <span style={{ color: C.accent }}>Your problem.</span></h2></Reveal>
          <Reveal delay={150}><p style={{ fontSize: 17, color: C.muted, maxWidth: 560, lineHeight: 1.7, fontWeight: 300, marginBottom: 60 }}>Three types of shops call us. The problem looks different, but the root cause is the same: no real-time data from the floor.</p></Reveal>
          <VerticalTabs />
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" style={{ ...S, background: C.bg }}>
        <div style={inner}>
          <Reveal><span style={{ fontFamily: F.mono, fontSize: 11, color: C.accent, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 16, display: "block" }}>How it works</span></Reveal>
          <Reveal delay={100}><h2 style={{ fontFamily: F.head, fontSize: "clamp(32px,4vw,52px)", fontWeight: 700, textTransform: "uppercase", lineHeight: 1, letterSpacing: "-0.01em", marginBottom: 16 }}>Three steps. <span style={{ color: C.accent }}>One day.</span></h2></Reveal>
          <Reveal delay={150}><p style={{ fontSize: 17, color: C.muted, maxWidth: 560, lineHeight: 1.7, fontWeight: 300, marginBottom: 60 }}>We come to your facility, walk the floor, install sensors on your schedule, and connect everything to your existing Microsoft stack.</p></Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 2, background: C.border, border: `1px solid ${C.border}` }}>
            {[
              { num: "01", title: "We walk your floor.", body: "We visit your site, identify the one or two sensors with the clearest ROI, and give you a fixed cost before you commit to anything.", detail: "No charge for the floor walk. No obligation." },
              { num: "02", title: "Sensors go in. Line stays up.", body: "We mount industrial sensors on existing equipment. No modifications. No downtime. Everything is wired and commissioned while your operation runs.", detail: "Typical install: 4-8 hours. Hardware: under $500 for the pilot." },
              { num: "03", title: "30 days. Then you decide.", body: "After 30 days you have real data from your operation. We review it together. You decide what to add, what to skip, and whether the value is there.", detail: "Monthly project cost: ~$3K. Cancel anytime." },
            ].map((s, i) => (
              <Reveal key={i} delay={i * 100}>
                <div style={{ background: C.bg, padding: "40px 32px", position: "relative", height: "100%" }}>
                  <span style={{ fontFamily: F.mono, fontSize: 11, color: C.accent, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 20, display: "block" }}>Step {s.num}</span>
                  <h3 style={{ fontFamily: F.head, fontSize: 22, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.02em", marginBottom: 12 }}>{s.title}</h3>
                  <p style={{ fontSize: 14, color: C.muted, lineHeight: 1.7, fontWeight: 300 }}>{s.body}</p>
                  <div style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, letterSpacing: "0.06em", marginTop: 20, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>{s.detail}</div>
                  {i < 2 && <div style={{ position: "absolute", top: 44, right: -10, width: 20, height: 2, background: C.accent, zIndex: 2 }} />}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES + TERMINAL */}
      <section id="features" style={{ ...S, background: C.bg2 }}>
        <div style={inner}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80, alignItems: "start" }}>
            <div>
              <Reveal><span style={{ fontFamily: F.mono, fontSize: 11, color: C.accent, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 16, display: "block" }}>What gets installed</span></Reveal>
              <Reveal delay={100}><h2 style={{ fontFamily: F.head, fontSize: "clamp(32px,4vw,52px)", fontWeight: 700, textTransform: "uppercase", lineHeight: 1, letterSpacing: "-0.01em", marginBottom: 16 }}>Sensors you <span style={{ color: C.accent }}>own.</span><br />Data you <span style={{ color: C.accent }}>keep.</span></h2></Reveal>
              <Reveal delay={150}><p style={{ fontSize: 17, color: C.muted, maxWidth: 520, lineHeight: 1.7, fontWeight: 300, marginBottom: 40 }}>Off-the-shelf industrial hardware. No proprietary lock-in. No cloud subscription for basic data access. Everything goes into systems you already control.</p></Reveal>
              <ul style={{ listStyle: "none", border: `1px solid ${C.border}` }}>
                {[
                  { title: "Machine state monitoring", body: "Running, idle, stopped, alarm. Every state change timestamped and logged. No operator input required." },
                  { title: "Temperature and humidity", body: "Continuous logging for cold storage, process zones, and equipment. Alert the moment a threshold is crossed." },
                  { title: "Vibration and condition monitoring", body: "Catches mechanical wear before it becomes a failure. Trend data builds your maintenance schedule from real readings, not guesses." },
                  { title: "Cycle and throughput counters", body: "Actual unit counts per shift, per line, per run. Accurate customer reporting. No more end-of-shift estimates." },
                  { title: "Excel and SharePoint output", body: "Data lands where your team already works. No new interface to learn. No new login. Existing reports stay intact." },
                ].map((f, i, arr) => (
                  <Reveal key={i} delay={i * 60}>
                    <li style={{ display: "flex", alignItems: "flex-start", gap: 16, padding: "20px 24px", borderBottom: i < arr.length - 1 ? `1px solid ${C.border}` : "none", transition: "background 0.15s", cursor: "default" }} onMouseEnter={e => e.currentTarget.style.background=C.bg3} onMouseLeave={e => e.currentTarget.style.background="transparent"}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: C.accent, marginTop: 6, flexShrink: 0 }} />
                      <div>
                        <h4 style={{ fontFamily: F.head, fontSize: 15, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 4 }}>{f.title}</h4>
                        <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6, fontWeight: 300 }}>{f.body}</p>
                      </div>
                    </li>
                  </Reveal>
                ))}
              </ul>
            </div>
            <div>
              <AnimatedTerminal />
              <div style={{ marginTop: 16, padding: "16px 20px", border: `1px solid ${C.border}`, background: C.bg }}>
                <div style={{ fontFamily: F.mono, fontSize: 10, color: C.muted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>This log is audit-ready</div>
                <p style={{ fontSize: 13, color: C.muted, fontWeight: 300, lineHeight: 1.6 }}>Timestamped, uneditable, stored in SharePoint. The FDA does not ask if you "think it was fine." They ask for the record.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING / ECONOMICS */}
      <section id="pricing" style={{ ...S, background: C.bg }}>
        <div style={inner}>
          <Reveal><span style={{ fontFamily: F.mono, fontSize: 11, color: C.accent, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 16, display: "block" }}>Pricing</span></Reveal>
          <Reveal delay={100}><h2 style={{ fontFamily: F.head, fontSize: "clamp(32px,4vw,52px)", fontWeight: 700, textTransform: "uppercase", lineHeight: 1, letterSpacing: "-0.01em", marginBottom: 16 }}>One hour of CNC downtime costs<br />more than <span style={{ color: C.accent }}>a week of this.</span></h2></Reveal>
          <Reveal delay={150}><p style={{ fontSize: 17, color: C.muted, maxWidth: 560, lineHeight: 1.7, fontWeight: 300, marginBottom: 60 }}>No license fee. No per-user pricing. No minimum contract. You pay for engineering and install work, not for access to your own data.</p></Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "start" }}>
            <div>
              <Reveal>
                <div style={{ border: `1px solid ${C.accent}`, background: C.bg2, padding: 40, position: "relative" }}>
                  <div style={{ position: "absolute", top: -1, left: 32, background: C.accent, color: "#000", fontFamily: F.mono, fontSize: 10, fontWeight: 500, letterSpacing: "0.1em", textTransform: "uppercase", padding: "4px 10px" }}>Pilot engagement</div>
                  <span style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 12, display: "block" }}>Monthly project cost</span>
                  <div style={{ fontFamily: F.head, fontSize: 48, fontWeight: 700, lineHeight: 1, marginBottom: 4 }}>~$3K <span style={{ fontSize: 20, color: C.muted, fontWeight: 400 }}>/ month</span></div>
                  <p style={{ fontSize: 13, color: C.muted, marginTop: 12, marginBottom: 28, lineHeight: 1.6, fontWeight: 300 }}>Covers engineering design, sensor programming, on-site installation, MS integration, alert setup, and ongoing support. Hardware billed separately: typically $300-$500 for a two-sensor pilot.</p>
                  <ul style={{ listStyle: "none", borderTop: `1px solid ${C.border}`, paddingTop: 24, display: "flex", flexDirection: "column", gap: 10 }}>
                    {["On-site floor walk and sensor placement assessment","Engineering and custom programming for your equipment","Installation and commissioning, no production stop","Excel and SharePoint data integration","SMS and email alert configuration","Monthly data review and expansion planning"].map((item, i) => (
                      <li key={i} style={{ fontSize: 13, color: C.muted, display: "flex", alignItems: "flex-start", gap: 10, fontWeight: 300 }}>
                        <div style={{ width: 14, height: 14, borderRadius: "50%", background: "rgba(61,184,122,0.12)", border: `1px solid ${C.green}`, flexShrink: 0, marginTop: 2 }} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
              <Reveal delay={100}>
                <Calculator />
              </Reveal>
            </div>
            <Reveal delay={50}>
              <div>
                <h3 style={{ fontFamily: F.head, fontSize: 22, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.02em", marginBottom: 28, lineHeight: 1.2 }}>This is not a cost. It's a trade.</h3>
                {[
                  "One unplanned CNC stop per week at $300/hr is $1,200 a month. The pilot pays for itself if it prevents four stops.",
                  "One FDA audit finding costs more than a year of temperature monitoring. Cold storage sensors are cheap compliance insurance.",
                  "You own the hardware. No recurring sensor licensing. No proprietary gateway you have to rent to access your own data.",
                  "Data stays in SharePoint and Excel. You are not locked into a dashboard you pay monthly to access.",
                  "Start with one problem on one machine. If you don't see value in 30 days, you stop. No penalties, no notice period.",
                ].map((text, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: 13, color: C.muted, fontWeight: 300, marginBottom: 14, lineHeight: 1.6 }}>
                    <span style={{ color: C.green, fontSize: 14, lineHeight: 1.5, flexShrink: 0 }}>+</span>
                    {text}
                  </div>
                ))}
                <div style={{ marginTop: 32, padding: "20px 24px", border: `1px solid ${C.border}`, background: C.bg2 }}>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: C.muted, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>Typical break-even</div>
                  <div style={{ fontFamily: F.head, fontSize: 36, fontWeight: 700, color: C.accent }}>30-60 days</div>
                  <div style={{ fontSize: 13, color: C.muted, marginTop: 4, fontWeight: 300 }}>From first sensor to documented downtime reduction or compliance coverage</div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* OBJECTIONS */}
      <section style={{ ...S, background: C.bg2 }}>
        <div style={inner}>
          <Reveal><span style={{ fontFamily: F.mono, fontSize: 11, color: C.accent, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 16, display: "block" }}>Common questions</span></Reveal>
          <Reveal delay={100}><h2 style={{ fontFamily: F.head, fontSize: "clamp(32px,4vw,52px)", fontWeight: 700, textTransform: "uppercase", lineHeight: 1, letterSpacing: "-0.01em", marginBottom: 16 }}>Things people ask <span style={{ color: C.accent }}>before</span> saying yes.</h2></Reveal>
          <Reveal delay={150}><p style={{ fontSize: 17, color: C.muted, maxWidth: 560, lineHeight: 1.7, fontWeight: 300, marginBottom: 60 }}>Owner-operators ask the same three questions. Here are the direct answers.</p></Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, background: C.border, border: `1px solid ${C.border}` }}>
            {[
              { q: '"We already track everything in Excel."', a: "That's exactly where your data goes. We write to your existing spreadsheets and SharePoint. You do not replace Excel. You give it real-time sensor inputs instead of end-of-shift estimates from memory." },
              { q: '"We can\'t stop the line for an install."', a: "Installation takes 4-8 hours and happens alongside your operation. Sensors mount on existing equipment without modification. Your line does not stop. We have done this in active CNC shops and running packaging lines." },
              { q: '"We don\'t have budget for a big system."', a: "This is not a big system. You are not buying SCADA. You are buying two sensors and a month of engineering time. The pilot is under $3,500 all-in. If it doesn't pay for itself in 60 days, you stop and owe nothing more." },
            ].map((obj, i) => (
              <Reveal key={i} delay={i * 80}>
                <div style={{ background: C.bg2, padding: "32px 28px" }}>
                  <div style={{ fontFamily: F.head, fontSize: 17, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em", marginBottom: 14, color: C.text, lineHeight: 1.2 }}>{obj.q}</div>
                  <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.7, fontWeight: 300 }}>{obj.a}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WHO CALLS */}
      <section style={{ ...S, background: C.bg }}>
        <div style={inner}>
          <Reveal><span style={{ fontFamily: F.mono, fontSize: 11, color: C.accent, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 16, display: "block" }}>Who contacts us</span></Reveal>
          <Reveal delay={100}><h2 style={{ fontFamily: F.head, fontSize: "clamp(32px,4vw,52px)", fontWeight: 700, textTransform: "uppercase", lineHeight: 1, letterSpacing: "-0.01em", marginBottom: 16 }}>One person makes <span style={{ color: C.accent }}>the call.</span></h2></Reveal>
          <Reveal delay={150}><p style={{ fontSize: 17, color: C.muted, maxWidth: 560, lineHeight: 1.7, fontWeight: 300, marginBottom: 60 }}>In a 50-200 person shop, one person owns production and signs checks. No steering committee. No IT approval process. One conversation, one decision.</p></Reveal>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 1, background: C.border, border: `1px solid ${C.border}` }}>
            {[
              { vertical: "Machine shop / metal fabrication", name: "Shop Owner or General Manager", trigger: "\"I just had three machines down this week and I still don't know exactly why the second one stopped.\"", why: "They own the P&L. They know what downtime costs. One conversation about CNC monitoring closes in a single call." },
              { vertical: "Food manufacturing", name: "Plant Manager or Owner", trigger: "\"Our auditor asked for temperature records from last Tuesday overnight. I had to tell them we check manually twice a day.\"", why: "Compliance risk is personal for them. They don't need to be sold on the value. They need to know the cost and the timeline." },
              { vertical: "Contract packaging", name: "Operations Director or Owner", trigger: "\"We missed a Thursday shipment because the filler went down at 2am and nobody noticed until 6.\"", why: "They're measuring missed shipments against contract penalties. The math on monitoring vs. lost contracts is obvious to them without a sales pitch." },
            ].map((r, i) => (
              <Reveal key={i} delay={i * 80}>
                <div style={{ background: C.bg, padding: "32px 28px" }}>
                  <span style={{ fontFamily: F.mono, fontSize: 10, color: C.accent, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 12, display: "block" }}>{r.vertical}</span>
                  <div style={{ fontFamily: F.head, fontSize: 22, fontWeight: 700, textTransform: "uppercase", marginBottom: 16, lineHeight: 1.1 }}>{r.name}</div>
                  <div style={{ fontSize: 14, color: C.muted, lineHeight: 1.6, fontWeight: 300, fontStyle: "italic", paddingLeft: 16, borderLeft: `2px solid ${C.border2}`, marginBottom: 16 }}>{r.trigger}</div>
                  <div style={{ fontSize: 13, color: C.muted, fontWeight: 300, lineHeight: 1.6 }}>{r.why}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="contact" style={{ background: C.bg2, padding: "100px 48px", borderTop: `1px solid ${C.border}` }}>
        <div style={{ maxWidth: 680, margin: "0 auto", textAlign: "center" }}>
          <Reveal><span style={{ fontFamily: F.mono, fontSize: 11, color: C.accent, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 16, display: "block" }}>Get started</span></Reveal>
          <Reveal delay={100}><h2 style={{ fontFamily: F.head, fontSize: "clamp(32px,4vw,52px)", fontWeight: 700, textTransform: "uppercase", lineHeight: 1, letterSpacing: "-0.01em", marginBottom: 16 }}>We come to you.<br /><span style={{ color: C.accent }}>No cost. No pitch.</span></h2></Reveal>
          <Reveal delay={150}><p style={{ fontSize: 17, color: C.muted, marginBottom: 40, fontWeight: 300, lineHeight: 1.7 }}>We walk your floor, identify the one sensor with the clearest ROI, and tell you the exact cost before you commit to anything. Houston area. Same week availability.</p></Reveal>
          <Reveal delay={200}>
            <div style={{ display: "flex", gap: 0, maxWidth: 480, margin: "0 auto 16px" }}>
              <input type="email" placeholder="your.email@company.com" style={{ flex: 1, background: C.bg, border: `1px solid ${C.border2}`, borderRight: "none", color: C.text, fontFamily: F.body, fontSize: 14, padding: "14px 18px", outline: "none" }} onFocus={e => e.target.style.borderColor=C.accent} onBlur={e => e.target.style.borderColor=C.border2} />
              <button style={{ background: C.accent, color: "#000", fontFamily: F.head, fontSize: 15, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", padding: "14px 32px", border: "none", cursor: "pointer", transition: "opacity 0.2s" }} onMouseEnter={e => e.target.style.opacity="0.85"} onMouseLeave={e => e.target.style.opacity="1"}>Request Floor Walk</button>
            </div>
            <p style={{ fontSize: 12, color: C.muted, fontFamily: F.mono, letterSpacing: "0.06em" }}>Or call directly: (713) 000-0000 &nbsp;|&nbsp; hello@plantpulse.io</p>
          </Reveal>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ background: C.bg, borderTop: `1px solid ${C.border}`, padding: "40px 48px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontFamily: F.head, fontSize: 16, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase" }}>Plant<span style={{ color: C.accent }}>Pulse</span></div>
        <div style={{ fontFamily: F.mono, fontSize: 11, color: C.muted, letterSpacing: "0.06em" }}>Modular IoT monitoring for owner-operated manufacturers. Houston, TX.</div>
      </footer>
    </>
  );
}

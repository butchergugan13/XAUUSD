import { useState, useCallback } from "react";

const GOLD_COLOR = "#C9A84C";
const DARK_BG = "#0D0D0D";
const CARD_BG = "#161616";
const BORDER = "#2A2A2A";
const TEXT_MUTED = "#6B6B6B";
const TEXT_DIM = "#A0A0A0";
const RED = "#E05252";
const GREEN = "#52C07A";

function InputField({ label, value, onChange, placeholder, prefix, suffix, hint }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
        <label style={{ color: TEXT_DIM, fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", fontFamily: "monospace" }}>
          {label}
        </label>
        {hint && <span style={{ color: TEXT_MUTED, fontSize: 11, fontFamily: "monospace" }}>{hint}</span>}
      </div>
      <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
        {prefix && (
          <span style={{ position: "absolute", left: 14, color: GOLD_COLOR, fontFamily: "monospace", fontSize: 14, fontWeight: 600 }}>
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          style={{
            width: "100%",
            background: "#0A0A0A",
            border: `1px solid ${BORDER}`,
            borderRadius: 6,
            padding: `12px ${suffix ? "48px" : "14px"} 12px ${prefix ? "32px" : "14px"}`,
            color: "#F0F0F0",
            fontFamily: "monospace",
            fontSize: 15,
            outline: "none",
            boxSizing: "border-box",
            transition: "border-color 0.15s",
          }}
          onFocus={e => (e.target.style.borderColor = GOLD_COLOR)}
          onBlur={e => (e.target.style.borderColor = BORDER)}
        />
        {suffix && (
          <span style={{ position: "absolute", right: 14, color: TEXT_MUTED, fontFamily: "monospace", fontSize: 12 }}>
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

function ResultRow({ label, value, highlight, color, large }) {
  return (
    <div style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: large ? "14px 0" : "10px 0",
      borderBottom: `1px solid ${BORDER}`,
    }}>
      <span style={{ color: TEXT_DIM, fontSize: large ? 13 : 12, fontFamily: "monospace", letterSpacing: "0.08em" }}>
        {label}
      </span>
      <span style={{
        color: color || (highlight ? GOLD_COLOR : "#E8E8E8"),
        fontFamily: "monospace",
        fontSize: large ? 22 : 14,
        fontWeight: large ? 700 : 500,
        letterSpacing: large ? "0.04em" : "0",
      }}>
        {value}
      </span>
    </div>
  );
}

export default function XAUUSDCalculator() {
  const [account, setAccount] = useState("5000");
  const [riskPct, setRiskPct] = useState("0.3");
  const [entry, setEntry] = useState("4177.90");
  const [sl, setSl] = useState("4172.18");
  const [direction, setDirection] = useState("buy");

  const calculate = useCallback(() => {
    const acc = parseFloat(account);
    const rp = parseFloat(riskPct);
    const en = parseFloat(entry);
    const stop = parseFloat(sl);

    if (!acc || !rp || !en || !stop) return null;

    const riskDollar = acc * (rp / 100);
    const priceDiff = Math.abs(en - stop);
    const pips = priceDiff / 0.01;
    const pipValuePerLot = 1.0; // $1 per pip per standard lot
    const lotSize = riskDollar / (pips * pipValuePerLot);
    const roundedLot = Math.floor(lotSize * 100) / 100;

    // TP at 1:2 RR
    const tp2 = direction === "buy"
      ? (en + priceDiff * 2).toFixed(2)
      : (en - priceDiff * 2).toFixed(2);
    const tp3 = direction === "buy"
      ? (en + priceDiff * 3).toFixed(2)
      : (en - priceDiff * 3).toFixed(2);

    const profit2 = (pips * 2 * pipValuePerLot * roundedLot).toFixed(2);
    const profit3 = (pips * 3 * pipValuePerLot * roundedLot).toFixed(2);
    const actualLoss = (pips * pipValuePerLot * roundedLot).toFixed(2);

    return {
      riskDollar: riskDollar.toFixed(2),
      priceDiff: priceDiff.toFixed(2),
      pips: pips.toFixed(0),
      lotSize: lotSize.toFixed(4),
      roundedLot: roundedLot.toFixed(2),
      actualLoss,
      tp2, tp3, profit2, profit3,
      valid: roundedLot > 0,
    };
  }, [account, riskPct, entry, sl, direction]);

  const result = calculate();
  const isBuy = direction === "buy";

  return (
    <div style={{
      minHeight: "100vh",
      background: DARK_BG,
      display: "flex",
      justifyContent: "center",
      alignItems: "flex-start",
      padding: "32px 16px",
      fontFamily: "monospace",
    }}>
      <div style={{ width: "100%", maxWidth: 480 }}>

        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: `radial-gradient(circle at 35% 35%, #F5D485, ${GOLD_COLOR}, #8B6914)`, flexShrink: 0 }} />
            <span style={{ color: GOLD_COLOR, fontSize: 18, fontWeight: 700, letterSpacing: "0.1em" }}>XAUUSD</span>
            <span style={{ color: TEXT_MUTED, fontSize: 12, letterSpacing: "0.15em" }}>CALCULATOR</span>
          </div>
          <div style={{ height: 1, background: `linear-gradient(90deg, ${GOLD_COLOR}55, transparent)` }} />
        </div>

        {/* Direction Toggle */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
          {["buy", "sell"].map(d => (
            <button
              key={d}
              onClick={() => setDirection(d)}
              style={{
                flex: 1,
                padding: "10px 0",
                borderRadius: 6,
                border: `1px solid ${direction === d ? (d === "buy" ? GREEN : RED) : BORDER}`,
                background: direction === d ? (d === "buy" ? `${GREEN}18` : `${RED}18`) : "transparent",
                color: direction === d ? (d === "buy" ? GREEN : RED) : TEXT_MUTED,
                fontFamily: "monospace",
                fontSize: 13,
                fontWeight: 600,
                letterSpacing: "0.12em",
                cursor: "pointer",
                transition: "all 0.15s",
                textTransform: "uppercase",
              }}
            >
              ▲ {d === "buy" ? "BUY / LONG" : "▼ SELL / SHORT"}
            </button>
          ))}
        </div>

        {/* Inputs */}
        <div style={{ background: CARD_BG, borderRadius: 10, border: `1px solid ${BORDER}`, padding: 20, marginBottom: 16 }}>
          <div style={{ color: TEXT_MUTED, fontSize: 10, letterSpacing: "0.15em", marginBottom: 16 }}>ACCOUNT</div>
          <InputField label="Account Balance" value={account} onChange={setAccount} placeholder="10000" prefix="$" />
          <InputField label="Risk Percentage" value={riskPct} onChange={setRiskPct} placeholder="1" suffix="%" hint="e.g. 0.5–2%" />
        </div>

        <div style={{ background: CARD_BG, borderRadius: 10, border: `1px solid ${BORDER}`, padding: 20, marginBottom: 16 }}>
          <div style={{ color: TEXT_MUTED, fontSize: 10, letterSpacing: "0.15em", marginBottom: 16 }}>TRADE LEVELS</div>
          <InputField label="Entry Price" value={entry} onChange={setEntry} placeholder="2350.00" hint="XAU/USD" />
          <InputField label="Stop Loss Price" value={sl} onChange={setSl} placeholder={isBuy ? "2348.00" : "2352.00"} />
        </div>

        {/* Results */}
        {result && result.valid ? (
          <div style={{ background: CARD_BG, borderRadius: 10, border: `1px solid ${GOLD_COLOR}33`, padding: 20 }}>
            <div style={{ color: GOLD_COLOR, fontSize: 10, letterSpacing: "0.15em", marginBottom: 4 }}>RESULT</div>

            <ResultRow label="SL Distance" value={`$${result.priceDiff}  /  ${result.pips} pips`} />
            <ResultRow label="Risk Amount" value={`$${result.riskDollar}`} />
            <ResultRow label="Precise Lot Size" value={`${result.lotSize} lots`} />
            <ResultRow label="Lot Size (rounded)" value={`${result.roundedLot} lots`} highlight large />
            <ResultRow label="Max Loss if SL Hit" value={`−$${result.actualLoss}`} color={RED} />

            {/* TP Targets */}
            <div style={{ marginTop: 16, paddingTop: 4 }}>
              <div style={{ color: TEXT_MUTED, fontSize: 10, letterSpacing: "0.15em", marginBottom: 8 }}>TAKE PROFIT TARGETS</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                {[
                  { label: "TP 1:2 RR", price: result.tp2, profit: result.profit2 },
                  { label: "TP 1:3 RR", price: result.tp3, profit: result.profit3 },
                ].map(tp => (
                  <div key={tp.label} style={{ background: "#0A0A0A", borderRadius: 8, padding: 12, border: `1px solid ${BORDER}` }}>
                    <div style={{ color: TEXT_MUTED, fontSize: 10, marginBottom: 6, letterSpacing: "0.1em" }}>{tp.label}</div>
                    <div style={{ color: GREEN, fontSize: 15, fontWeight: 700 }}>{tp.price}</div>
                    <div style={{ color: GREEN, fontSize: 11, marginTop: 2 }}>+${tp.profit}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div style={{
            background: CARD_BG, borderRadius: 10, border: `1px solid ${BORDER}`,
            padding: 32, textAlign: "center",
          }}>
            <div style={{ color: GOLD_COLOR, fontSize: 22, marginBottom: 8 }}>◈</div>
            <div style={{ color: TEXT_MUTED, fontSize: 12, letterSpacing: "0.1em" }}>FILL IN ALL FIELDS TO CALCULATE</div>
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: 20, color: TEXT_MUTED, fontSize: 10, letterSpacing: "0.08em" }}>
          1 STD LOT = 100 OZ · PIP = $0.01 · PIP VALUE = $1/LOT
        </div>
      </div>
    </div>
  );
}

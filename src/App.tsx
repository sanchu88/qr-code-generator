import React, { useMemo, useState } from "react";
import QRCode from "qrcode";

export default function App() {
  const [text, setText] = useState("");
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [size, setSize] = useState(256);
  const [margin, setMargin] = useState(2);
  const [ecc, setEcc] = useState<"L" | "M" | "Q" | "H">("M");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDisabled = useMemo(() => !text.trim() || loading, [text, loading]);

  async function generate() {
    setError(null);
    if (!text.trim()) {
      setError("文字列を入力してください。");
      return;
    }
    try {
      setLoading(true);
      const url = await QRCode.toDataURL(text.trim(), {
        errorCorrectionLevel: ecc,
        margin,
        width: size,
        scale: 8,
      });
      setDataUrl(url);
    } catch (e: any) {
      setError(e?.message ?? "生成に失敗しました。");
    } finally {
      setLoading(false);
    }
  }

  function download() {
    if (!dataUrl) return;
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `qrcode_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem", backgroundColor: "#f9fafb", color: "#111827" }}>
      <div style={{ width: "100%", maxWidth: "800px" }}>
        <header style={{ marginBottom: "1.5rem" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "bold" }}>QRコード生成</h1>
          <p style={{ fontSize: "0.875rem", color: "#6b7280", marginTop: "0.25rem" }}>
            文字列（URLやテキスト）を入力して「生成」を押すと、QRコードを表示します。
          </p>
        </header>

        <div style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "2fr 1fr" }}>
          {/* LEFT: controls */}
          <div style={{ background: "white", borderRadius: "1rem", padding: "1rem", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <label>
              <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>文字列</span>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="https://example.com や 任意のテキスト"
                rows={4}
                style={{ width: "100%", marginTop: "0.25rem", borderRadius: "0.75rem", border: "1px solid #d1d5db", padding: "0.75rem" }}
              />
            </label>

            <div style={{ display: "grid", gap: "1rem", gridTemplateColumns: "repeat(3, 1fr)" }}>
              <label>
                <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>サイズ（px）</span>
                <input
                  type="number"
                  min={128}
                  max={1024}
                  step={32}
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  style={{ width: "100%", marginTop: "0.25rem", borderRadius: "0.75rem", border: "1px solid #d1d5db", padding: "0.5rem" }}
                />
              </label>

              <label>
                <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>余白（セル）</span>
                <input
                  type="number"
                  min={0}
                  max={16}
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  style={{ width: "100%", marginTop: "0.25rem", borderRadius: "0.75rem", border: "1px solid #d1d5db", padding: "0.5rem" }}
                />
              </label>

              <label>
                <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>誤り訂正レベル</span>
                <select
                  value={ecc}
                  onChange={(e) => setEcc(e.target.value as any)}
                  style={{ width: "100%", marginTop: "0.25rem", borderRadius: "0.75rem", border: "1px solid #d1d5db", padding: "0.5rem" }}
                >
                  <option value="L">L（~7%）</option>
                  <option value="M">M（~15%）</option>
                  <option value="Q">Q（~25%）</option>
                  <option value="H">H（~30%）</option>
                </select>
              </label>
            </div>

            {error && <div style={{ color: "red", fontSize: "0.875rem" }}>{error}</div>}

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button
                onClick={generate}
                disabled={isDisabled}
                style={{
                  flex: 1,
                  padding: "0.5rem 1rem",
                  borderRadius: "0.75rem",
                  fontWeight: 500,
                  backgroundColor: isDisabled ? "#d1d5db" : "#4f46e5",
                  color: isDisabled ? "#374151" : "white",
                }}
              >
                {loading ? "生成中…" : "生成"}
              </button>
              <button
                onClick={() => setText("")}
                disabled={loading}
                style={{
                  flex: 1,
                  padding: "0.5rem 1rem",
                  borderRadius: "0.75rem",
                  fontWeight: 500,
                  border: "1px solid #d1d5db",
                }}
              >
                クリア
              </button>
            </div>
          </div>

          {/* RIGHT: preview */}
          <div style={{ background: "white", borderRadius: "1rem", padding: "1rem", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ textAlign: "center" }}>
              <h2 style={{ fontSize: "0.875rem", fontWeight: 500, color: "#374151" }}>プレビュー</h2>
            </div>
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", width: "100%", padding: "1rem" }}>
              {dataUrl ? (
                <img src={dataUrl} alt="QR Code" style={{ maxWidth: "100%", height: "auto", borderRadius: "0.75rem", border: "1px solid #d1d5db" }} />
              ) : (
                <div style={{ color: "#9ca3af", fontSize: "0.875rem" }}>ここにQRコードが表示されます</div>
              )}
            </div>
            <div style={{ width: "100%", display: "flex", gap: "0.75rem" }}>
              <button
                onClick={download}
                disabled={!dataUrl}
                style={{
                  flex: 1,
                  padding: "0.5rem 1rem",
                  borderRadius: "0.75rem",
                  fontWeight: 500,
                  backgroundColor: dataUrl ? "#059669" : "#d1d5db",
                  color: dataUrl ? "white" : "#374151",
                }}
              >
                PNGとして保存
              </button>
            </div>
          </div>
        </div>

        <footer style={{ marginTop: "1.5rem", fontSize: "0.75rem", color: "#6b7280" }}>
          * 誤り訂正レベル（ECC）を高くすると汚れや欠けに強くなりますが、データ容量が増えます。
        </footer>
      </div>
    </div>
  );
}

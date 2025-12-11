import { useEffect, useRef, useState } from "react";

function CanvasEditor() {
  const canvasRef = useRef(null);
  const fabricRef = useRef(null);

  // Basic UI state
  const [bgColor, setBgColor] = useState("#ffffff");
  const [safeZoneOn, setSafeZoneOn] = useState(false);

  // AI caption state
  const [captionProduct, setCaptionProduct] = useState("");
  const [captionFeature, setCaptionFeature] = useState("");
  const [captions, setCaptions] = useState([]);

  // Object references
  const bgImageRef = useRef(null);
  const productRef = useRef(null);
  const logoRef = useRef(null);
  const safeZoneRef = useRef(null);

  // ===============================
  // INIT CANVAS (runs once)
  // ===============================
  useEffect(() => {
    const fabric = window.fabric;
    if (!fabric) {
      console.error("Fabric.js is not loaded on window");
      return;
    }

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: 1080,
      height: 1080,
      backgroundColor: bgColor,
      selection: true,
    });

    fabricRef.current = canvas;

    return () => {
      canvas.dispose();
    };
  }, []);

  const getCanvas = () => fabricRef.current;

  // ===============================
  // SAFE ZONE
  // ===============================
  const updateSafeZone = (on) => {
    const canvas = getCanvas();
    if (!canvas) return;

    if (!on) {
      if (safeZoneRef.current) {
        canvas.remove(safeZoneRef.current);
        safeZoneRef.current = null;
        canvas.renderAll();
      }
      return;
    }

    const margin = 60;
    const width = canvas.getWidth() - margin * 2;
    const height = canvas.getHeight() - margin * 2;
    if (width <= 0 || height <= 0) return;

    const fabric = window.fabric;
    let rect = safeZoneRef.current;

    if (!rect) {
      rect = new fabric.Rect({
        left: margin,
        top: margin,
        width,
        height,
        fill: "transparent",
        stroke: "green",
        strokeWidth: 2,
        strokeDashArray: [10, 5],
        selectable: false,
        evented: false,
      });
      safeZoneRef.current = rect;
      canvas.add(rect);
    } else {
      rect.set({ left: margin, top: margin, width, height });
    }

    rect.bringToFront();
    if (logoRef.current) logoRef.current.bringToFront();
    canvas.renderAll();
  };

  // ===============================
  // PLATFORM PRESETS
  // ===============================
  const setCanvasSize = (width, height) => {
    const canvas = getCanvas();
    if (!canvas) return;

    canvas.clear();
    bgImageRef.current = null;
    productRef.current = null;
    logoRef.current = null;
    safeZoneRef.current = null;

    canvas.setWidth(width);
    canvas.setHeight(height);
    canvas.setBackgroundColor(bgColor, () => canvas.renderAll());

    if (safeZoneOn) updateSafeZone(true);
  };

  const applyPlatformPreset = (platform) => {
    if (platform === "amazon") setCanvasSize(1200, 628);
    if (platform === "instagram") setCanvasSize(1080, 1080);
    if (platform === "story") setCanvasSize(1080, 1920);
    if (platform === "facebook") setCanvasSize(1200, 628);
    if (platform === "walmart") setCanvasSize(1500, 844);

    setSafeZoneOn(true);
    updateSafeZone(true);
  };

  // ===============================
  // BACKGROUND COLOR
  // ===============================
  const handleBgColorChange = (color) => {
    setBgColor(color);
    const canvas = getCanvas();
    if (!canvas) return;

    canvas.setBackgroundColor(color, () => canvas.renderAll());
  };

  // ===============================
  // BACKGROUND IMAGE
  // ===============================
  const handleBackgroundUpload = (e) => {
    const canvas = getCanvas();
    const fabric = window.fabric;
    if (!canvas || !fabric) return;

    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (f) => {
      fabric.Image.fromURL(f.target.result, (img) => {
        const scale = Math.max(
          canvas.getWidth() / img.width,
          canvas.getHeight() / img.height
        );
        img.scale(scale);
        img.set({
          originX: "center",
          originY: "center",
          left: canvas.getWidth() / 2,
          top: canvas.getHeight() / 2,
          selectable: true,
        });
        img.hasControls = false;

        if (bgImageRef.current) canvas.remove(bgImageRef.current);
        bgImageRef.current = img;

        canvas.add(img);
        img.sendToBack();
        canvas.renderAll();
      });
    };
    reader.readAsDataURL(file);
  };

  // ===============================
  // PRODUCT
  // ===============================
  const handleProductUpload = (e) => {
    const canvas = getCanvas();
    const fabric = window.fabric;
    if (!canvas || !fabric) return;

    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (f) => {
      fabric.Image.fromURL(f.target.result, (img) => {
        img.scaleToWidth(300);
        img.set({
          originX: "center",
          originY: "center",
          left: canvas.getWidth() / 2,
          top: canvas.getHeight() / 2,
          selectable: true,
        });

        if (productRef.current) canvas.remove(productRef.current);
        productRef.current = img;

        canvas.add(img);
        canvas.setActiveObject(img);
        canvas.renderAll();
      });
    };
    reader.readAsDataURL(file);
  };

  // ===============================
  // LOGO
  // ===============================
  const handleLogoUpload = (e) => {
    const canvas = getCanvas();
    const fabric = window.fabric;
    if (!canvas || !fabric) return;

    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (f) => {
      fabric.Image.fromURL(f.target.result, (img) => {
        img.scaleToWidth(150);
        img.set({
          originX: "right",
          originY: "top",
          left: canvas.getWidth() - 30,
          top: 30,
          selectable: true,
        });

        if (logoRef.current) canvas.remove(logoRef.current);
        logoRef.current = img;

        canvas.add(img);
        img.bringToFront();
        canvas.renderAll();
      });
    };
    reader.readAsDataURL(file);
  };

  // ===============================
  // AI CAPTION (BACKEND)
  // ===============================
  const handleGenerateCaptions = async () => {
    if (!captionProduct.trim()) {
      alert("Enter product name");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/ai-caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: captionProduct,
          feature: captionFeature,
        }),
      });

      const data = await res.json();
      setCaptions(data.captions || []);
    } catch (err) {
      console.error("AI caption error:", err);
      alert("Backend not responding. Is server running?");
    }
  };

  // ===============================
  // AUTO TEXT PLACEMENT ON CANVAS
  // ===============================
  const handleAddCaptionToCanvas = () => {
    const canvas = getCanvas();
    const fabric = window.fabric;
    if (!canvas || !fabric) return;

    if (!captions.length) {
      alert("Generate a caption first");
      return;
    }

    const text = captions[0];
    const margin = 40;
    const cw = canvas.getWidth();
    const ch = canvas.getHeight();

    const textBox = new fabric.Textbox(text, {
      width: cw - margin * 2,
      fontSize: 26,
      fill: "#111111",
      textAlign: "center",
      originX: "center",
      originY: "bottom",
      left: cw / 2,
      top: ch - margin,
    });

    canvas.add(textBox);
    canvas.setActiveObject(textBox);
    canvas.renderAll();
  };

  // ===============================
  // SAVE / LOAD
  // ===============================
  const handleSaveCreative = async () => {
    const canvas = getCanvas();
    if (!canvas) return;

    const design = canvas.toJSON();
    try {
      await fetch("http://localhost:5000/api/save-creative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ design }),
      });
      alert("Creative saved!");
    } catch (err) {
      console.error("Save error:", err);
      alert("Error saving creative.");
    }
  };

  const handleLoadCreative = async () => {
    const canvas = getCanvas();
    if (!canvas) return;

    try {
      const res = await fetch("http://localhost:5000/api/load-creative");
      const data = await res.json();
      if (!data.design) {
        alert("No saved design");
        return;
      }
      canvas.loadFromJSON(data.design, () => {
        canvas.renderAll();
      });
    } catch (err) {
      console.error("Load error:", err);
      alert("Error loading creative.");
    }
  };

  // ===============================
  // EXPORT WITH BRANDING WATERMARK
  // ===============================
  const handleExport = () => {
    const canvas = getCanvas();
    const fabric = window.fabric;
    if (!canvas || !fabric) return;

    const cw = canvas.getWidth();
    const ch = canvas.getHeight();

    const watermark = new fabric.Text("Made with OmniCreate", {
      fontSize: 14,
      fill: "#555555",
      originX: "right",
      originY: "bottom",
      left: cw - 16,
      top: ch - 16,
      selectable: false,
      evented: false,
    });

    canvas.add(watermark);
    watermark.bringToFront();
    canvas.renderAll();

    const dataURL = canvas.toDataURL({ format: "png", quality: 1 });

    canvas.remove(watermark);
    canvas.renderAll();

    const link = document.createElement("a");
    link.href = dataURL;
    link.download = "creative.png";
    link.click();
  };

  // ===============================
  // UI (ONE TITLE, DARK TEXT)
  // ===============================
  return (
    <div
      style={{
        minHeight: "100vh",
        padding: 20,
        background: "transparent", // let outer dark bg show
        color: "#111111",          // 👈 force dark text inside editor
      }}
    >
      {/* TOP CONTROLS */}
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto 12px auto",
          display: "grid",
          gridTemplateColumns: "1.5fr 1.5fr",
          gap: 12,
        }}
      >
        {/* Platform + Background */}
        <div
          style={{
            background: "#f5f5f5",
            padding: 10,
            borderRadius: 8,
            boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
          }}
        >
          <div style={{ marginBottom: 6, fontWeight: "bold" }}>
            Platform Presets
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            <button onClick={() => applyPlatformPreset("amazon")}>Amazon</button>
            <button onClick={() => applyPlatformPreset("instagram")}>
              Instagram
            </button>
            <button onClick={() => applyPlatformPreset("story")}>Story</button>
            <button onClick={() => applyPlatformPreset("facebook")}>
              Facebook
            </button>
            <button onClick={() => applyPlatformPreset("walmart")}>Walmart</button>
          </div>

          <div style={{ marginTop: 10 }}>
            <div style={{ marginBottom: 4 }}>Canvas Background</div>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => handleBgColorChange(e.target.value)}
            />
          </div>

          <div style={{ marginTop: 10 }}>
            <div style={{ marginBottom: 4 }}>Upload Assets</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              <label style={{ cursor: "pointer" }}>
                Background
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBackgroundUpload}
                  hidden
                />
              </label>
              <label style={{ cursor: "pointer" }}>
                Product
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProductUpload}
                  hidden
                />
              </label>
              <label style={{ cursor: "pointer" }}>
                Logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  hidden
                />
              </label>
            </div>
          </div>
        </div>

        {/* AI Caption + Actions */}
        <div
          style={{
            background: "#f5f5f5",
            padding: 10,
            borderRadius: 8,
            boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
          }}
        >
          <div style={{ marginBottom: 6, fontWeight: "bold" }}>
            AI Caption Generator
          </div>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
              marginBottom: 6,
            }}
          >
            <input
              style={{ flex: 1, minWidth: 180, padding: 4 }}
              placeholder="Product name (e.g. Smart Bottle)"
              value={captionProduct}
              onChange={(e) => setCaptionProduct(e.target.value)}
            />
            <input
              style={{ flex: 1, minWidth: 180, padding: 4 }}
              placeholder="Key feature (e.g. keeps drinks cold 24h)"
              value={captionFeature}
              onChange={(e) => setCaptionFeature(e.target.value)}
            />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            <button onClick={handleGenerateCaptions}>Generate Captions</button>
            <button onClick={handleAddCaptionToCanvas}>
              Add Caption to Canvas
            </button>
          </div>

          {captions.length > 0 && (
            <ul
              style={{
                marginTop: 8,
                textAlign: "left",
                fontSize: 14,
                maxHeight: 100,
                overflowY: "auto",
              }}
            >
              {captions.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* BOTTOM CONTROLS + CANVAS */}
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          textAlign: "center",
        }}
      >
        <div
          style={{
            marginBottom: 12,
            padding: 8,
            background: "#f5f5f5",
            borderRadius: 8,
            boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            justifyContent: "center",
          }}
        >
          <button
            onClick={() => {
              const next = !safeZoneOn;
              setSafeZoneOn(next);
              updateSafeZone(next);
            }}
          >
            {safeZoneOn ? "Hide Safe Zone" : "Show Safe Zone"}
          </button>
          <button onClick={handleSaveCreative}>Save Creative</button>
          <button onClick={handleLoadCreative}>Load Creative</button>
          <button onClick={handleExport}>Export PNG</button>
        </div>

        <div
          style={{
            display: "inline-block",
            border: "2px solid #aaa",
            background: "#f8f8f8",
            padding: 10,
            borderRadius: 8,
          }}
        >
          <canvas ref={canvasRef} />
        </div>
      </div>
    </div>
  );
}

export default CanvasEditor;

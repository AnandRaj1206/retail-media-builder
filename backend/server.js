import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

// In-memory storage for last creative (hackathon-style only)
let lastDesign = null;

// ✅ Test Route
app.get("/", (req, res) => {
  res.send("✅ OmniCreate Backend Running");
});

// ✅ AI Caption API
app.post("/api/ai-caption", (req, res) => {
  console.log("✅ AI Caption API Hit:", req.body);

  const { product, feature } = req.body;

  if (!product) {
    return res.status(400).json({ error: "Product name required" });
  }

  const feat = feature || "designed for everyday performance";

  const captions = [
    `Discover ${product} – ${feat}.`,
    `${product}: Built to deliver ${feat} without compromise.`,
    `Upgrade your retail experience with ${product}, ${feat}.`,
  ];

  res.json({ captions });
});

// ✅ Save Creative
app.post("/api/save-creative", (req, res) => {
  console.log("💾 Save Creative API Hit");
  const { design } = req.body;

  if (!design) {
    return res.status(400).json({ error: "No design provided" });
  }

  lastDesign = design;
  res.json({ success: true });
});

// ✅ Load Creative
app.get("/api/load-creative", (req, res) => {
  console.log("📂 Load Creative API Hit");
  if (!lastDesign) {
    return res.json({ design: null });
  }
  res.json({ design: lastDesign });
});

// ✅ Start Server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const express = require("express");
const cors = require("cors");

const app = express();

app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" }));

app.use("/api/agents", require("./routes/agents"));
app.use("/api/nfts", require("./routes/nfts"));

app.get("/health", (req, res) => {
  res.json({ status: "ok", chain: "arc-testnet", chainId: 5042002 });
});

app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`NFTFlow backend running on port ${PORT}`);
});
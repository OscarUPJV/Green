import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { collectionRouter } from "./routes/collection.routes.js";
import { correlationRouter } from "./routes/correlation.routes.js";
import { externalRouter } from "./routes/external.routes.js";
import { healthRouter } from "./routes/health.routes.js";
import { measurementRouter } from "./routes/measurement.routes.js";

dotenv.config({ path: "../.env" });

const app = express();
const port = Number(process.env.BACKEND_PORT ?? 3000);

app.use(cors());
app.use(express.json());

app.use("/api/collect", collectionRouter);
app.use("/api/correlations", correlationRouter);
app.use("/api/external", externalRouter);
app.use("/api/health", healthRouter);
app.use("/api", measurementRouter);

app.use((_req, res) => {
  res.status(404).json({
    status: "error",
    message: "Route not found"
  });
});

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});

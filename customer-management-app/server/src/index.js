import express from "express";
import cors from "cors";
import morgan from "morgan";
import { db, initDb } from "./db.js";
import customersRouter from "./routes/customers.js";
import addressesRouter from "./routes/addresses.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// health
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

// routes
app.use("/api/customers", customersRouter);
app.use("/api", addressesRouter); // contains /addresses/:id endpoints

// 404 + error
app.use(notFound);
app.use(errorHandler);

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((e) => {
    console.error("DB init failed", e);
    process.exit(1);
  });

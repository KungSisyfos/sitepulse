import express, { type Express, type Request, type Response } from "express";
import dotenv from "dotenv";
import { router } from "./routes";

dotenv.config();

const port = process.env.PORT || 3000;

const app: Express = express();

app.use(express.json());

app.get("/", (_req: Request, res: Response) => {
  res.send("server up and running");
});

app.use("/api", router);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});

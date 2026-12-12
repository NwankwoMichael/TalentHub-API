import { Router } from "express";
import { getApiInfo } from "../controller/rootController.js";

const rootRouter = Router();

rootRouter.get("/", getApiInfo);

export { rootRouter };

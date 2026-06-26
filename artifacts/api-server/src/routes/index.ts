import { Router, type IRouter } from "express";
import healthRouter from "./health";
import playersRouter from "./players";
import mapsRouter from "./maps";
import clanRouter from "./clan";

const router: IRouter = Router();

router.use(healthRouter);
router.use(playersRouter);
router.use(mapsRouter);
router.use(clanRouter);

export default router;

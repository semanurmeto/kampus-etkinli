import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getUpcomingEvents,
  updateEvent,
} from "../controllers/event-controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", getEvents);
router.get("/upcoming", getUpcomingEvents); // sabit adres /:id'den önce, yoksa "upcoming" id sanılır
router.get("/:id", getEventById);
// Yazma işlemleri token ister; GET'ler herkese açık
router.post("/", requireAuth, createEvent);
router.patch("/:id", requireAuth, updateEvent);
router.delete("/:id", requireAuth, deleteEvent);

export default router;

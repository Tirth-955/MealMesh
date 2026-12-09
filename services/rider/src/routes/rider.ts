import express from "express";
import { isAuth } from "../middlewares/isAuth.js";
import {
    acceptOrder,
    addRiderProfile,
    fetchMyCurrentOrder,
    fetchMyProfile,
    fetchRiderHistory,
    toogleRiderAvailability,
    updateOrderStatus,
} from "../controllers/rider.js";
import uploadFile from "../middlewares/multer.js";

const router = express.Router();

router.post("/new", isAuth, uploadFile, addRiderProfile);
router.get("/myprofile", isAuth, fetchMyProfile);
router.patch("/toggle", isAuth, toogleRiderAvailability);
router.post("/accept/:orderId", isAuth, acceptOrder);
router.get("/order/current", isAuth, fetchMyCurrentOrder);
router.get("/history", isAuth, fetchRiderHistory);
router.put("/order/update/:orderId", isAuth, updateOrderStatus);

export default router;

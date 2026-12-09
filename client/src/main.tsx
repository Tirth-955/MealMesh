import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AppProvider } from "./context/AppContext.tsx";
import { SocketProvider } from "./context/SocketContext.tsx";
import "leaflet/dist/leaflet.css";

export const authService = "http://localhost:5000";
export const restaurantService = "http://localhost:5001";
export const utilsService = "http://localhost:5002";
export const realTimeService = "http://localhost:5003";
export const riderService = "http://localhost:5004";
export const adminService = "http://localhost:5005";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
            <AppProvider>
                <SocketProvider>
                    <App />
                </SocketProvider>
            </AppProvider>
        </GoogleOAuthProvider>
    </StrictMode>
);

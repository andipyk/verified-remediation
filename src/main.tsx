import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import { App } from "@/app/app"

// This demo has no backend. Delete these two lines once a real API exists.
const { worker } = await import("@/mocks/browser")
await worker.start({ onUnhandledFrame: "bypass" })

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)

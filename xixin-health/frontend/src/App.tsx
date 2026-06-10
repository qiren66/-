import { RouterProvider } from "react-router-dom"
import { router } from "./router"
import { Toaster } from "sonner"

function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster position="top-center" richColors closeButton theme="light"
        toastOptions={{ style: { borderRadius: '0.875rem', fontSize: '0.875rem' } }} />
    </>
  )
}

export default App

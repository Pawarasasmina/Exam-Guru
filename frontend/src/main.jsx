import React, { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./locales/i18n";
import "./styles.css";
import { PublicLayout, Home, About, NotFound } from "./pages/Public.jsx";
const Discovery = lazy(() => import("./pages/Discovery.jsx"));
const Admin = lazy(() => import("./pages/Admin.jsx"));
const client = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: true } },
});
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <Suspense
          fallback={
            <main className="container section" role="status">
              Loading…
            </main>
          }
        >
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<Home />} />
              <Route path="examinations" element={<Discovery />} />
              <Route path="examinations/:slug" element={<Discovery />} />
              <Route path="about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="admin/*" element={<Admin />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);

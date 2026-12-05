import React, { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./locales/i18n";
import "./styles.css";
import { PublicLayout, NotFound } from "./pages/Public.jsx";
import ErrorBoundary from "./components/common/ErrorBoundary";
const Home = lazy(() => import("./pages/Home.jsx"));
const Discovery = lazy(() => import("./pages/Discovery.jsx"));
const Admin = lazy(() => import("./pages/Admin.jsx"));
const Papers = lazy(() => import("./pages/Papers.jsx"));
const Instructions = lazy(() => import("./pages/PaperInstructions.jsx"));
const ExamWorkspace = lazy(() => import("./pages/ExamWorkspace.jsx"));
const Leaderboard = lazy(() => import("./pages/Leaderboard.jsx"));
const Information = lazy(() => import("./pages/Information.jsx"));
const LeaderboardDirectory = lazy(
  () => import("./pages/LeaderboardDirectory.jsx"),
);
const client = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: true } },
});
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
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
                <Route
                  path="examinations/:slug/categories/:category"
                  element={<Papers />}
                />
                <Route path="papers/:id" element={<Instructions />} />
                <Route path="leaderboards/:id" element={<Leaderboard />} />
                <Route path="leaderboards" element={<LeaderboardDirectory />} />
                <Route path="about" element={<Information section="about" />} />
                <Route
                  path="privacy"
                  element={<Information section="privacy" />}
                />
                <Route path="terms" element={<Information section="terms" />} />
                <Route path="*" element={<NotFound />} />
              </Route>
              <Route path="admin/*" element={<Admin />} />
              <Route path="exam/:id" element={<ExamWorkspace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </QueryClientProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);

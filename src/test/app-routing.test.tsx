import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import type { User } from "@supabase/supabase-js";

import { AuthContext } from "@/components/AuthProvider";
import { ProtectedRoute } from "@/components/ProtectedRoute";

function renderAt(path: string, user: User | null) {
  const queryClient = new QueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={{ user, loading: false }}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/auth" element={<div>sign-in page</div>} />
            <Route element={<ProtectedRoute />}>
              <Route path="/app" element={<div>dashboard</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
}

describe("App routing", () => {
  it("renders /app for a signed-in user", async () => {
    renderAt("/app", { email: "demo@example.com" } as User);
    await waitFor(() => expect(screen.getByText("dashboard")).toBeInTheDocument());
  });

  it("redirects /app to /auth when signed out", async () => {
    renderAt("/app", null);
    await waitFor(() => expect(screen.getByText("sign-in page")).toBeInTheDocument());
  });
});

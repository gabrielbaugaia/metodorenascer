import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: vi.fn() } }));

import { useAnalytics } from "@/hooks/useAnalytics";

function Probe() {
  useAnalytics();
  return <p>ok</p>;
}

describe("analytics on the server", () => {
  afterEach(() => vi.unstubAllGlobals());

  // Production returned 500 on every page because rendering read sessionStorage on the server.
  it("renders without browser storage", () => {
    vi.stubGlobal("sessionStorage", undefined);
    expect(renderToString(<Probe />)).toContain("ok");
  });
});

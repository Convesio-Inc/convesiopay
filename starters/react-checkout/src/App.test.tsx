// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import App from "./App";

function mockLocationAssign(): ReturnType<typeof vi.fn> {
  const assign = vi.fn();
  Object.defineProperty(window, "location", {
    value: { assign },
    configurable: true,
  });
  return assign;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("App checkout form", () => {
  it("posts the amount to the server and redirects to the returned link", async () => {
    const assign = mockLocationAssign();
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({ link: "https://pay.example/from-server" }),
    }));
    vi.stubGlobal("fetch", fetchMock);
    render(<App />);

    fireEvent.change(screen.getByLabelText(/amount/i), {
      target: { value: "25.00" },
    });
    fireEvent.click(screen.getByRole("button", { name: /^pay$/i }));

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/checkout",
      expect.objectContaining({ method: "POST" }),
    );
    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith("https://pay.example/from-server"),
    );
  });

  it("shows the server error and does not redirect when checkout fails", async () => {
    const assign = mockLocationAssign();
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        json: async () => ({
          error: "Could not create a payment link. Please try again.",
        }),
      })),
    );
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /^pay$/i }));

    expect((await screen.findByRole("alert")).textContent).toContain(
      "Could not create a payment link",
    );
    expect(assign).not.toHaveBeenCalled();
  });
});

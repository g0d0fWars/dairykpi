import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders a single anchor element when using asChild", () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const { container } = render(
      <Button asChild className="min-w-[10rem] justify-center">
        <a href="http://example.com" target="_blank" rel="noreferrer">
          Главная
        </a>
      </Button>,
    );

    const links = container.querySelectorAll("a");
    expect(links).toHaveLength(1);

    const link = screen.getByRole("link", { name: "Главная" });
    expect(link).toHaveAttribute("href", "http://example.com");
    expect(link).not.toHaveAttribute("aschild");
    expect(link.className).toContain("inline-flex");
    expect(link.className).toContain("cursor-pointer");
    expect(link.className).toContain("min-w-[10rem]");
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it("adds a pointer cursor to button elements", () => {
    render(<Button>Сохранить</Button>);

    expect(screen.getByRole("button", { name: "Сохранить" })).toHaveClass(
      "cursor-pointer",
    );
  });
});

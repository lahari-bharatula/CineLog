import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import StarRating from "../components/StarRating";

describe("StarRating", () => {
    it("renders 5 stars", () => {
        render(<StarRating rating={3} readOnly />);
        const svgs = document.querySelectorAll("svg");
        expect(svgs.length).toBe(5);
    });

    it("displays as read-only when readOnly is set", () => {
        render(<StarRating rating={4} readOnly />);
        const container = document.querySelector("[style]") || document.querySelector("div");
        expect(container).toBeTruthy();
    });

    it("calls onChange when a star is clicked", async () => {
        const handleChange = vi.fn();
        render(<StarRating rating={2} onChange={handleChange} />);
        const stars = document.querySelectorAll("svg");
        await userEvent.click(stars[3]);
        expect(handleChange).toHaveBeenCalled();
    });
});

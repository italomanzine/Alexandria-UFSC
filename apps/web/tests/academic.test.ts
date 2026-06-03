import { describe, expect, it } from "vitest";
import { calculateAcademicResult, validateEvaluations } from "../src/lib/academic";

describe("academic rules", () => {
  it("calculates the grade needed on the next pending evaluation", () => {
    const result = calculateAcademicResult(
      [
        { name: "P1", grade: 6, weight: 50 },
        { name: "P2", grade: null, weight: 50 }
      ],
      80,
      null
    );

    expect(result.neededNextGrade).toBe(6);
  });

  it("blocks approval when attendance is below 75 percent", () => {
    const result = calculateAcademicResult([{ name: "P1", grade: 9, weight: 100 }], 60, null);

    expect(result.status).toBe("insufficient-frequency");
    expect(result.message).toContain("Frequencia insuficiente");
  });

  it("identifies potential REC when the partial average is between 3.0 and 5.5", () => {
    const result = calculateAcademicResult([{ name: "P1", grade: 4.5, weight: 100 }], 80, null);

    expect(result.status).toBe("rec");
    expect(result.message).toContain("direito potencial a REC");
  });

  it("calculates the final average after REC", () => {
    const result = calculateAcademicResult([{ name: "P1", grade: 5, weight: 100 }], 80, 7);

    expect(result.recFinalAverage).toBe(6);
    expect(result.message).toContain("atinge aprovacao");
  });

  it("explains the practical rounding from 5.75 to 6.0", () => {
    const result = calculateAcademicResult([{ name: "P1", grade: 5.75, weight: 100 }], 80, null);

    expect(result.status).toBe("rounded-approval");
    expect(result.message).toContain("5,75");
  });

  it("validates grades, weights, attendance and REC ranges", () => {
    const errors = validateEvaluations([{ name: "P1", grade: 12, weight: 120 }], -1, 11);

    expect(errors).toHaveLength(4);
  });
});

import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it } from "vitest";
import { GradeCalculator } from "../src/components/GradeCalculator";

describe("GradeCalculator", () => {
  it("renders the required main structure", () => {
    render(<GradeCalculator />);

    expect(screen.getByText("Alexandria UFSC")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Simulador de Notas" })).toBeInTheDocument();
    expect(screen.getByText("Dados da Disciplina")).toBeInTheDocument();
    expect(screen.getByText("Simulacao de Recuperacao (REC)")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Calcular Resultado" })).toBeInTheDocument();
    expect(screen.getByText("Criterios UFSC")).toBeInTheDocument();
  });

  it("calculates and shows the needed next grade", () => {
    render(<GradeCalculator />);

    fireEvent.click(screen.getByRole("button", { name: "Calcular Resultado" }));

    expect(screen.getByText(/Voce precisa tirar/)).toHaveTextContent("5,8");
  });

  it("allows adding and removing evaluations", () => {
    render(<GradeCalculator />);

    fireEvent.click(screen.getByRole("button", { name: "Adicionar Avaliacao" }));
    expect(screen.getByLabelText("Nota A3")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remover A3" }));
    expect(screen.queryByLabelText("Nota A3")).not.toBeInTheDocument();
  });

  it("highlights insufficient attendance", () => {
    render(<GradeCalculator />);

    fireEvent.change(screen.getByLabelText("Frequencia (%)"), { target: { value: "60" } });
    fireEvent.click(screen.getByRole("button", { name: "Calcular Resultado" }));

    expect(screen.getByText("Frequencia insuficiente")).toBeInTheDocument();
  });
});

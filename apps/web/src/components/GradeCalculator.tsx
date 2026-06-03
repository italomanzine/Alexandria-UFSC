"use client";

import React from "react";
import { useMemo, useState } from "react";
import { calculateAcademicResult, formatNumber, type Evaluation } from "@/lib/academic";

const futureLinks = ["Grade Curricular", "Projetos", "Configuracoes", "Disciplinas", "Historico", "Simulador"];

function parseOptionalGrade(value: string) {
  if (value.trim() === "") return null;
  return Number(value);
}

export function GradeCalculator() {
  const [subject, setSubject] = useState("Engenharia de Software");
  const [attendance, setAttendance] = useState(82);
  const [recGrade, setRecGrade] = useState<number | null>(null);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([
    { name: "P1", grade: 6.2, weight: 50 },
    { name: "P2", grade: null, weight: 50 }
  ]);
  const [calculated, setCalculated] = useState(false);

  const result = useMemo(() => calculateAcademicResult(evaluations, attendance, recGrade), [evaluations, attendance, recGrade]);

  function updateEvaluation(index: number, patch: Partial<Evaluation>) {
    setEvaluations((current) => current.map((evaluation, itemIndex) => (itemIndex === index ? { ...evaluation, ...patch } : evaluation)));
  }

  function addEvaluation() {
    setEvaluations((current) => [...current, { name: `A${current.length + 1}`, grade: null, weight: 0 }]);
  }

  function removeEvaluation(index: number) {
    setEvaluations((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="Navegacao principal">
        <div>
          <p className="brand-kicker">Engenharia de Computacao</p>
          <h1>Alexandria UFSC</h1>
          <p className="campus">UFSC Ararangua</p>
        </div>
        <nav>
          {["Calculadora", "Grade Curricular", "Projetos", "Configuracoes"].map((item) => (
            <a className={item === "Calculadora" ? "nav-item active" : "nav-item"} href={`#${item.toLowerCase().replaceAll(" ", "-")}`} key={item}>
              {item}
            </a>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="eyebrow">Simulador</p>
            <h2>Simulador de Notas</h2>
            <p>Planeje o semestre, calcule quanto falta para aprovacao e simule recuperacao em uma tela.</p>
          </div>
          <nav aria-label="Navegacao futura">
            {futureLinks.slice(3).map((item) => (
              <a href={`#${item.toLowerCase()}`} key={item}>
                {item}
              </a>
            ))}
          </nav>
        </header>

        <section className="workspace" aria-label="Calculadora de notas">
          <form
            className="panel calculator-panel"
            onSubmit={(event) => {
              event.preventDefault();
              setCalculated(true);
            }}
          >
            <div className="section-heading">
              <p className="eyebrow">Dados da Disciplina</p>
              <h3>{subject || "Disciplina sem nome"}</h3>
            </div>

            <label>
              Nome da disciplina
              <input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Ex.: Calculo A" />
            </label>

            <label>
              Frequencia (%)
              <input type="number" min="0" max="100" value={attendance} onChange={(event) => setAttendance(Number(event.target.value))} />
            </label>

            <div className="evaluations-header">
              <div>
                <p className="eyebrow">Avaliacoes</p>
                <h3>Notas e pesos</h3>
              </div>
              <button className="secondary-button" type="button" onClick={addEvaluation}>
                Adicionar Avaliacao
              </button>
            </div>

            <div className="evaluation-list">
              {evaluations.map((evaluation, index) => (
                <fieldset className="evaluation-row" key={`${evaluation.name}-${index}`}>
                  <legend>{evaluation.name || `Avaliacao ${index + 1}`}</legend>
                  <label>
                    Nome
                    <input value={evaluation.name} onChange={(event) => updateEvaluation(index, { name: event.target.value })} />
                  </label>
                  <label>
                    Nota
                    <input
                      aria-label={`Nota ${evaluation.name}`}
                      type="number"
                      step="0.1"
                      min="0"
                      max="10"
                      value={evaluation.grade ?? ""}
                      onChange={(event) => updateEvaluation(index, { grade: parseOptionalGrade(event.target.value) })}
                      placeholder="Pendente"
                    />
                  </label>
                  <label>
                    Peso (%)
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={evaluation.weight}
                      onChange={(event) => updateEvaluation(index, { weight: Number(event.target.value) })}
                    />
                  </label>
                  <button className="icon-button" type="button" aria-label={`Remover ${evaluation.name}`} onClick={() => removeEvaluation(index)}>
                    Remover
                  </button>
                </fieldset>
              ))}
            </div>

            <div className="rec-box">
              <p className="eyebrow">Simulacao de Recuperacao (REC)</p>
              <label>
                Nota da REC
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="0.1"
                  value={recGrade ?? ""}
                  onChange={(event) => setRecGrade(parseOptionalGrade(event.target.value))}
                  placeholder="Opcional"
                />
              </label>
            </div>

            <button className="primary-button" type="submit">
              Calcular Resultado
            </button>
          </form>

          <aside className="results-stack" aria-live="polite">
            <section className="panel result-card">
              <p className="eyebrow">Media Parcial</p>
              <strong>{formatNumber(result.partialAverage)}</strong>
              <p>{calculated ? result.message : "Preencha os campos e calcule para interpretar sua rota academica."}</p>
              {result.recFinalAverage !== null ? <p>Media final apos REC: {formatNumber(result.recFinalAverage)}</p> : null}
            </section>

            {calculated ? (
              <section className={`status-banner ${result.status}`}>
                <h3>{result.status === "insufficient-frequency" ? "Frequencia insuficiente" : "Resultado da simulacao"}</h3>
                <p>
                  {result.neededNextGrade === null
                    ? "Nao ha avaliacao pendente para estimar a proxima nota."
                    : `Voce precisa tirar ${formatNumber(result.neededNextGrade)} na proxima avaliacao para buscar aprovacao direta.`}
                </p>
                {result.warnings.map((warning) => (
                  <p key={warning}>{warning}</p>
                ))}
              </section>
            ) : null}

            <section className="panel criteria-card">
              <p className="eyebrow">Criterios UFSC</p>
              <h3>Aprovacao direta e REC</h3>
              <ul>
                <li>Aprovacao direta exige media 6,0 e frequencia minima de 75%.</li>
                <li>Media 5,75 pode arredondar para 6,0 conforme a regra pratica.</li>
                <li>Media entre 3,0 e 5,5 permite REC, salvo excecoes da disciplina.</li>
                <li>Aprovacao apos REC usa (media parcial + nota REC) / 2 e exige 6,0.</li>
              </ul>
            </section>
          </aside>
        </section>
      </main>

      <nav className="mobile-nav" aria-label="Navegacao mobile">
        {["Home", "Calculadora", "Perfil"].map((item) => (
          <a href={`#${item.toLowerCase()}`} key={item}>
            {item}
          </a>
        ))}
      </nav>
    </div>
  );
}

export type Evaluation = {
  name: string;
  grade: number | null;
  weight: number;
};

export type AcademicResult = {
  partialAverage: number;
  weightedCompleted: number;
  completedWeight: number;
  pendingWeight: number;
  neededNextGrade: number | null;
  recFinalAverage: number | null;
  status: "approved" | "rounded-approval" | "rec" | "failed" | "insufficient-frequency";
  message: string;
  warnings: string[];
};

const DIRECT_APPROVAL = 6;
const REC_MINIMUM = 3;
const REC_MAXIMUM = 5.5;
const MIN_ATTENDANCE = 75;

export function clampNumber(value: number, min: number, max: number) {
  if (Number.isNaN(value)) return min;
  return Math.min(Math.max(value, min), max);
}

export function validateEvaluations(evaluations: Evaluation[], attendance: number, recGrade: number | null) {
  const errors: string[] = [];

  evaluations.forEach((evaluation, index) => {
    if (evaluation.grade !== null && (evaluation.grade < 0 || evaluation.grade > 10)) {
      errors.push(`${evaluation.name || `Avaliacao ${index + 1}`}: nota deve estar entre 0 e 10.`);
    }
    if (evaluation.weight < 0 || evaluation.weight > 100) {
      errors.push(`${evaluation.name || `Avaliacao ${index + 1}`}: peso deve estar entre 0 e 100.`);
    }
  });

  if (attendance < 0 || attendance > 100) {
    errors.push("Frequencia deve estar entre 0 e 100%.");
  }

  if (recGrade !== null && (recGrade < 0 || recGrade > 10)) {
    errors.push("Nota da REC deve estar entre 0 e 10.");
  }

  return errors;
}

export function calculateAcademicResult(evaluations: Evaluation[], attendance: number, recGrade: number | null): AcademicResult {
  const completed = evaluations.filter((evaluation) => evaluation.grade !== null);
  const completedWeight = completed.reduce((sum, evaluation) => sum + evaluation.weight, 0);
  const weightedCompleted = completed.reduce((sum, evaluation) => sum + (evaluation.grade ?? 0) * (evaluation.weight / 100), 0);
  const totalWeight = evaluations.reduce((sum, evaluation) => sum + evaluation.weight, 0);
  const pendingWeight = evaluations.find((evaluation) => evaluation.grade === null)?.weight ?? Math.max(0, 100 - completedWeight);
  const partialAverage = completedWeight > 0 ? weightedCompleted / (completedWeight / 100) : 0;
  const neededNextGrade = pendingWeight > 0 ? (DIRECT_APPROVAL - weightedCompleted) / (pendingWeight / 100) : null;
  const recFinalAverage = recGrade === null ? null : (partialAverage + recGrade) / 2;
  const warnings: string[] = [];

  if (totalWeight !== 100) {
    warnings.push(`A soma dos pesos esta em ${formatNumber(totalWeight)}%. Ajuste para 100% para uma simulacao completa.`);
  }

  if (attendance < MIN_ATTENDANCE) {
    return {
      partialAverage,
      weightedCompleted,
      completedWeight,
      pendingWeight,
      neededNextGrade,
      recFinalAverage,
      status: "insufficient-frequency",
      message: "Frequencia insuficiente: aprovacao por nota nao basta sem atingir 75%.",
      warnings
    };
  }

  if (partialAverage >= 5.75 && partialAverage < DIRECT_APPROVAL) {
    return {
      partialAverage,
      weightedCompleted,
      completedWeight,
      pendingWeight,
      neededNextGrade,
      recFinalAverage,
      status: "rounded-approval",
      message: "Media 5,75 pode arredondar para 6,0 pela regra pratica da UFSC.",
      warnings
    };
  }

  if (weightedCompleted >= DIRECT_APPROVAL || partialAverage >= DIRECT_APPROVAL) {
    return {
      partialAverage,
      weightedCompleted,
      completedWeight,
      pendingWeight,
      neededNextGrade,
      recFinalAverage,
      status: "approved",
      message: "Voce esta em rota de aprovacao direta com frequencia suficiente.",
      warnings
    };
  }

  if (partialAverage >= REC_MINIMUM && partialAverage <= REC_MAXIMUM) {
    const recMessage =
      recFinalAverage === null
        ? "Ha direito potencial a REC, salvo excecoes da disciplina."
        : recFinalAverage >= DIRECT_APPROVAL
          ? "Com a REC informada, a media final atinge aprovacao."
          : "Com a REC informada, a media final ainda fica insuficiente.";

    return {
      partialAverage,
      weightedCompleted,
      completedWeight,
      pendingWeight,
      neededNextGrade,
      recFinalAverage,
      status: "rec",
      message: recMessage,
      warnings
    };
  }

  return {
    partialAverage,
    weightedCompleted,
    completedWeight,
    pendingWeight,
    neededNextGrade,
    recFinalAverage,
    status: "failed",
    message: "Risco de reprovacao direta: a media parcial esta abaixo de 3,0.",
    warnings
  };
}

export function formatNumber(value: number | null) {
  if (value === null || !Number.isFinite(value)) return "--";
  return value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
}

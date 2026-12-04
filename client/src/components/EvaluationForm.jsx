import { useEffect, useState } from 'react';
import { EVALUATION_CRITERIA } from '../utils/constants';
import { validateEvaluationForm } from '../utils/validators';
import ErrorMessage from './ErrorMessage';

export default function EvaluationForm({
  initialEvaluation = null,
  onSubmit,
  loading = false,
  serverError = '',
}) {
  const [scores, setScores] = useState({
    innovation: 15,
    technicalImplementation: 20,
    problemSolving: 15,
    presentation: 15,
    documentation: 12,
    remarks: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialEvaluation) {
      setScores({
        innovation: initialEvaluation.innovation ?? 0,
        technicalImplementation: initialEvaluation.technicalImplementation ?? 0,
        problemSolving: initialEvaluation.problemSolving ?? 0,
        presentation: initialEvaluation.presentation ?? 0,
        documentation: initialEvaluation.documentation ?? 0,
        remarks: initialEvaluation.remarks || '',
      });
    }
  }, [initialEvaluation]);

  const totalScore = EVALUATION_CRITERIA.reduce(
    (sum, item) => sum + (Number(scores[item.key]) || 0),
    0
  );

  const handleChange = (key, value) => {
    setScores((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateEvaluationForm(scores);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      innovation: Number(scores.innovation),
      technicalImplementation: Number(scores.technicalImplementation),
      problemSolving: Number(scores.problemSolving),
      presentation: Number(scores.presentation),
      documentation: Number(scores.documentation),
      remarks: scores.remarks.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <ErrorMessage message={serverError} />

      <div className="rounded-2xl bg-gradient-to-r from-brand-600 to-indigo-700 p-4 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-100">
              Total Evaluation Score
            </p>
            <p className="text-sm text-indigo-100">
              Automatically summed across all 5 rubric criteria
            </p>
          </div>
          <div className="text-right">
            <span className="font-display text-3xl font-extrabold">{totalScore}</span>
            <span className="ml-1 text-sm text-indigo-200">/ 100</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {EVALUATION_CRITERIA.map(({ key, label, max, description }) => (
          <div
            key={key}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <label htmlFor={`eval-${key}`} className="text-sm font-semibold text-slate-800">
                  {label}
                </label>
                <p className="text-xs text-slate-500">{description}</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  id={`eval-${key}`}
                  type="number"
                  min={0}
                  max={max}
                  step="1"
                  value={scores[key]}
                  onChange={(e) => handleChange(key, e.target.value)}
                  className="input-field w-20 text-center font-bold"
                />
                <span className="text-xs font-semibold text-slate-500">/ {max}</span>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={max}
              value={Number(scores[key]) || 0}
              onChange={(e) => handleChange(key, e.target.value)}
              className="mt-2 w-full accent-brand-600"
            />
            {errors[key] && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors[key]}</p>
            )}
          </div>
        ))}
      </div>

      <div>
        <label htmlFor="eval-remarks" className="input-label">
          Mentor Evaluation Remarks
        </label>
        <textarea
          id="eval-remarks"
          rows={3}
          value={scores.remarks}
          onChange={(e) => handleChange('remarks', e.target.value)}
          placeholder="Summary strengths, demonstration quality, and recommendations..."
          className="input-field"
        />
      </div>

      <div className="flex justify-end pt-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving Evaluation...' : 'Save Evaluation'}
        </button>
      </div>
    </form>
  );
}

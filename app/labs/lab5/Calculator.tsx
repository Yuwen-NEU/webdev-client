"use client";

import { useState } from "react";

const SYMBOLS: Record<string, string> = {
  add: "+",
  subtract: "-",
  multiply: "×",
  divide: "÷",
};

export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("3");
  const [b, setB] = useState("5");
  const [operation, setOperation] = useState("add");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const calculate = async (op = operation) => {
    const params = new URLSearchParams({ a, b, operation: op });
    const response = await fetch(`/api/lab5/calculator?${params}`);
    const data = await response.json();
    if (!response.ok) {
      setError(data.error);
      setResult("");
      return;
    }
    setError("");
    setResult(`${data.a} ${SYMBOLS[data.operation]} ${data.b} = ${data.result}`);
  };

  return (
    <div id="wd-calculator-next-api">
      <h3>Calculator (Next.js Web API)</h3>
      <label className="me-2">
        A:{" "}
        <input
          id="wd-calc-a"
          type="number"
          className="w-24 rounded border border-neutral-300 px-2 py-1"
          value={a}
          onChange={(e) => setA(e.target.value)}
        />
      </label>
      <label className="me-2">
        B:{" "}
        <input
          id="wd-calc-b"
          type="number"
          className="w-24 rounded border border-neutral-300 px-2 py-1"
          value={b}
          onChange={(e) => setB(e.target.value)}
        />
      </label>
      <label className="me-2">
        Operation:{" "}
        <select
          id="wd-calc-operation"
          className="rounded border border-neutral-300 px-2 py-1"
          value={operation}
          onChange={(e) => {
            setOperation(e.target.value);
            calculate(e.target.value);
          }}
        >
          <option value="add">+</option>
          <option value="subtract">-</option>
          <option value="multiply">×</option>
          <option value="divide">÷</option>
          <option value="power">^ (unsupported)</option>
        </select>
      </label>
      <button
        type="button"
        id="wd-calc-button"
        onClick={() => calculate()}
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
      >
        Calculate
      </button>
      <input
        id="wd-calc-result"
        readOnly
        className="mt-2 block w-64 rounded border border-neutral-300 bg-neutral-50 px-2 py-1"
        value={result}
      />
      {error && (
        <p id="wd-calc-error" className="mt-2 rounded bg-red-100 px-3 py-2 text-red-800">
          {error}
        </p>
      )}
      <hr />
    </div>
  );
}

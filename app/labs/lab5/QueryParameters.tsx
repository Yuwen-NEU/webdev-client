"use client";

import { useState } from "react";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const INPUT = "me-2 mb-2 w-24 rounded border border-neutral-300 px-2 py-1";
const LINK =
  "me-2 mb-2 inline-block rounded bg-blue-600 px-3 py-1.5 text-sm text-white no-underline";

export default function QueryParameters() {
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  const url = (operation: string) =>
    `${HTTP_SERVER}/lab5/calculator?operation=${operation}&a=${a}&b=${b}`;
  return (
    <div id="wd-query-parameters">
      <h3>Query Parameters</h3>
      <input id="wd-query-parameter-a" className={INPUT} type="number" value={a} onChange={(e) => setA(e.target.value)} />
      <input id="wd-query-parameter-b" className={INPUT} type="number" value={b} onChange={(e) => setB(e.target.value)} />
      <br />
      <a id="wd-query-parameter-add" className={LINK} href={url("add")}>
        Add {a} + {b}
      </a>
      <a id="wd-query-parameter-subtract" className={LINK} href={url("subtract")}>
        Subtract {a} - {b}
      </a>
      <a id="wd-query-parameter-multiply" className={LINK} href={url("multiply")}>
        Multiply {a} × {b}
      </a>
      <a id="wd-query-parameter-divide" className={LINK} href={url("divide")}>
        Divide {a} ÷ {b}
      </a>
      <hr />
    </div>
  );
}

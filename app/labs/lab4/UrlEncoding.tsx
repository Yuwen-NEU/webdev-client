"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const INPUT = "mb-2 block w-full rounded border border-neutral-300 px-3 py-1.5";
const GREEN_BTN =
  "mb-2 w-full rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white";
const BLUE_LINK =
  "mb-2 block w-full rounded bg-blue-600 px-3 py-1.5 text-center text-sm font-medium text-white no-underline";

export default function UrlEncoding() {
  const [a, setA] = useState("5");
  const [b, setB] = useState("10");
  const [myC, setMyC] = useState("3"); // On your own: c in path and query
  const [c, setC] = useState("2"); // With AI sample: c in query only
  const router = useRouter();
  const baseUrl = "/labs/lab4/url-encoding";

  const queryUrl = (third?: string) => {
    const params = new URLSearchParams();
    params.set("a", a);
    params.set("b", b);
    if (third !== undefined) params.set("c", third);
    return `${baseUrl}/query-params?${params.toString()}`;
  };
  const pathUrl = (third?: string) => {
    const segments = third !== undefined ? [a, b, third] : [a, b];
    return `${baseUrl}/path-params/${segments.map(encodeURIComponent).join("/")}`;
  };

  return (
    <div id="wd-url-encoding" className="max-w-xl">
      <h2>Addition Calculator</h2>
      <p>
        Enter two numbers and navigate using either buttons (programmatic) or
        links (declarative):
      </p>
      <input
        type="number"
        value={a}
        onChange={(e) => setA(e.target.value)}
        className={INPUT}
        id="wd-url-a"
      />
      <input
        type="number"
        value={b}
        onChange={(e) => setB(e.target.value)}
        className={INPUT}
        id="wd-url-b"
      />
      <label htmlFor="wd-url-my-c" className="text-sm">
        My third number (path and query)
      </label>
      <input
        type="number"
        value={myC}
        onChange={(e) => setMyC(e.target.value)}
        className={INPUT}
        id="wd-url-my-c"
      />
      <label htmlFor="wd-url-c" className="text-sm">
        Sample third number (query only)
      </label>
      <input
        type="number"
        value={c}
        onChange={(e) => setC(e.target.value)}
        className="mb-3 block w-full rounded border border-neutral-300 px-3 py-1.5"
        id="wd-url-c"
      />
      <h4>Programmatic navigation (using router.push):</h4>
      <button
        type="button"
        onClick={() => router.push(queryUrl())}
        className={GREEN_BTN}
        id="wd-url-query-programmatic"
      >
        {a} + {b} → Query Params (programmatic)
      </button>
      <button
        type="button"
        onClick={() => router.push(pathUrl())}
        className={GREEN_BTN}
        id="wd-url-path-programmatic"
      >
        {a} + {b} → Path Params (programmatic)
      </button>
      <button
        type="button"
        onClick={() => router.push(queryUrl(myC))}
        className={GREEN_BTN}
        id="wd-url-query-abc-programmatic"
      >
        {a} + {b} + {myC} → Query Params (programmatic)
      </button>
      <button
        type="button"
        onClick={() => router.push(pathUrl(myC))}
        className="mb-3 w-full rounded bg-green-600 px-3 py-1.5 text-sm font-medium text-white"
        id="wd-url-path-abc-programmatic"
      >
        {a} + {b} + {myC} → Path Params (programmatic)
      </button>
      <h4>Declarative navigation (using Link):</h4>
      <Link href={queryUrl()} className={BLUE_LINK} id="wd-url-query-link">
        {a} + {b} → Query Params (Link)
      </Link>
      <Link href={pathUrl()} className={BLUE_LINK} id="wd-url-path-link">
        {a} + {b} → Path Params (Link)
      </Link>
      <Link href={queryUrl(myC)} className={BLUE_LINK} id="wd-url-query-abc-link">
        {a} + {b} + {myC} → Query Params (Link)
      </Link>
      <Link href={pathUrl(myC)} className={BLUE_LINK} id="wd-url-path-abc-link">
        {a} + {b} + {myC} → Path Params (Link)
      </Link>
      <Link
        href={queryUrl(c)}
        className={BLUE_LINK}
        id="wd-url-query-sample-c-link"
      >
        {a} + {b} + {c} → Query Params (sample c)
      </Link>
      <hr />
    </div>
  );
}

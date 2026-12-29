"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { tokenAt } from "@/lib/palette";
import { onActive } from "@/lib/active";
import { useLang } from "@/components/Lang";
import { fill } from "@/content/copy";

/**
 * Full-stack card demo: one change, all the way down. A small orders screen (the product),
 * the API call on the wire, and the Postgres rows it changes. Click a status (or "New order")
 * and a packet carries the request down the wire; the row updates when it lands, the
 * response comes back up and the screen confirms. It plays itself while nobody is using it.
 */

type Status = "paid" | "packed" | "shipped" | "delivered";
const FLOW: Status[] = ["paid", "packed", "shipped", "delivered"];
type Order = { id: number; name: string; item: string; total: number; status: Status; at: string };

const POOL: [string, string, number][] = [
  ["Arta Krasniqi", "iPhone 17 Pro, 256 GB", 1349],
  ["Blerim Hoxha", "Xiaomi Scooter 5 Pro", 689],
  ["Drita Morina", "AirPods Pro 3", 279],
  ["Valon Berisha", "Galaxy S26 Ultra", 1299],
  ["Liridona Gashi", "Apple Watch Series 11", 449],
  ["Faton Shala", "MacBook Air 13", 1199],
  ["Era Rexhepi", "iPad Air 11", 699],
  ["Gent Bytyqi", "Segway Ninebot F2", 549],
  ["Besa Zeqiri", "Pixel 10", 799],
  ["Ardit Musliu", "Galaxy Buds 3 Pro", 229],
];
const ROWS = 4;
const START: Order[] = FLOW.map((status, k) => {
  const [name, item, total] = POOL[k];
  return { id: 1042 - k, name, item, total, status, at: "" };
});

const hms = (d: Date) => d.toTimeString().slice(0, 8);
const euro = (n: number) => `€${n.toLocaleString("en-US")}`;
const initials = (name: string) => name.split(" ").map((w) => w[0]).join("");

const PILL: Record<Status, string> = {
  paid: "border-ink/25 text-ink/75",
  packed: "border-transparent bg-ink/[0.07] text-ink/85",
  shipped: "border-transparent bg-accent-deep text-ivory",
  delivered: "border-transparent bg-ink text-ivory",
};
const DOT: Record<Status, string> = { paid: "bg-ink/35", packed: "bg-ink/60", shipped: "bg-accent", delivered: "" };

const KEYWORDS = /(\b(?:SELECT|FROM|ORDER BY|DESC|LIMIT|UPDATE|SET|WHERE|INSERT INTO|VALUES|RETURNING)\b|now\(\))/;

function Sql({ text }: { text: string }) {
  return (
    <>
      {text.split(KEYWORDS).map((p, i) => (
        <span key={i} className={i % 2 ? "text-accent" : undefined}>
          {p}
        </span>
      ))}
    </>
  );
}

export function RoundTripDemo() {
  const { orders } = useLang().c.ui.demos;
  const root = useRef<HTMLDivElement>(null);
  const wireLine = useRef<HTMLSpanElement>(null);
  const packet = useRef<HTMLSpanElement>(null);
  const [ui, setUi] = useState<Order[]>(START);
  const [db, setDb] = useState<Order[]>(START);
  const [pending, setPending] = useState<number | null>(null);
  const [wire, setWire] = useState({ req: "GET /api/orders?limit=4", body: "", res: "200 OK" });
  const [sql, setSql] = useState("SELECT id, customer, total, status, updated_at FROM orders ORDER BY id DESC LIMIT 4;");
  const [fx, setFx] = useState<{ kind: "cell" | "insert"; pane: "ui" | "db"; id: number; n: number } | null>(null);

  const uiRef = useRef(ui);
  const busy = useRef(false);
  const nextId = useRef(1043);
  const poolIx = useRef(ROWS);
  const tl = useRef<gsap.core.Timeline | null>(null);

  // timestamps are the visitor's clock, so they are set after hydration
  useEffect(() => {
    const now = Date.now();
    const stamp = (list: Order[]) => list.map((o, k) => ({ ...o, at: hms(new Date(now - [3, 11, 26, 48][k] * 60000)) }));
    setUi(stamp);
    setDb(stamp);
  }, []);

  /** request down the wire, then the response back up */
  const travel = (onArrive: () => void, onReturn: () => void) => {
    const p = packet.current!;
    if (prefersReducedMotion()) {
      onArrive();
      onReturn();
      return;
    }
    const h = wireLine.current!.offsetHeight;
    tl.current?.kill();
    tl.current = gsap
      .timeline()
      .set(p, { y: 0, autoAlpha: 1, backgroundColor: tokenAt(root.current!, "--color-accent", 1), scale: 1 })
      .to(p, { y: h, duration: 0.5, ease: "power2.in" })
      .add(onArrive)
      .set(p, { backgroundColor: "#f5f1ea", scale: 0.8 })
      .to(p, { y: 0, duration: 0.45, ease: "power2.out", delay: 0.18 })
      .add(onReturn)
      .to(p, { autoAlpha: 0, duration: 0.2 });
  };

  const lastRow = (pane: "ui" | "db") => {
    const rows = root.current!.querySelectorAll<HTMLElement>(`[data-row="${pane}"]`);
    return rows[rows.length - 1];
  };

  const advance = (id: number) => {
    const o = uiRef.current.find((x) => x.id === id);
    if (busy.current || !o || o.status === "delivered") return;
    busy.current = true;
    const next = FLOW[FLOW.indexOf(o.status) + 1];
    // optimistic: the screen changes now and confirms when the response is back
    setUi((list) => list.map((x) => (x.id === id ? { ...x, status: next } : x)));
    setPending(id);
    setWire({ req: `PATCH /api/orders/${id}`, body: `{"status":"${next}"}`, res: "" });
    travel(
      () => {
        const at = hms(new Date());
        setDb((list) => list.map((x) => (x.id === id ? { ...x, status: next, at } : x)));
        setSql(`UPDATE orders SET status = '${next}', updated_at = now() WHERE id = ${id};`);
        setFx({ kind: "cell", pane: "db", id, n: performance.now() });
      },
      () => {
        setWire((w) => ({ ...w, res: "200 OK" }));
        setPending(null);
        busy.current = false;
      },
    );
  };

  const create = () => {
    if (busy.current) return;
    busy.current = true;
    const [name, item, total] = POOL[poolIx.current++ % POOL.length];
    const id = nextId.current++;
    setWire({ req: "POST /api/orders", body: `{"item":"${item}"}`, res: "" });
    // the oldest order drops out of the "latest 4" view in both panes
    gsap.to(lastRow("db"), { autoAlpha: 0, duration: 0.25, delay: 0.25 });
    travel(
      () => {
        const o: Order = { id, name, item, total, status: "paid", at: hms(new Date()) };
        setDb((list) => [o, ...list].slice(0, ROWS));
        setSql(`INSERT INTO orders (customer, item, total) VALUES ('${name}', '${item}', ${total.toFixed(2)}) RETURNING id;`);
        setFx({ kind: "insert", pane: "db", id, n: performance.now() });
        gsap.to(lastRow("ui"), { autoAlpha: 0, duration: 0.25, delay: 0.25 });
      },
      () => {
        setWire((w) => ({ ...w, res: `201 Created · id ${id}` }));
        const o: Order = { id, name, item, total, status: "paid", at: hms(new Date()) };
        setUi((list) => [o, ...list].slice(0, ROWS));
        setFx({ kind: "insert", pane: "ui", id, n: performance.now() });
        busy.current = false;
      },
    );
  };

  const actions = useRef({ advance, create });
  useLayoutEffect(() => {
    uiRef.current = ui;
    actions.current = { advance, create };
  });

  // landing effects run after React has committed the new rows
  useLayoutEffect(() => {
    if (!fx || prefersReducedMotion()) return;
    const el = root.current!;
    if (fx.kind === "cell") {
      const cell = el.querySelector<HTMLElement>(`[data-cell="${fx.id}"]`);
      if (cell)
        gsap.fromTo(
          cell,
          { backgroundColor: tokenAt(el, "--color-accent", 0.3), color: tokenAt(el, "--color-accent", 1) },
          { backgroundColor: tokenAt(el, "--color-accent", 0), color: "rgba(245,241,234,0.8)", duration: 1.6, ease: "power2.out", clearProps: "backgroundColor,color" },
        );
      return;
    }
    const rows = Array.from(el.querySelectorAll<HTMLElement>(`[data-row="${fx.pane}"]`));
    if (rows.length < 2) return;
    const step = rows[1].offsetTop - rows[0].offsetTop;
    gsap.fromTo(rows[0], { autoAlpha: 0, y: -step * 0.4 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "expo.out" });
    gsap.fromTo(rows.slice(1), { y: -step }, { y: 0, duration: 0.7, ease: "expo.out" });
  }, [fx]);

  // autoplay while visible and untouched
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const el = root.current!;
    let visible = false;
    let engaged = false;
    let step = 0;
    let timer = 0;
    const tick = () => {
      timer = window.setTimeout(tick, 2600);
      if (!visible || engaged || busy.current) return;
      step++;
      const open = uiRef.current.filter((o) => o.status !== "delivered");
      if (step % 4 === 0 || open.length === 0) actions.current.create();
      else {
        // mostly move the oldest open order along, sometimes another
        const pick = Math.random() < 0.65 ? open[open.length - 1] : open[Math.floor(Math.random() * open.length)];
        actions.current.advance(pick.id);
      }
    };
    timer = window.setTimeout(tick, 1800);
    const stopActive = onActive(el, (on) => (visible = on));
    const on = () => (engaged = true);
    const off = () => (engaged = false);
    el.addEventListener("pointerenter", on);
    el.addEventListener("pointerleave", off);
    el.addEventListener("focusin", on);
    el.addEventListener("focusout", off);
    return () => {
      clearTimeout(timer);
      stopActive();
      tl.current?.kill();
      el.removeEventListener("pointerenter", on);
      el.removeEventListener("pointerleave", off);
      el.removeEventListener("focusin", on);
      el.removeEventListener("focusout", off);
    };
  }, []);

  return (
    <div
      ref={root}
      role="group"
      aria-label={orders.label}
      className="@container flex h-full md:min-h-[18rem] flex-col justify-center"
    >
      {/* the product */}
      <div className="rounded-[14px] bg-ivory text-ink [--focus:var(--color-accent-deep)]">
        <div className="flex items-center justify-between gap-3 pb-1.5 pl-4 pr-3 pt-3">
          <p className="flex items-baseline gap-2">
            <span className="text-note font-semibold tracking-[-0.01em]">{orders.title}</span>
            <span className="text-micro text-ink/70">{fill(orders.latest, { n: ROWS })}</span>
          </p>
          <button
            type="button"
            onClick={() => create()}
            data-pill=""
            className="inline-flex h-7 items-center gap-1.5 rounded-full border border-ink/20 px-3 text-micro font-medium transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
          >
            <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M6 1v10M1 6h10" />
            </svg>
            <span>{orders.add}</span>
          </button>
        </div>
        <ul className="pb-1.5">
          {ui.map((o) => {
            const done = o.status === "delivered";
            const next = done ? null : FLOW[FLOW.indexOf(o.status) + 1];
            return (
              <li
                key={o.id}
                data-row="ui"
                className="grid grid-cols-[1fr_auto] items-center gap-3 py-2 pl-4 pr-3 max-md:py-1 @xs:grid-cols-[auto_1fr_auto] @sm:grid-cols-[auto_1fr_auto_auto]"
              >
                <span aria-hidden="true" className="hidden size-8 place-items-center rounded-full bg-ink/[0.06] text-micro font-semibold text-ink/70 @xs:grid">
                  {initials(o.name)}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-label font-medium leading-tight">{o.name}</span>
                  <span className="mt-0.5 block truncate text-micro leading-tight text-ink/70">{o.item}</span>
                </span>
                <span className="hidden text-label tabular-nums text-ink/75 @sm:block">{euro(o.total)}</span>
                <button
                  type="button"
                  disabled={done}
                  onClick={() => advance(o.id)}
                  aria-label={fill(done ? orders.done : orders.next, { id: o.id, status: orders.status[o.status], next: next ? orders.status[next] : "" })}
                  className={`inline-flex h-7 w-[6.5rem] items-center justify-center gap-1.5 rounded-full border text-micro font-medium transition-[background-color,color,border-color,box-shadow] duration-300 enabled:hover:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-ink)_12%,transparent)] ${PILL[o.status]}`}
                >
                  {done ? (
                    <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m2 6.5 2.5 2.5L10 3" />
                    </svg>
                  ) : (
                    <span aria-hidden="true" className={`size-1.5 rounded-full ${DOT[o.status]} ${pending === o.id ? "animate-pulse" : ""}`} />
                  )}
                  <span>{orders.status[o.status]}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* the wire */}
      <div aria-hidden="true" data-still="" className="relative flex min-h-[4.25rem] items-center max-md:-mb-2 max-md:min-h-[3.25rem] pl-10">
        <span ref={wireLine} className="absolute inset-y-0 left-[1.25rem] w-px bg-ivory/30" />
        <span ref={packet} className="absolute left-[1.25rem] top-0 -ml-[3.5px] -mt-[3.5px] size-[7px] rounded-full opacity-0" />
        <p className="min-w-0 font-mono text-micro leading-[1.6]">
          <span className="block truncate">
            <span className="text-ivory">{wire.req}</span> <span className="text-ivory/70">{wire.body}</span>
          </span>
          <span className="block h-[1.6em] text-ivory/90">
            {wire.res && (
              <>
                <span className="text-accent">←</span> {wire.res}
              </>
            )}
          </span>
        </p>
      </div>

      {/* the database */}
      {/* not on a phone: the card has to fit one screen, and the request line above already tells it */}
      <div aria-hidden="true" data-still="" className="rounded-[14px] bg-ink font-mono max-md:hidden text-micro text-ivory/80">
        <div className="flex items-center justify-between px-4 py-2.5">
          <span>
            <span className="text-ivory">orders</span> <span className="text-ivory/60">· postgres</span>
          </span>
          <span className="text-ivory/60">{ROWS} rows</span>
        </div>
        <p className="truncate bg-ivory/[0.06] px-4 py-2 text-ivory/75">
          <Sql text={sql} />
        </p>
        <div className="px-4 pb-2 pt-1.5">
          <div className="grid grid-cols-[3rem_1fr_6rem] gap-x-3 py-1 text-ivory/60 @md:grid-cols-[3.25rem_1fr_4.75rem_6rem_4.75rem]">
            <span>id</span>
            <span>customer</span>
            <span className="hidden text-right @md:block">total</span>
            <span>status</span>
            <span className="hidden @md:block">updated</span>
          </div>
          {db.map((o) => (
            <div
              key={o.id}
              data-row="db"
              className="grid grid-cols-[3rem_1fr_6rem] gap-x-3 py-[0.4rem] tabular-nums @md:grid-cols-[3.25rem_1fr_4.75rem_6rem_4.75rem]"
            >
              <span className="text-ivory/65">{o.id}</span>
              <span className="truncate">{o.name}</span>
              <span className="hidden text-right @md:block">{o.total.toFixed(2)}</span>
              <span data-cell={o.id} className="-mx-1 rounded px-1">
                {o.status}
              </span>
              <span className="hidden text-ivory/65 @md:block">{o.at || "--:--:--"}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

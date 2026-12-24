import { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { motion } from "framer-motion";
import Preview, { Sample } from "./Preview";
import Request, { save } from "./Request";
import {
  useDesign,
  set,
  steps,
  tips,
  groups,
  cm,
  money,
  summary,
  hues,
  measures,
  min,
  max,
  guide,
} from "./catalog";
import "@fontsource/manrope/cyrillic-500.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/cormorant-garamond/cyrillic-500.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "./style.css";
function App() {
  const state = useDesign(),
    { m, v, extras, step } = state,
    { rows, total, spec } = summary(state);
  const [order, mode] = useState(false),
    [editing, edit] = useState(false),
    [help, show] = useState(false);
  const modal = useRef<HTMLDialogElement>(null),
    panel = useRef<HTMLElement>(null);
  const valid = m.every((n, i) => n >= min[i] && n <= max[i]);
  function go(i: number, o = false, e = false) {
    if (!valid && i !== 0) return;
    modal.current?.close();
    mode(o);
    edit(e);
    set({ step: i });
    panel.current?.scrollTo(0, 0);
  }
  function open(h: boolean) {
    show(h);
    modal.current?.showModal();
    modal.current?.scrollTo(0, 0);
  }
  function choose(k: number, i: number) {
    if (k !== 12) set({ v: v.map((n, j) => (j === k ? i : n)) });
    else {
      const closure = [2, 3, 4];
      set({
        extras: extras.includes(i)
          ? extras.filter((n) => n !== i)
          : [
              ...extras.filter(
                (n) => !closure.includes(i) || !closure.includes(n),
              ),
              i,
            ],
      });
    }
  }
  return (
    <>
      <header>
        <button onClick={() => open(false)} className="flex items-center gap-3">
          <svg width="22" height="16" stroke="currentColor">
            <path d="M0 4H22M0 12H16" />
          </svg>
          <span>Этапы</span>
        </button>
        <div className="logo">
          CHERRY{" "}
          <svg width="34" height="38" viewBox="0 0 40 40" fill="currentColor">
            <path
              d="M9 29Q20 21 21 4Q22 18 31 27"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path d="M21 6Q28 -2 39 5Q33 12 21 6" />
            <circle cx="10" cy="30" r="8.6" />
            <circle cx="30" cy="28" r="8.6" />
          </svg>{" "}
          BERRY
        </div>
        <button onClick={() => open(true)} className="flex items-center gap-2">
          <span>Как снять мерки</span>
          <b className="rounded-full border w-5 h-5">?</b>
        </button>
      </header>
      <main>
        <Preview />
        <article ref={panel}>
          <motion.div
            key={step + String(order)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26 }}
          >
            <div className="eyebrow">
              КОНСТРУКТОР ЭКОШУБ <em /> ШАГ {String(step + 1).padStart(2, "0")}{" "}
              / 10
            </div>
            <h1>{order ? "Оформление заказа" : steps[step]}</h1>
            <p>
              {order
                ? "Оставьте контакты для согласования деталей пошива."
                : tips[step]}
            </p>
            {step === 0 && (
              <>
                <div className="grid grid-cols-2 gap-x-5 gap-y-6">
                  {measures.map((s, i) => (
                    <label key={i}>
                      {s}
                      <div className="field flex">
                        <input
                          type="number"
                          step="any"
                          min={min[i]}
                          max={max[i]}
                          value={m[i] || ""}
                          onChange={(e) =>
                            set({
                              m: m.map((n, j) =>
                                i === j ? Number(e.target.value) : n,
                              ),
                            })
                          }
                        />
                        <small>см</small>
                      </div>
                      {(m[i] < min[i] || m[i] > max[i]) && (
                        <small>
                          Введите от {min[i]} до {max[i]} см
                        </small>
                      )}
                    </label>
                  ))}
                </div>
                <button className="help" onClick={() => open(true)}>
                  <img src="./g1.webp" alt="" />
                  <span>
                    Как снять мерки<small>Пошаговая инструкция</small>
                  </span>
                  <i className="diagonal">→</i>
                </button>
              </>
            )}
            {groups.map(({ step: s, title, items }, k) =>
              s !== step ? null : (
                <section key={k}>
                  {groups.filter((g) => g.step === s).length > 1 && (
                    <h2>{title}</h2>
                  )}
                  <div
                    className={
                      "grid gap-3 " +
                      (items.length === 2 || k === 0
                        ? "grid-cols-2"
                        : "grid-cols-3")
                    }
                  >
                    {items.map(({ name, img, price }, i) => {
                      const active = k === 12 ? extras.includes(i) : v[k] === i;
                      return (
                        <button
                          key={i}
                          className={"card " + (k < 2 ? "long" : "")}
                          aria-pressed={active}
                          onClick={() => choose(k, i)}
                        >
                          <Sample
                            img={k === 3 ? "f" + v[2] : img}
                            hue={k === 3 && i ? hues[i] : undefined}
                          />
                          <div>
                            {name}
                            {k === 1 && <strong> · {cm(i, m[0])}</strong>}
                            <small>
                              {price ? "+" + money(price) : "Включено"}
                            </small>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ),
            )}
            {step === 8 && (
              <>
                <button className="primary w-full" onClick={() => go(9, true)}>
                  Оформить заказ
                </button>
                <button
                  className="secondary w-full my-3"
                  onClick={() => save(spec)}
                >
                  Сохранить конфигурацию
                </button>
                {rows.map((r, i) => (
                  <button
                    className="row"
                    key={i}
                    onClick={() => go(i ? groups[i - 1].step : 0, false, true)}
                  >
                    {r}
                    <i className="diagonal">→</i>
                  </button>
                ))}
              </>
            )}
            {step === 9 && <Request order={order} spec={spec} />}
          </motion.div>
        </article>
      </main>
      <footer>
        <div>
          <small>Стоимость изделия</small>
          <strong>{total}</strong>
        </div>
        <div className="progress">
          {steps.map((s, i) => (
            <button
              aria-label={s}
              onClick={() => go(i)}
              key={s}
              className={i <= step ? "done" : ""}
            />
          ))}
        </div>
        <div className="flex gap-3">
          {step > 0 && (
            <button
              className="back"
              aria-label="Назад"
              onClick={() => go(editing ? 8 : step - 1)}
            >
              ←
            </button>
          )}
          <button
            className="primary"
            disabled={!valid}
            onClick={() => go(editing || step === 9 ? 8 : step + 1)}
          >
            {editing
              ? "К итогу"
              : step === 8
                ? "Примерить"
                : step === 9
                  ? "К модели"
                  : step === 7
                    ? "К итогу"
                    : "Продолжить"}{" "}
            <i>→</i>
          </button>
        </div>
      </footer>
      <dialog ref={modal}>
        <button
          className="float-right text-2xl"
          aria-label="Закрыть"
          onClick={() => modal.current?.close()}
        >
          ×
        </button>
        <h2>{help ? "Как снять мерки" : "Этапы создания"}</h2>
        {help
          ? guide.map((t, i) => (
              <div className="flex gap-4 items-center my-4" key={i}>
                <img width="80" src={"./g" + i + ".webp"} alt={measures[i]} />
                <div>
                  <b>{measures[i]}</b>
                  <br />
                  {t}
                </div>
              </div>
            ))
          : steps.map((s, i) => (
              <button
                className="row"
                key={i}
                disabled={!valid && !!i}
                onClick={() => go(i)}
              >
                {i + 1}. {s}
                <i>→</i>
              </button>
            ))}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

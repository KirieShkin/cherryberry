import { useEffect, useRef, useState } from "react";
import { groups, hues, useDesign, measures } from "./catalog";
export function Sample({ img, hue }: { img: string; hue?: string }) {
  return (
    <span className="sample" style={{ background: hue }}>
      <img
        src={"./" + img + ".webp"}
        alt=""
        style={hue ? { mixBlendMode: "luminosity", opacity: 0.38 } : undefined}
      />
    </span>
  );
}
const views = ["Спереди", "Сбоку", "Сзади", "Сбоку слева"];
const clamp = (a: number, l: number, h: number) => Math.max(l, Math.min(h, a));
export default function Preview() {
  const { v, m, extras, step } = useDesign(),
    [angle, turn] = useState(0),
    [z, zoom] = useState(1),
    [offset, pan] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null),
    drag = useRef([0, 0, 0, 0]);
  const file = v[0] && v[1] === 1 ? "s" + (v[0] - 1) : "l" + v[1];
  useEffect(() => {
    let live = true;
    const img = new Image(),
      texture = new Image();
    img.src = "./" + file + "-" + (angle === 3 ? 1 : angle) + ".webp";
    texture.src = "./f" + v[2] + ".webp";
    Promise.all([img.decode(), texture.decode()]).then(() => {
      if (!live) return;
      const c = canvas.current!,
        ctx = c.getContext("2d")!,
        w = (c.width = img.width),
        h = (c.height = img.height);
      const tmp = document.createElement("canvas");
      tmp.width = w;
      tmp.height = h;
      const t = tmp.getContext("2d")!;
      t.drawImage(texture, 0, 0, 180, 180);
      const tex = t.getImageData(0, 0, 180, 180).data;
      t.drawImage(img, 0, 0);
      const pixels = t.getImageData(0, 0, w, h),
        a = pixels.data;
      const rgb = hues[v[3]]
        .slice(1)
        .match(/../g)!
        .map((x) => parseInt(x, 16));
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = 4 * (y * w + x);
          a[i + 3] = 255 * clamp(Math.min(x, w - x) / (w * 0.14), 0, 1);
          const r = a[i],
            g = a[i + 1],
            b = a[i + 2];
          // Keep warm skin and the cream studio outside the fabric mask.
          if (
            y < h * 0.096 ||
            r - g < 18 ||
            b < g - 10 ||
            (r - g < 28 && b < g - 3) ||
            (y < h * 0.19 && b < g - 3) ||
            (b < g && g < 80)
          )
            continue;
          const weight =
            clamp((r - g - 18) / 14, 0, 1) * clamp((b - g + 10) / 9, 0, 1);
          const fur = v[2]
            ? (tex[4 * ((y % 180) * 180 + (x % 180))] - 115) * 0.36
            : 0;
          for (let j = 0; j < 3; j++) {
            const col = v[3]
              ? rgb[j] * (0.59 + Math.min(r, 120) / 205) +
                Math.max(0, r - 100) * 0.42
              : a[i + j];
            a[i + j] += weight * (col + fur - a[i + j]);
          }
        }
      t.putImageData(pixels, 0, 0);
      const diff = (i: number, n: number) => clamp((m[i] - n) / n, -0.45, 0.65);
      const bump = (y: number, center: number, width: number) =>
        Math.exp(-(((y - center) / width) ** 2));
      for (let i = 0; i < h; i++) {
        const y = i / h,
          body = bump(y, 0.38, 0.26);
        const cut = file.startsWith("s") ? 0 : [0, -0.17, 0.105, 0.23][v[0]];
        const scale =
          1 +
          body *
            (cut +
              (v[6] * 0.05 + v[5] * 0.04) * bump(y, 0.26, 0.14) -
              diff(0, 170) * 0.6) +
          diff(1, 88) * 0.54 * bump(y, 0.24, 0.085) +
          (diff(2, 68) * 0.38 - (cut < 0 ? 0.08 : 0)) * bump(y, 0.345, 0.072) +
          diff(3, 94) * 0.5 * bump(y, 0.46, 0.085);
        ctx.drawImage(tmp, 0, i, w, 1, (w * (1 - scale)) / 2, i, w * scale, 1);
      }
    });
    return () => {
      live = false;
    };
  }, [file, angle, m, v[0], v[2], v[3], v[5], v[6]]);
  const detail =
    step === 3
      ? ["f" + v[2]]
      : step === 4
        ? ["d" + v[4]]
        : step === 5
          ? v.slice(5, 9).map((i, k) => groups[k + 5].items[i].img)
          : step === 6
            ? v.slice(9).map((i, k) => groups[k + 9].items[i].img)
            : step >= 7
              ? ["d" + v[4], ...extras.map((i) => groups[12].items[i].img)]
              : [];
  return (
    <section className="stage">
      <canvas
        ref={canvas}
        aria-label="Фотопример экошубы"
        style={{
          transform:
            "translateY(" +
            offset +
            "px) scale(" +
            (angle === 3 ? -z : z) +
            "," +
            z +
            ")",
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = [e.clientX, e.clientY, angle, offset];
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            const [x, y, a, o] = drag.current;
            turn((((a + Math.round((e.clientX - x) / 80)) % 4) + 4) % 4);
            const limit = ((z - 1) * e.currentTarget.clientHeight) / 2;
            pan(clamp(o + e.clientY - y, -limit, limit));
          }
        }}
      />
      <div className="tag">ФОТОПРОСМОТР</div>
      <div className="zoom">
        {[1, -1].map((n) => (
          <button
            key={n}
            aria-label={n === 1 ? "Приблизить" : "Отдалить"}
            disabled={n === 1 ? z >= 2.5 : z <= 1}
            onClick={() => {
              zoom(z + n * 0.5);
              pan(0);
            }}
          >
            {n === 1 ? "+" : "−"}
          </button>
        ))}
      </div>
      <div className="insets">
        {detail.map((img, i) => (
          <Sample
            key={i}
            img={img}
            hue={step !== 6 && v[3] ? hues[v[3]] : undefined}
          />
        ))}
      </div>
      <div className="stats">
        {m.map((x, i) => (
          <div key={i}>
            {measures[i]} <b>{x || "—"}</b>
          </div>
        ))}
      </div>
      <nav>
        {views.slice(0, 3).map((s, i) => (
          <button
            key={s}
            onClick={() => turn(i)}
            aria-pressed={angle % 2 === 1 ? i === 1 : angle === i}
          >
            {s}
          </button>
        ))}
      </nav>
    </section>
  );
}

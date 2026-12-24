import { useEffect, useState } from "react";
export function save(text: string) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "Cherry-Berry.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
const endpoint = import.meta.env.VITE_ORDER_URL;
export default function Request({
  order,
  spec,
}: {
  order: boolean;
  spec: string;
}) {
  const [pic, photo] = useState(""),
    [msg, say] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => () => URL.revokeObjectURL(pic), [pic]);
  return (
    <form
      id="request"
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const text = [
          order ? "Заказ" : "Примерка",
          spec,
          data.get("name"),
          data.get("phone"),
          data.get("contact"),
        ].join("\n");
        data.set("spec", text);
        if (!endpoint) {
          save(text);
          say(
            "Текст заявки скачан. Данные не отправлены." +
              (order ? "" : " Фотографию приложите отдельно."),
          );
          return;
        }
        wait(true);
        try {
          const r = await fetch(endpoint, {
            method: "POST",
            body: data,
            signal: AbortSignal.timeout(25000),
          });
          if (!r.ok || (await r.json()).success !== true) throw Error();
          say("Ателье подтвердило получение заявки.");
        } catch {
          say(
            "Получение не подтверждено. Проверьте соединение и свяжитесь с ателье.",
          );
        } finally {
          wait(false);
        }
      }}
    >
      {!order && (
        <>
          <label className="upload">
            {pic && (
              <img
                src={pic}
                className="max-h-44 mx-auto mb-2"
                alt="Ваша фотография"
              />
            )}
            {pic ? "Заменить фотографию" : "Загрузить фотографию"} · JPG, PNG,
            WebP до 10 МБ
            <input
              className="sr-only"
              type="file"
              name="photo"
              required
              accept="image/jpeg,image/png,image/webp"
              onChange={async (e) => {
                const f = e.target.files?.[0],
                  input = e.target;
                photo("");
                say("");
                if (!f) return;
                try {
                  if (
                    !["image/jpeg", "image/png", "image/webp"].includes(
                      f.type,
                    ) ||
                    f.size > 10485760
                  )
                    throw Error();
                  const bitmap = await createImageBitmap(f);
                  bitmap.close();
                  photo(URL.createObjectURL(f));
                } catch {
                  say("Выберите корректное изображение до 10 МБ");
                  input.value = "";
                }
              }}
            />
          </label>
          {pic && (
            <button
              type="button"
              className="underline"
              onClick={() => {
                (
                  document.querySelector("[name=photo]") as HTMLInputElement
                ).value = "";
                photo("");
                say("");
              }}
            >
              Удалить фотографию
            </button>
          )}
        </>
      )}
      {[
        ["name", "Имя", "[A-Za-zА-Яа-яЁё][A-Za-zА-Яа-яЁё \\-]{1,60}"],
        ["phone", "Телефон", "\\+?[0-9]{10,15}"],
        [
          "contact",
          "Email или Telegram",
          "(@[A-Za-z0-9_]{5,32}|[^\\s@]+@[^\\s@]+\\.[^\\s@]+)",
        ],
      ].map(([key, title, pattern], i) => (
        <label key={key}>
          {title}
          <input
            type={i === 1 ? "tel" : "text"}
            className="field"
            placeholder={
              ["Ваше имя", "+79991234567", "mail@example.com или @username"][i]
            }
            required
            pattern={pattern}
            name={key}
          />
        </label>
      ))}
      <label>
        <input required name="consent" type="checkbox" /> Согласна на обработку
        персональных данных для связи по заявке
      </label>
      {!endpoint && (
        <p>
          Приём заявок не подключён. Можно скачать текст заявки для передачи в
          ателье. Данные остаются на устройстве.
        </p>
      )}
      <button disabled={busy} className="primary">
        {busy
          ? "Отправляем…"
          : endpoint
            ? "Отправить заявку"
            : "Скачать заявку"}
      </button>
      <div role="status">{msg}</div>
    </form>
  );
}

"use client";

import { orOffline } from "@/lib/offline";
import { Hydrated } from "@/components/ui/Hydrated";
import {
  createContext,
  useContext,
  useId,
  useState,
  useTransition,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Field";
import type { ActionResult } from "@/server/actions/result";

const Errors = createContext<Record<string, string>>({});

export function AdminForm({
  label,
  action,
  toValue,
  resetOnSuccess,
  submitLabel = "Salvar",
  children,
}: {
  label: string;
  action: (value: unknown) => Promise<ActionResult>;
  toValue: (data: FormData) => unknown;
  resetOnSuccess?: boolean;
  submitLabel?: string;
  children: ReactNode;
}) {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, start] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = toValue(new FormData(form));
    setResult(null);
    start(async () => {
      const next = await orOffline(action(value));
      setResult(next);
      if (next.ok && resetOnSuccess) form.reset();
    });
  }

  const errors = result?.fieldErrors ?? {};
  return (
    <Errors.Provider value={errors}>
      <form
        aria-label={label}
        method="post"
        noValidate
        onSubmit={submit}
        className="grid gap-4"
      >
        <Hydrated>
          {children}
          {result && !result.ok ? (
            <div role="alert" className="border-ember-500 border-l-4 pl-4">
              <p>{result.error}</p>
              {Object.entries(errors).map(([field, message]) => (
                <p key={field} className="text-sm">
                  {message}
                </p>
              ))}
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" disabled={pending}>
              {pending ? "Salvando…" : submitLabel}
            </Button>
            {result?.ok ? <p role="status">Salvo.</p> : null}
          </div>
        </Hydrated>
      </form>
    </Errors.Provider>
  );
}

function Labelled({
  name,
  label,
  render,
}: {
  name: string;
  label: string;
  render: (props: {
    id: string;
    name: string;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
  }) => ReactNode;
}) {
  const id = useId();
  const error = useContext(Errors)[name];
  return (
    <div className="grid content-start gap-1">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {render({
        id,
        name,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? `${id}-error` : undefined,
      })}
      {error ? (
        <p id={`${id}-error`} className="text-copper-300 text-sm">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  name,
  label,
  ...props
}: { name: string; label: string } & ComponentProps<"input">) {
  return (
    <Labelled
      name={name}
      label={label}
      render={(a11y) => <Input {...props} {...a11y} />}
    />
  );
}

export function AreaField({
  name,
  label,
  ...props
}: { name: string; label: string } & ComponentProps<"textarea">) {
  return (
    <Labelled
      name={name}
      label={label}
      render={(a11y) => <Textarea rows={3} {...props} {...a11y} />}
    />
  );
}

export function SelectField({
  name,
  label,
  ...props
}: { name: string; label: string } & ComponentProps<"select">) {
  return (
    <Labelled
      name={name}
      label={label}
      render={(a11y) => <Select {...props} {...a11y} />}
    />
  );
}

export function CheckField({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked: boolean;
}) {
  return (
    <label className="flex min-h-11 items-center gap-2">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="accent-ember-500 size-5"
      />
      {label}
    </label>
  );
}

export function Panel({
  title,
  note,
  children,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <details className="border-charcoal-700 bg-charcoal-900 rounded-sm border">
      <summary className="flex min-h-12 cursor-pointer flex-wrap items-center justify-between gap-x-4 px-4 py-2 font-semibold">
        <span>{title}</span>
        {note ? (
          <span className="text-cream-300 text-sm font-normal">{note}</span>
        ) : null}
      </summary>
      <div className="border-charcoal-700 border-t p-4">{children}</div>
    </details>
  );
}

export const text = (data: FormData, name: string) =>
  String(data.get(name) ?? "");
export const centsToInput = (cents: number) =>
  (cents / 100).toFixed(2).replace(".", ",");

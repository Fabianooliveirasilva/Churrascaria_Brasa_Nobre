"use client";

import { orOffline } from "@/lib/offline";
import { Hydrated } from "@/components/ui/Hydrated";
import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import {
  createReservationAction,
  getSlotsAction,
  type ReservationState,
} from "@/server/actions/reservations";

type Props = {
  phone: string;
  maxPartySize: number;
  minDate: string;
  maxDate: string;
  plans: { id: string; name: string }[];
};

const MODALITIES = [
  ["RODIZIO", "Rodízio"],
  ["A_LA_CARTE", "À la carte"],
  ["UNDECIDED", "Decido na hora"],
] as const;

const FIELD_ORDER = [
  "date",
  "time",
  "partySize",
  "modality",
  "rodizioPlanId",
  "name",
  "phone",
  "notes",
];

export function ReservationForm({
  phone,
  maxPartySize,
  minDate,
  maxDate,
  plans,
}: Props) {
  const [values, setValues] = useState({
    date: "",
    time: "",
    partySize: "2",
    modality: "UNDECIDED",
    rodizioPlanId: "",
    name: "",
    phone: "",
    notes: "",
  });
  const [slots, setSlots] = useState<{
    date: string;
    list: { time: string; remaining: number }[];
  } | null>(null);
  const [slotsFailed, setSlotsFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ReservationState | null>(null);
  const [sending, startSending] = useTransition();
  const form = useRef<HTMLFormElement>(null);

  const set = (name: keyof typeof values, value: string) =>
    setValues((v) => ({ ...v, [name]: value }));
  const errors = state && !state.ok ? (state.fieldErrors ?? {}) : {};
  const party = Number(values.partySize);
  const loaded = slots?.date === values.date ? slots.list : null;

  useEffect(() => {
    if (!values.date) return;
    let current = true;
    getSlotsAction(values.date).then(
      (list) => {
        if (!current) return;
        setSlots({ date: values.date, list });
        setSlotsFailed(false);
      },
      () => current && setSlotsFailed(true),
    );
    return () => {
      current = false;
    };
  }, [values.date, state, attempt]);

  useEffect(() => {
    if (!state || state.ok || !state.fieldErrors) return;
    const first = FIELD_ORDER.find((name) => state.fieldErrors![name]);
    if (first)
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startSending(async () =>
      setState(await orOffline(createReservationAction(null, data))),
    );
  }

  if (state?.ok) {
    return (
      <div
        role="status"
        className="border-copper-400 bg-charcoal-900 rounded-sm border-t-2 p-6 sm:p-8"
      >
        <h2 className="text-3xl">
          Solicitação recebida — aguarde a confirmação
        </h2>
        <p className="text-cream-300 mt-4">
          A mesa ainda não está confirmada. A casa vai analisar e entrar em
          contato pelo telefone informado.
        </p>
        <p className="mt-4 text-xl font-bold">Código {state.code}</p>
      </div>
    );
  }

  const invalid = (name: string) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const input = (name: keyof typeof values) => ({
    id: name,
    name,
    value: values[name],
    onChange: (event: { target: { value: string } }) =>
      set(name, event.target.value),
    ...invalid(name),
  });

  return (
    <form
      ref={form}
      method="post"
      noValidate
      onSubmit={submit}
      className="grid gap-6"
    >
      <Hydrated>
        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="date" label="Data" error={errors.date}>
            <Input
              {...input("date")}
              type="date"
              min={minDate}
              max={maxDate}
              onChange={(e) =>
                setValues((v) => ({ ...v, date: e.target.value, time: "" }))
              }
            />
          </Field>
          <Field id="partySize" label="Pessoas" error={errors.partySize}>
            <Input
              {...input("partySize")}
              type="number"
              inputMode="numeric"
              min={1}
            />
          </Field>
        </div>
        {party > maxPartySize ? (
          <p role="status" className="border-copper-400 border-l-4 pl-4">
            Para grupos com mais de {maxPartySize} pessoas, ligue para {phone}.
          </p>
        ) : null}

        <fieldset
          className="grid gap-2"
          aria-describedby={errors.time ? "time-error" : undefined}
        >
          <legend className="mb-2 font-semibold">Horário</legend>
          {!values.date ? (
            <p className="text-cream-300">
              Escolha a data para ver os horários.
            </p>
          ) : null}
          {values.date && !loaded && !slotsFailed ? (
            <p className="text-cream-300">Carregando horários…</p>
          ) : null}
          {values.date && !loaded && slotsFailed ? (
            <div role="alert" className="flex flex-wrap items-center gap-3">
              <p>Não foi possível carregar os horários.</p>
              <Button
                variant="secondary"
                onClick={() => {
                  setSlotsFailed(false);
                  setAttempt((n) => n + 1);
                }}
              >
                Tentar de novo
              </Button>
            </div>
          ) : null}
          {values.date && loaded?.length === 0 ? (
            <p className="text-cream-300">
              Não há horários nesse dia. Escolha outra data.
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {loaded?.map((slot) => {
              const full = slot.remaining < Math.max(party, 1);
              return (
                <label
                  key={slot.time}
                  className="border-copper-600 has-checked:border-ember-500 has-checked:bg-charcoal-800 flex min-h-12 cursor-pointer items-center gap-2 rounded-sm border px-3 has-disabled:cursor-not-allowed has-disabled:opacity-60"
                >
                  <input
                    type="radio"
                    name="time"
                    value={slot.time}
                    checked={values.time === slot.time}
                    disabled={full}
                    onChange={() => set("time", slot.time)}
                    className="accent-ember-500"
                  />
                  <span className="font-bold">{slot.time}</span>
                  <span className="text-cream-300 text-sm">
                    {full ? "sem vagas" : `${slot.remaining} vagas`}
                  </span>
                </label>
              );
            })}
          </div>
          {errors.time ? (
            <p id="time-error" className="text-copper-300">
              {errors.time}
            </p>
          ) : null}
        </fieldset>

        <fieldset className="grid gap-2">
          <legend className="mb-2 font-semibold">Modalidade</legend>
          <div className="flex flex-wrap gap-x-6">
            {MODALITIES.map(([value, label]) => (
              <label key={value} className="flex min-h-12 items-center gap-2">
                <input
                  type="radio"
                  name="modality"
                  value={value}
                  checked={values.modality === value}
                  onChange={() => set("modality", value)}
                  className="accent-ember-500"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        {values.modality === "RODIZIO" && plans.length > 0 ? (
          <Field
            id="rodizioPlanId"
            label="Qual rodízio?"
            error={errors.rodizioPlanId}
          >
            <Select {...input("rodizioPlanId")}>
              <option value="">Decido na hora</option>
              {plans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name}
                </option>
              ))}
            </Select>
          </Field>
        ) : null}

        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="name" label="Nome" error={errors.name}>
            <Input {...input("name")} autoComplete="name" maxLength={80} />
          </Field>
          <Field id="phone" label="Telefone" error={errors.phone}>
            <Input
              {...input("phone")}
              type="tel"
              autoComplete="tel"
              placeholder="(11) 98765-4321"
            />
          </Field>
        </div>
        <Field id="notes" label="Observações (opcional)" error={errors.notes}>
          <Textarea {...input("notes")} rows={3} maxLength={500} />
        </Field>

        {state && !state.ok ? (
          <p role="alert" className="border-ember-500 border-l-4 pl-4">
            {state.error}
          </p>
        ) : null}
        <Button type="submit" disabled={sending} className="justify-self-start">
          {sending ? "Enviando…" : "Solicitar reserva"}
        </Button>
      </Hydrated>
    </form>
  );
}

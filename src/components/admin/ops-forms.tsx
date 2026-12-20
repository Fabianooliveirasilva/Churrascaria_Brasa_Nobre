"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  saveDeliveryArea,
  saveOpeningHours,
  saveRodizioPlan,
  saveSettings,
} from "@/server/actions/admin";
import {
  AdminForm,
  AreaField,
  CheckField,
  SelectField,
  TextField,
  centsToInput,
  text,
} from "./form";

const WEEKDAYS = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];
const all = (data: FormData, name: string) => data.getAll(name).map(String);

/** Linhas que podem ser adicionadas e removidas, com chave estável. */
function useRows<T>(initial: T[]) {
  const next = useRef(initial.length);
  const [rows, setRows] = useState(() =>
    initial.map((value, key) => ({ key, value })),
  );
  return {
    rows,
    add: (value: T) => setRows((r) => [...r, { key: next.current++, value }]),
    remove: (key: number) => setRows((r) => r.filter((row) => row.key !== key)),
  };
}

function DayAndTime({
  weekday,
  startsAt,
  endsAt,
  n,
}: {
  weekday: number;
  startsAt: string;
  endsAt: string;
  n: number;
}) {
  return (
    <>
      <SelectField name="weekday" label={`Dia ${n}`} defaultValue={weekday}>
        {WEEKDAYS.map((name, value) => (
          <option key={name} value={value}>
            {name}
          </option>
        ))}
      </SelectField>
      <TextField
        name="startsAt"
        label={`Início ${n}`}
        type="time"
        defaultValue={startsAt}
      />
      <TextField
        name="endsAt"
        label={`Fim ${n}`}
        type="time"
        defaultValue={endsAt}
      />
    </>
  );
}

const readSlots = (data: FormData) => {
  const [days, starts, ends] = [
    all(data, "weekday"),
    all(data, "startsAt"),
    all(data, "endsAt"),
  ];
  return days.map((weekday, i) => ({
    weekday,
    startsAt: starts[i] ?? "",
    endsAt: ends[i] ?? "",
  }));
};

type Plan = {
  id: string;
  name: string;
  description: string;
  includes: string;
  conditions: string;
  sortOrder: number;
  active: boolean;
  prices: { label: string; priceCents: number }[];
  availability: { weekday: number; startsAt: string; endsAt: string }[];
};

export function PlanForm({ plan }: { plan?: Plan }) {
  const prices = useRows(plan?.prices ?? [{ label: "", priceCents: 0 }]);
  const slots = useRows(plan?.availability ?? []);
  return (
    <AdminForm
      label={plan ? `Editar ${plan.name}` : "Novo plano"}
      action={saveRodizioPlan}
      toValue={(data) => {
        const [labels, values] = [all(data, "label"), all(data, "price")];
        return {
          id: plan?.id,
          name: text(data, "name"),
          description: text(data, "description"),
          includes: text(data, "includes"),
          conditions: text(data, "conditions"),
          sortOrder: text(data, "sortOrder"),
          active: data.has("active"),
          prices: labels.map((label, i) => ({ label, price: values[i] ?? "" })),
          availability: readSlots(data),
        };
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="name" label="Nome" defaultValue={plan?.name} />
        <TextField
          name="sortOrder"
          label="Ordem"
          inputMode="numeric"
          defaultValue={plan?.sortOrder ?? 0}
        />
      </div>
      <AreaField
        name="description"
        label="Descrição"
        defaultValue={plan?.description}
      />
      <AreaField
        name="includes"
        label="Itens incluídos"
        defaultValue={plan?.includes}
      />
      <AreaField
        name="conditions"
        label="Condições"
        defaultValue={plan?.conditions}
      />
      <fieldset className="grid gap-3">
        <legend className="mb-2 font-semibold">Preços por pessoa</legend>
        {prices.rows.map((row, i) => (
          <div
            key={row.key}
            className="grid items-end gap-3 sm:grid-cols-[2fr_1fr_auto]"
          >
            <TextField
              name="label"
              label={`Categoria de cliente ${i + 1}`}
              defaultValue={row.value.label}
            />
            <TextField
              name="price"
              label={`Preço ${i + 1} (R$)`}
              inputMode="decimal"
              defaultValue={
                row.value.priceCents ? centsToInput(row.value.priceCents) : ""
              }
            />
            <Button
              variant="secondary"
              onClick={() => prices.remove(row.key)}
              aria-label={`Remover preço ${i + 1}`}
            >
              Remover
            </Button>
          </div>
        ))}
        <Button
          variant="secondary"
          className="justify-self-start"
          onClick={() => prices.add({ label: "", priceCents: 0 })}
        >
          Adicionar preço
        </Button>
      </fieldset>
      <fieldset className="grid gap-3">
        <legend className="mb-2 font-semibold">Dias e horários</legend>
        {slots.rows.length === 0 ? (
          <p className="text-cream-300 text-sm">
            Sem horários, o plano não pode ser escolhido na reserva.
          </p>
        ) : null}
        {slots.rows.map((row, i) => (
          <div
            key={row.key}
            className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]"
          >
            <DayAndTime {...row.value} n={i + 1} />
            <Button
              variant="secondary"
              onClick={() => slots.remove(row.key)}
              aria-label={`Remover horário ${i + 1}`}
            >
              Remover
            </Button>
          </div>
        ))}
        <Button
          variant="secondary"
          className="justify-self-start"
          onClick={() =>
            slots.add({ weekday: 2, startsAt: "11:30", endsAt: "15:00" })
          }
        >
          Adicionar horário
        </Button>
      </fieldset>
      <CheckField
        name="active"
        label="Ativo no site"
        defaultChecked={plan?.active ?? true}
      />
    </AdminForm>
  );
}

export function HoursForm({
  shifts,
}: {
  shifts: { weekday: number; opensAt: string; closesAt: string }[];
}) {
  const rows = useRows(shifts);
  return (
    <AdminForm
      label="Horários de funcionamento"
      action={saveOpeningHours}
      toValue={(data) =>
        readSlots(data).map((s) => ({
          weekday: s.weekday,
          opensAt: s.startsAt,
          closesAt: s.endsAt,
        }))
      }
    >
      {rows.rows.length === 0 ? (
        <p>Sem turnos, a casa aparece como fechada todos os dias.</p>
      ) : null}
      {rows.rows.map((row, i) => (
        <div
          key={row.key}
          className="border-charcoal-700 grid items-end gap-3 border-b pb-3 sm:grid-cols-[1fr_1fr_1fr_auto]"
        >
          <DayAndTime
            weekday={row.value.weekday}
            startsAt={row.value.opensAt}
            endsAt={row.value.closesAt}
            n={i + 1}
          />
          <Button
            variant="secondary"
            onClick={() => rows.remove(row.key)}
            aria-label={`Remover turno ${i + 1}`}
          >
            Remover
          </Button>
        </div>
      ))}
      <Button
        variant="secondary"
        className="justify-self-start"
        onClick={() =>
          rows.add({ weekday: 1, opensAt: "11:30", closesAt: "15:00" })
        }
      >
        Adicionar turno
      </Button>
    </AdminForm>
  );
}

export function AreaForm({
  area,
}: {
  area?: {
    id: string;
    name: string;
    feeCents: number;
    estimatedMinutes: number;
    active: boolean;
  };
}) {
  return (
    <AdminForm
      label={area ? `Editar ${area.name}` : "Novo bairro"}
      action={saveDeliveryArea}
      resetOnSuccess={!area}
      toValue={(data) => ({
        id: area?.id,
        name: text(data, "name"),
        fee: text(data, "fee"),
        estimatedMinutes: text(data, "estimatedMinutes"),
        active: data.has("active"),
      })}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField name="name" label="Bairro" defaultValue={area?.name} />
        <TextField
          name="fee"
          label="Taxa (R$)"
          inputMode="decimal"
          defaultValue={area ? centsToInput(area.feeCents) : ""}
        />
        <TextField
          name="estimatedMinutes"
          label="Prazo (min)"
          inputMode="numeric"
          defaultValue={area?.estimatedMinutes}
        />
      </div>
      <CheckField
        name="active"
        label="Atende este bairro"
        defaultChecked={area?.active ?? true}
      />
    </AdminForm>
  );
}

type Settings = {
  name: string;
  phone: string;
  address: string;
  mapUrl: string | null;
  instagram: string | null;
  isDemo: boolean;
  reservationSlotMinutes: number;
  reservationCapacityPerSlot: number;
  reservationMaxPartySize: number;
  reservationMaxDaysAhead: number;
  reservationMinLeadMinutes: number;
  reservationLastSlotBeforeCloseMinutes: number;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  pickupPrepMinutes: number;
  orderMinTotalCents: number;
};

const NUMBERS = [
  ["reservationCapacityPerSlot", "Vagas por horário"],
  ["reservationSlotMinutes", "Intervalo entre horários (min)"],
  ["reservationMaxPartySize", "Máximo de pessoas por reserva"],
  ["reservationMaxDaysAhead", "Antecedência máxima (dias)"],
  ["reservationMinLeadMinutes", "Antecedência mínima (min)"],
  [
    "reservationLastSlotBeforeCloseMinutes",
    "Última reserva antes de fechar (min)",
  ],
  ["pickupPrepMinutes", "Preparo para retirada (min)"],
] as const;

export function SettingsForm({ settings }: { settings: Settings }) {
  return (
    <AdminForm
      label="Configurações da casa"
      action={saveSettings}
      toValue={(data) => ({
        ...Object.fromEntries(
          [
            "name",
            "phone",
            "address",
            "mapUrl",
            "instagram",
            "orderMinTotal",
            ...NUMBERS.map(([n]) => n),
          ].map((n) => [n, text(data, n)]),
        ),
        isDemo: data.has("isDemo"),
        pickupEnabled: data.has("pickupEnabled"),
        deliveryEnabled: data.has("deliveryEnabled"),
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          name="name"
          label="Nome da casa"
          defaultValue={settings.name}
        />
        <TextField
          name="phone"
          label="Telefone"
          defaultValue={settings.phone}
        />
        <TextField
          name="address"
          label="Endereço"
          defaultValue={settings.address}
        />
        <TextField
          name="mapUrl"
          label="Link do mapa (https)"
          type="url"
          defaultValue={settings.mapUrl ?? ""}
        />
        <TextField
          name="instagram"
          label="Instagram"
          defaultValue={settings.instagram ?? ""}
        />
        <TextField
          name="orderMinTotal"
          label="Pedido mínimo (R$)"
          inputMode="decimal"
          defaultValue={centsToInput(settings.orderMinTotalCents)}
        />
        {NUMBERS.map(([name, label]) => (
          <TextField
            key={name}
            name={name}
            label={label}
            inputMode="numeric"
            defaultValue={settings[name]}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-6">
        <CheckField
          name="pickupEnabled"
          label="Aceita retirada"
          defaultChecked={settings.pickupEnabled}
        />
        <CheckField
          name="deliveryEnabled"
          label="Aceita delivery"
          defaultChecked={settings.deliveryEnabled}
        />
        <CheckField
          name="isDemo"
          label="Mostrar aviso de demonstração"
          defaultChecked={settings.isDemo}
        />
      </div>
    </AdminForm>
  );
}

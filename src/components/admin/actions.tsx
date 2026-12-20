"use client";

import { orOffline } from "@/lib/offline";
import { useRouter } from "next/navigation";
import { Hydrated } from "@/components/ui/Hydrated";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import type { ReservationStatus } from "@/domain/reservations";
import {
  changeOrderStatus,
  changeReservationStatus,
  setServiceEnabled,
} from "@/server/actions/admin";
import type { OrderStatus } from "@/domain/orders";
import { loginAction, logoutAction } from "@/server/actions/auth";
import type { ActionResult } from "@/server/actions/result";

function useAction() {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const run = (action: () => Promise<ActionResult>) =>
    start(async () => {
      const result = await orOffline(action());
      setError(result.ok ? undefined : result.error);
    });
  return { pending, error, run };
}

export function ReservationButtons({
  id,
  options,
}: {
  id: string;
  options: { status: ReservationStatus; label: string }[];
}) {
  const { pending, error, run } = useAction();
  return (
    <div className="flex flex-wrap items-center gap-3">
      {options.map((option, i) => (
        <Button
          key={option.status}
          variant={i === 0 ? "primary" : "secondary"}
          disabled={pending}
          onClick={() => run(() => changeReservationStatus(id, option.status))}
        >
          {option.label}
        </Button>
      ))}
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}

export function OrderButtons({
  id,
  options,
}: {
  id: string;
  options: { status: OrderStatus; label: string }[];
}) {
  const { pending, error, run } = useAction();
  return (
    <div className="flex flex-wrap items-center gap-3">
      {options.map((option) => (
        <Button
          key={option.status}
          variant={option.status === "CANCELLED" ? "secondary" : "primary"}
          disabled={pending}
          onClick={() => run(() => changeOrderStatus(id, option.status))}
        >
          {option.label}
        </Button>
      ))}
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}

export function ServiceToggle({
  service,
  label,
  enabled,
}: {
  service: "pickup" | "delivery";
  label: string;
  enabled: boolean;
}) {
  const { pending, error, run } = useAction();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="min-w-40">
        {label}: <strong>{enabled ? "ligado" : "desligado"}</strong>
      </p>
      <Button
        variant="secondary"
        disabled={pending}
        onClick={() => run(() => setServiceEnabled(service, !enabled))}
      >
        {enabled
          ? `Desligar ${label.toLowerCase()}`
          : `Ligar ${label.toLowerCase()}`}
      </Button>
      {error ? <p role="alert">{error}</p> : null}
    </div>
  );
}

export function LogoutButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Button
      variant="secondary"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await logoutAction();
          router.replace("/admin/login");
          router.refresh();
        })
      }
    >
      Sair
    </Button>
  );
}

export function LoginForm() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <form
      method="post"
      noValidate
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget));
        setError(undefined);
        start(async () => {
          const result = await orOffline(loginAction(data));
          if (result.ok) router.replace("/admin");
          else setError(result.error);
        });
      }}
    >
      <Hydrated>
        <Field id="email" label="E-mail">
          <Input id="email" name="email" type="email" autoComplete="username" />
        </Field>
        <Field id="password" label="Senha">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
          />
        </Field>
        {error ? (
          <p role="alert" className="border-ember-500 border-l-4 pl-4">
            {error}
          </p>
        ) : null}
        <Button type="submit" disabled={pending}>
          {pending ? "Entrando…" : "Entrar"}
        </Button>
      </Hydrated>
    </form>
  );
}

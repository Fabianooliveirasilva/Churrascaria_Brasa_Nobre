"use client";

import { orOffline } from "@/lib/offline";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import { Button, LinkButton } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Field";
import { Hydrated } from "@/components/ui/Hydrated";
import { formatBRL } from "@/domain/money";
import { createOrderAction, previewCartAction } from "@/server/actions/orders";
import type { getOrderingStatus } from "@/server/services/orders";
import { useCart } from "./cart/store";

type Status = Awaited<ReturnType<typeof getOrderingStatus>>;
type Preview = NonNullable<Awaited<ReturnType<typeof previewCartAction>>>;

export function Checkout({ status }: { status: Status }) {
  const cart = useCart();
  const router = useRouter();
  const [preview, setPreview] = useState<Preview | null>(null);
  const [failure, setFailure] = useState<"offline" | "rejected" | null>(null);
  const [version, setVersion] = useState(0);
  const [type, setType] = useState<"PICKUP" | "DELIVERY" | null>(null);
  const [areaId, setAreaId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!cart.ready) return;
    let current = true;
    previewCartAction(cart.items).then(
      (next) => {
        if (!current) return;
        setPreview(next);
        setFailure(next ? null : "rejected");
      },
      () => current && setFailure("offline"),
    );
    return () => {
      current = false;
    };
  }, [cart.items, cart.ready, version]);

  if (sent)
    return <p role="status">Pedido enviado. Abrindo o acompanhamento…</p>;
  if (cart.ready && cart.items.length === 0) {
    return (
      <div className="grid justify-items-start gap-4">
        <p>Seu carrinho está vazio.</p>
        <LinkButton href="/cardapio">Ver cardápio</LinkButton>
      </div>
    );
  }
  if (failure === "rejected") {
    return (
      <div role="alert" className="grid justify-items-start gap-4">
        <p>
          Este carrinho não pode ser enviado pelo site. Para pedidos muito
          grandes, ligue para a casa.
        </p>
        <Button onClick={cart.clear}>Esvaziar carrinho</Button>
      </div>
    );
  }
  if (!preview && failure === "offline") {
    return (
      <div role="alert" className="grid justify-items-start gap-4">
        <p>Não foi possível carregar o carrinho. Confira a internet.</p>
        <Button
          onClick={() => {
            setFailure(null);
            setVersion((v) => v + 1);
          }}
        >
          Tentar de novo
        </Button>
      </div>
    );
  }
  if (!preview) return <p>Carregando seu carrinho…</p>;

  const pickupOk = status.pickup.enabled && status.pickup.times.length > 0;
  const deliveryOk =
    status.delivery.enabled &&
    status.delivery.open &&
    status.delivery.areas.length > 0;
  const area =
    type === "DELIVERY"
      ? status.delivery.areas.find((a) => a.id === areaId)
      : undefined;
  const total = preview.subtotalCents + (area?.feeCents ?? 0);
  const belowMinimum = preview.subtotalCents < status.minTotalCents;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (name: string) => String(data.get(name) ?? "");
    setError(undefined);
    setErrors({});
    start(async () => {
      const result = await orOffline(
        createOrderAction({
          type,
          items: cart.items,
          name: get("name"),
          phone: get("phone"),
          paymentMethod: data.get("paymentMethod") ?? undefined,
          notes: get("notes"),
          pickupTime: get("pickupTime"),
          deliveryAreaId: get("deliveryAreaId"),
          address: {
            street: get("street"),
            number: get("number"),
            complement: get("complement"),
            reference: get("reference"),
          },
        }),
      );
      if (result.ok && result.token) {
        setSent(true);
        cart.clear();
        router.push(`/pedido/${result.token}`);
        return;
      }
      setError(result.error);
      setErrors(result.fieldErrors ?? {});
      setVersion((v) => v + 1);
      router.refresh();
    });
  }

  const field = (key: string, name: string = key) => ({
    id: name,
    name,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${name}-error` : undefined,
  });
  const radio = (
    name: string,
    value: string,
    label: string,
    extra: {
      checked?: boolean;
      disabled?: boolean;
      onChange?: () => void;
    } = {},
  ) => (
    <label className="flex min-h-12 items-center gap-2 has-disabled:opacity-60">
      <input
        type="radio"
        name={name}
        value={value}
        className="accent-ember-500"
        {...extra}
      />
      {label}
    </label>
  );

  return (
    <div className="grid gap-10">
      <section aria-labelledby="itens" className="grid gap-3">
        <h2 id="itens" className="text-2xl">
          Itens
        </h2>
        {preview.unavailable.map((item) => (
          <div
            key={item.productId}
            role="alert"
            className="border-ember-500 flex flex-wrap items-center gap-3 border-l-4 pl-4"
          >
            <p>{item.name} não está disponível agora.</p>
            <Button
              variant="secondary"
              aria-label={`Remover ${item.name}`}
              onClick={() => cart.setQuantity(item.productId, 0)}
            >
              Remover
            </Button>
          </div>
        ))}
        <ul className="grid gap-3">
          {preview.lines.map((line) => (
            <li
              key={line.productId}
              className="border-charcoal-700 flex flex-wrap items-center gap-x-4 gap-y-2 border-b pb-3"
            >
              <p className="min-w-40 flex-1">
                {line.name}
                {line.portionGrams ? (
                  <span className="text-cream-300 text-sm">
                    {" "}
                    (porção de {line.portionGrams} g)
                  </span>
                ) : null}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  className="w-12 px-0"
                  aria-label={`Diminuir ${line.name}`}
                  onClick={() =>
                    cart.setQuantity(line.productId, line.quantity - 1)
                  }
                >
                  −
                </Button>
                <span className="w-8 text-center">{line.quantity}</span>
                <Button
                  variant="secondary"
                  className="w-12 px-0"
                  aria-label={`Aumentar ${line.name}`}
                  onClick={() =>
                    cart.setQuantity(line.productId, line.quantity + 1)
                  }
                >
                  +
                </Button>
              </div>
              <p className="font-display text-copper-400 ml-auto w-28 text-right text-xl">
                {formatBRL(line.lineTotalCents)}
              </p>
            </li>
          ))}
        </ul>
        <p data-testid="subtotal" className="text-right">
          Subtotal: <strong>{formatBRL(preview.subtotalCents)}</strong>
        </p>
        {belowMinimum ? (
          <p role="status">
            O pedido mínimo é de {formatBRL(status.minTotalCents)}.
          </p>
        ) : null}
      </section>

      <form method="post" noValidate onSubmit={submit} className="grid gap-6">
        <Hydrated>
          <fieldset>
            <legend className="font-display mb-2 text-2xl">Como receber</legend>
            <div className="flex flex-wrap gap-x-6">
              {radio("type", "PICKUP", "Retirar no balcão", {
                checked: type === "PICKUP",
                disabled: !pickupOk,
                onChange: () => setType("PICKUP"),
              })}
              {radio("type", "DELIVERY", "Receber em casa", {
                checked: type === "DELIVERY",
                disabled: !deliveryOk,
                onChange: () => setType("DELIVERY"),
              })}
            </div>
            {!status.pickup.enabled ? (
              <p>A retirada está pausada no momento.</p>
            ) : null}
            {status.pickup.enabled && !pickupOk ? (
              <p>Não há mais horários de retirada hoje.</p>
            ) : null}
            {!status.delivery.enabled ? (
              <p>O delivery está pausado no momento.</p>
            ) : null}
            {status.delivery.enabled && !status.delivery.open ? (
              <p>Delivery abre {status.delivery.nextOpening ?? "em breve"}.</p>
            ) : null}
            {errors.type ? (
              <p className="text-copper-300">{errors.type}</p>
            ) : null}
          </fieldset>

          {type === "PICKUP" ? (
            <Field
              id="pickupTime"
              label="Horário de retirada"
              error={errors.pickupTime}
            >
              <Select {...field("pickupTime")}>
                <option value="">Escolha</option>
                {status.pickup.times.map((time) => (
                  <option key={time}>{time}</option>
                ))}
              </Select>
            </Field>
          ) : null}

          {type === "DELIVERY" ? (
            <div className="grid gap-4">
              <Field
                id="deliveryAreaId"
                label="Bairro"
                error={errors.deliveryAreaId}
              >
                <Select
                  {...field("deliveryAreaId")}
                  value={areaId}
                  onChange={(e) => setAreaId(e.target.value)}
                >
                  <option value="">Escolha</option>
                  {status.delivery.areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {`${a.name} — ${formatBRL(a.feeCents).replace("\u00a0", " ")}, cerca de ${a.estimatedMinutes} min`}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="grid gap-4 sm:grid-cols-[3fr_1fr]">
                <Field id="street" label="Rua" error={errors["address.street"]}>
                  <Input
                    {...field("address.street", "street")}
                    autoComplete="address-line1"
                  />
                </Field>
                <Field
                  id="number"
                  label="Número"
                  error={errors["address.number"]}
                >
                  <Input {...field("address.number", "number")} />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="complement" label="Complemento (opcional)">
                  <Input
                    {...field("complement")}
                    autoComplete="address-line2"
                  />
                </Field>
                <Field id="reference" label="Ponto de referência (opcional)">
                  <Input {...field("reference")} />
                </Field>
              </div>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="name" label="Nome" error={errors.name}>
              <Input {...field("name")} autoComplete="name" />
            </Field>
            <Field id="phone" label="Telefone" error={errors.phone}>
              <Input {...field("phone")} type="tel" autoComplete="tel" />
            </Field>
          </div>
          <Field id="notes" label="Observações (opcional)" error={errors.notes}>
            <Textarea {...field("notes")} rows={2} maxLength={300} />
          </Field>

          {type ? (
            <fieldset>
              <legend className="font-display mb-2 text-2xl">Pagamento</legend>
              <p className="text-cream-300 text-sm">
                DEMONSTRAÇÃO — nenhum valor será cobrado.
              </p>
              <div className="flex flex-wrap gap-x-6">
                {radio("paymentMethod", "PIX", "Pix (simulado)")}
                {radio(
                  "paymentMethod",
                  "CARD_ONLINE",
                  "Cartão online (simulado)",
                )}
                {type === "PICKUP"
                  ? radio("paymentMethod", "PAY_ON_PICKUP", "Pagar na retirada")
                  : radio(
                      "paymentMethod",
                      "PAY_ON_DELIVERY",
                      "Pagar na entrega",
                    )}
              </div>
              {errors.paymentMethod ? (
                <p className="text-copper-300">{errors.paymentMethod}</p>
              ) : null}
            </fieldset>
          ) : null}

          <div className="border-charcoal-700 grid gap-1 border-t pt-4 text-right">
            {area ? <p>Taxa de entrega: {formatBRL(area.feeCents)}</p> : null}
            <p data-testid="total" className="text-2xl">
              Total:{" "}
              <strong className="text-copper-400">{formatBRL(total)}</strong>
            </p>
          </div>
          {error ? (
            <p role="alert" className="border-ember-500 border-l-4 pl-4">
              {error}
            </p>
          ) : null}
          <Button
            type="submit"
            className="justify-self-end"
            disabled={
              pending ||
              preview.unavailable.length > 0 ||
              (!pickupOk && !deliveryOk)
            }
          >
            {pending ? "Enviando…" : "Enviar pedido"}
          </Button>
        </Hydrated>
      </form>
    </div>
  );
}

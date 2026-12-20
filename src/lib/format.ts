import { TZ } from "@/domain/time";

const clock = new Intl.DateTimeFormat("pt-BR", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
});

export const formatTime = (instant: Date) => clock.format(instant);

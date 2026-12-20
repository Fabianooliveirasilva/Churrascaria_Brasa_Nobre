import { randomInt } from "node:crypto";

// Sem caracteres ambíguos (O, I, 0, 1) para ler ao telefone.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const newCode = () =>
  Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join(
    "",
  );

export const OFFLINE: {
  ok: false;
  error: string;
  fieldErrors?: undefined;
  token?: undefined;
} = {
  ok: false,
  error: "Sem conexão com o servidor. Confira a internet e tente de novo.",
};

/** Uma Server Action que não chega ao servidor vira um erro na tela, sem perder o formulário. */
export const orOffline = <T>(action: Promise<T>): Promise<T | typeof OFFLINE> =>
  action.catch(() => OFFLINE);

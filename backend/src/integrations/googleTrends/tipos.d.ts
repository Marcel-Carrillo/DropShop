declare module 'google-trends-api' {
  interface OpcionesInteresPorTiempo {
    keyword: string;
    geo?: string;
  }

  function interestOverTime(opciones: OpcionesInteresPorTiempo): Promise<string>;

  const googleTrends: { interestOverTime: typeof interestOverTime };
  export default googleTrends;
}

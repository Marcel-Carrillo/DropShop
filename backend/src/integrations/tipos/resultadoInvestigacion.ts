/**
 * Forma común que devuelven los clientes de investigación (Meta Ad Library,
 * TikTok Creative Center, Google Trends) para que servicioProductScout pueda
 * persistirlos como SenalInvestigacion sin conocer los detalles de cada API.
 * A diferencia de ClienteProveedor, estos tres NO comparten una interfaz de
 * cliente (docs/integrations-standards.md, design.md decisión 1) — solo
 * comparten esta forma de salida.
 */
export interface ResultadoInvestigacion {
  cargaUtil: unknown;
}

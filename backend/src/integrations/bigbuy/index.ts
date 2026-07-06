import { ClienteProveedor, ProductoProveedorCandidato } from '../tipos/clienteProveedor';
import { ExternalApiAuthError, ExternalApiRateLimitError, ExternalApiUnavailableError } from '../errores';
import { conBackoff } from '../backoff';

const BASE_URL = 'https://api.bigbuy.eu';

interface ProductoBigBuyCrudo {
  id: number;
  sku: string;
  name?: string;
  wholesalePrice?: number;
  taxRate?: number;
  stock?: number;
}

/**
 * Cliente de solo lectura para el catálogo de BigBuy (docs/integrations-standards.md §1).
 * NOTA: la forma exacta de la respuesta debe confirmarse contra la API real/sandbox
 * en la Tarea 10 (Verificación Real/Sandbox de API Externa) antes de dar este
 * cliente por definitivo — el mapeo de campos de abajo es la mejor aproximación
 * a la documentación pública de BigBuy, no una respuesta verificada.
 */
export function crearClienteBigBuy(apiKey: string): ClienteProveedor {
  return {
    nombreProveedor: 'bigbuy',
    async buscarProductos(termino: string): Promise<ProductoProveedorCandidato[]> {
      const respuesta = await conBackoff(
        () => hacerPeticion(apiKey, termino),
        (error) => error instanceof ExternalApiRateLimitError,
      );

      return respuesta.map((producto) => ({
        nombreProveedor: 'bigbuy',
        refProveedor: producto.sku ?? String(producto.id),
        precioCoste: producto.wholesalePrice ?? 0,
        tasaIva: producto.taxRate ?? 0,
        estadoStock: (producto.stock ?? 0) > 0 ? 'en_stock' : 'sin_stock',
        obtenidoEn: new Date(),
      }));
    },
  };
}

async function hacerPeticion(apiKey: string, termino: string): Promise<ProductoBigBuyCrudo[]> {
  let respuesta: Response;

  try {
    respuesta = await fetch(`${BASE_URL}/rest/catalog/products.json?search=${encodeURIComponent(termino)}`, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
      },
    });
  } catch (error) {
    throw new ExternalApiUnavailableError('bigbuy', error);
  }

  if (respuesta.status === 429) {
    throw new ExternalApiRateLimitError('bigbuy');
  }

  if (respuesta.status === 401 || respuesta.status === 403) {
    throw new ExternalApiAuthError('bigbuy');
  }

  if (!respuesta.ok) {
    throw new ExternalApiUnavailableError('bigbuy', `status ${respuesta.status}`);
  }

  return (await respuesta.json()) as ProductoBigBuyCrudo[];
}

export interface ProductoProveedorCandidato {
  nombreProveedor: string;
  refProveedor: string;
  precioCoste: number;
  tasaIva: number;
  estadoStock: string;
  obtenidoEn: Date;
}

/**
 * Contrato compartido por todos los clientes de catálogo de proveedor
 * (BigBuy y, en el futuro, Spocket/InnovaGoods/Alibaba Group/Zentrada/DP).
 * servicioProductScout depende únicamente de esta interfaz, nunca de un
 * proveedor concreto (ver openspec/changes/product-scout/design.md, decisión 4).
 */
export interface ClienteProveedor {
  nombreProveedor: string;
  buscarProductos(termino: string): Promise<ProductoProveedorCandidato[]>;
}

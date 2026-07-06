import 'dotenv/config';
import express from 'express';
import { prisma } from './prismaClient';
import { crearRepositorioCandidatoProducto } from './repositories/repositorioCandidatoProducto';
import { crearRepositorioSenalInvestigacion } from './repositories/repositorioSenalInvestigacion';
import { crearRepositorioProductoProveedor } from './repositories/repositorioProductoProveedor';
import { crearServicioProductScout } from './services/servicioProductScout';
import { crearCandidatosProductoRoutes } from './routes/candidatosProductoRoutes';
import { crearClienteMetaAdLibrary } from './integrations/metaAdLibrary';
import { crearClienteTikTokCreativeCenter } from './integrations/tiktokCreativeCenter';
import { crearClienteGoogleTrends } from './integrations/googleTrends';
import { crearClienteBigBuy } from './integrations/bigbuy';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(express.json());

const repositorioCandidatoProducto = crearRepositorioCandidatoProducto(prisma);
const repositorioSenalInvestigacion = crearRepositorioSenalInvestigacion(prisma);
const repositorioProductoProveedor = crearRepositorioProductoProveedor(prisma);

const clienteMetaAdLibrary = crearClienteMetaAdLibrary(process.env.META_AD_LIBRARY_API_TOKEN ?? '');
const clienteTikTok = crearClienteTikTokCreativeCenter(process.env.TIKTOK_CREATIVE_CENTER_API_KEY ?? '');
const clienteGoogleTrends = crearClienteGoogleTrends();
const clienteBigBuy = crearClienteBigBuy(process.env.BIGBUY_API_KEY ?? '');

const servicioProductScout = crearServicioProductScout({
  repositorioCandidatoProducto,
  repositorioSenalInvestigacion,
  repositorioProductoProveedor,
  fuentesInvestigacion: [
    { fuente: 'meta_ad_library', buscar: (termino) => clienteMetaAdLibrary.buscarAnuncios(termino) },
    { fuente: 'tiktok_creative_center', buscar: (termino) => clienteTikTok.buscarTendencias(termino) },
    { fuente: 'google_trends', buscar: (termino) => clienteGoogleTrends.consultarInteres(termino) },
  ],
  // Único proveedor con acceso confirmado en este cambio (ver docs/integrations-standards.md §1.1).
  clientesProveedorActivos: [clienteBigBuy],
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/admin', crearCandidatosProductoRoutes(repositorioCandidatoProducto, servicioProductScout));

app.listen(PORT, () => {
  console.log(`API de admin de DropShop escuchando en el puerto ${PORT}`);
});

export { app };

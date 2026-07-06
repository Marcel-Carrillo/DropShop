import { Router } from 'express';
import { crearCandidatosProductoController } from '../controllers/candidatosProductoController';
import { RepositorioCandidatoProducto } from '../repositories/repositorioCandidatoProducto';
import { ServicioProductScout } from '../services/servicioProductScout';

export function crearCandidatosProductoRoutes(
  repositorioCandidatoProducto: RepositorioCandidatoProducto,
  servicioProductScout: ServicioProductScout,
) {
  const router = Router();
  const controller = crearCandidatosProductoController(repositorioCandidatoProducto, servicioProductScout);

  router.get('/candidatos-producto', (req, res, next) => {
    controller.listar(req, res).catch(next);
  });

  router.get('/candidatos-producto/:id', (req, res, next) => {
    controller.obtener(req, res).catch(next);
  });

  router.post('/candidatos-producto/:id/aprobar', (req, res, next) => {
    controller.aprobar(req, res).catch(next);
  });

  return router;
}

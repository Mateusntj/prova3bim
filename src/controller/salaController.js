import { Router } from 'express';
import { getAuthentication } from '../utils/jwt.js';

import * as salaRepo from '../repository/salaRepository.js';
import * as salaPermissaoRepo from '../repository/salaPermissaoRepository.js';

const endpoints = Router();
const autenticador = getAuthentication();


endpoints.post('/sala', autenticador, async (req, resp) => {
  try {
    let usuarioLogadoId = req.user.id;
    let nomeSala = req.body.nome;

    let salaId = await salaRepo.inserirSala(nomeSala, usuarioLogadoId);
    await salaPermissaoRepo.inserirPermissao(salaId, usuarioLogadoId, true);

    resp.send({ salaId: salaId });
  }
  catch (err) {
    resp.status(400).send({ erro: err.message });
  }
});

endpoints.get('/sala', autenticador, async (req, resp) => {
  try {
    let salas = await salaRepo.listarTodasSalas();
    resp.send(salas);
  }
  catch (err) {
    resp.status(400).send({ erro: err.message });
  }
});

endpoints.get('/sala/:id', autenticador, async (req, resp) => {
  try {
    let salaId = req.params.id;
    let sala = await salaRepo.buscarSalaPorId(salaId);
    if (!sala) {
      resp.status(404).send({ erro: 'Sala não encontrada' });
      return;
    }
    resp.send(sala);
  }
  catch (err) {
    resp.status(400).send({ erro: err.message });
  }
});


export default endpoints;

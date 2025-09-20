import { Router } from 'express';
import { getAuthentication } from '../utils/jwt.js';

import * as salaPermissaoRepo from '../repository/salaPermissaoRepository.js';
import * as salaRepo from '../repository/salaRepository.js';

const endpoints = Router();
const autenticador = getAuthentication();


endpoints.post('/sala/:sala/entrar', autenticador, async (req, resp) => {
  try {
    let usuarioLogadoId = req.user.id;
    let salaId = req.params.sala;

    await salaPermissaoRepo.inserirPermissao(salaId, usuarioLogadoId, false);

    resp.send({ mensagem: 'Solicitação de entrada enviada' });
  }
  catch (err) {
    resp.status(400).send({ erro: err.message });
  }
});


endpoints.post('/sala/:sala/aprovar/:usuario', autenticador, async (req, resp) => {
  try {
    let usuarioLogadoId = req.user.id;
    let salaId = req.params.sala;
    let usuarioId = req.params.usuario;

    let criador = await salaPermissaoRepo.verificarCriadorSala(salaId, usuarioLogadoId);
    if (!criador) {
      resp.status(403).send({ erro: 'Apenas o criador da sala pode aprovar usuários' });
      return;
    }

    let aprovado = await salaPermissaoRepo.aprovarPermissao(salaId, usuarioId);
    if (!aprovado) {
      resp.status(404).send({ erro: 'Permissão não encontrada' });
      return;
    }

    resp.send({ mensagem: 'Usuário aprovado' });
  }
  catch (err) {
    resp.status(400).send({ erro: err.message });
  }
});



export default endpoints;
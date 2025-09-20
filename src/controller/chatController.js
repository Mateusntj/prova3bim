import { Router } from 'express';
import { getAuthentication } from '../utils/jwt.js';

import * as salaPermissaoRepo from '../repository/salaPermissaoRepository.js';
import * as chatRepo from '../repository/chatRepository.js';

const endpoints = Router();
const autenticador = getAuthentication();


endpoints.post('/chat/:sala', autenticador, async (req, resp) => {
  try {
    let usuarioLogadoId = req.user.id;
    let salaId = req.params.sala;
    let mensagem = req.body.mensagem;

    let permissao = await salaPermissaoRepo.verificarPermissaoSala(salaId, usuarioLogadoId);
    if (!permissao) {
      resp.status(403).send({ erro: 'Usuário não tem permissão para enviar mensagens nesta sala' });
      return;
    }

    let mensagemId = await chatRepo.inserirMensagem(usuarioLogadoId, salaId, mensagem);

    resp.send({ mensagemId: mensagemId });
  }
  catch (err) {
    resp.status(400).send({ erro: err.message });
  }
});


endpoints.get('/chat/:sala', autenticador, async (req, resp) => {
  try {
    let usuarioLogadoId = req.user.id;
    let salaId = req.params.sala;

    let permissao = await salaPermissaoRepo.verificarPermissaoSala(salaId, usuarioLogadoId);
    if (!permissao) {
      resp.status(403).send({ erro: 'Usuário não tem permissão para visualizar mensagens nesta sala' });
      return;
    }

    let mensagens = await chatRepo.listarMensagensPorSala(salaId);

    resp.send(mensagens);
  }
  catch (err) {
    resp.status(400).send({ erro: err.message });
  }
});


export default endpoints;
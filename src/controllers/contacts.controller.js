'use strict';

const model = require('../models/contacts.model');
const HttpError = require('../utils/HttpError');

function contactNotFound(id) {
  return new HttpError(404, `Contact with id ${id} not found`);
}

async function list(req, res) {
  const contacts = await model.findAll({ group: req.query.group });
  res.status(200).json({ count: contacts.length, data: contacts });
}

async function getOne(req, res) {
  const contact = await model.findById(req.params.id);
  if (!contact) {
    throw contactNotFound(req.params.id);
  }
  res.status(200).json({ data: contact });
}

async function create(req, res) {
  const contact = await model.create(req.body);
  res.set('Location', `${req.baseUrl}/${contact.id}`);
  res.status(201).json({ data: contact });
}

async function replace(req, res) {
  const contact = await model.replace(req.params.id, req.body);
  if (!contact) {
    throw contactNotFound(req.params.id);
  }
  res.status(200).json({ data: contact });
}

async function update(req, res) {
  const contact = await model.update(req.params.id, req.body);
  if (!contact) {
    throw contactNotFound(req.params.id);
  }
  res.status(200).json({ data: contact });
}

async function remove(req, res) {
  const deleted = await model.remove(req.params.id);
  if (!deleted) {
    throw contactNotFound(req.params.id);
  }
  res.status(204).end();
}

module.exports = { list, getOne, create, replace, update, remove };

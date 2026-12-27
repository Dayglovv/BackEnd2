'use strict';

const express = require('express');
const controller = require('../controllers/contacts.controller');
const validateBody = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');

const router = express.Router();

router
  .route('/')
  .get(controller.list)
  .post(validateBody({ partial: false }), controller.create)
  .all(methodNotAllowed(['GET', 'POST']));

router
  .route('/:id')
  .get(controller.getOne)
  .put(validateBody({ partial: false }), controller.replace)
  .patch(validateBody({ partial: true }), controller.update)
  .delete(controller.remove)
  .all(methodNotAllowed(['GET', 'PUT', 'PATCH', 'DELETE']));

module.exports = router;

'use strict';

const contactsModel = require('../models/contacts.model');
const HttpError = require('../utils/HttpError');

const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function validateBody({ partial }) {
  return (req, res, next) => {
    const errors = isPlainObject(req.body)
      ? contactsModel.validate(req.body, { partial })
      : ['request body must be a JSON object'];

    if (errors.length > 0) {
      return next(new HttpError(400, 'Validation failed', errors));
    }
    next();
  };
}

module.exports = validateBody;

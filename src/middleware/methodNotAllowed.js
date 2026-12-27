'use strict';

const HttpError = require('../utils/HttpError');

function methodNotAllowed(allowedMethods) {
  return (req, res, next) => {
    res.set('Allow', allowedMethods.join(', '));
    next(new HttpError(405, `Method ${req.method} is not allowed for this path`));
  };
}

module.exports = methodNotAllowed;

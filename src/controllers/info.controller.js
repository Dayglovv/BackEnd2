'use strict';

const config = require('../config');

const endpoints = [
  'GET /',
  `GET ${config.basePath}`,
  `GET ${config.basePath}/:id`,
  `POST ${config.basePath}`,
  `PUT ${config.basePath}/:id`,
  `PATCH ${config.basePath}/:id`,
  `DELETE ${config.basePath}/:id`,
];

function getInfo(req, res) {
  res.status(200).json({
    data: {
      fullName: config.student.fullName,
      group: config.student.group,
      variant: config.student.variant,
      resource: config.resource,
      endpoints,
    },
  });
}

module.exports = { getInfo };

'use strict';

const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'contacts.json');
const FIELDS = ['name', 'email', 'phone', 'group'];
const GROUPS = ['family', 'friends', 'work'];

const isNonEmptyString = (value) => typeof value === 'string' && value.trim() !== '';

const rules = {
  name: (value) => (isNonEmptyString(value) ? null : 'name must be a non-empty string'),
  email: (value) =>
    typeof value === 'string' && value.includes('@') ? null : 'email must be a string containing "@"',
  phone: (value) => (isNonEmptyString(value) ? null : 'phone must be a non-empty string'),
  group: (value) => (GROUPS.includes(value) ? null : `group must be one of: ${GROUPS.join(', ')}`),
};

let queue = Promise.resolve();

function runExclusive(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

async function writeAll(contacts) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, `${JSON.stringify(contacts, null, 2)}\n`, 'utf8');
  await fs.rename(tempFile, DATA_FILE);
}

async function readAll() {
  try {
    return JSON.parse(await fs.readFile(DATA_FILE, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') {
      await writeAll([]);
      return [];
    }
    throw error;
  }
}

function validate(body, { partial }) {
  const errors = [];
  for (const field of FIELDS) {
    if (!Object.hasOwn(body, field)) {
      if (!partial) {
        errors.push(`${field} is required`);
      }
      continue;
    }
    const message = rules[field](body[field]);
    if (message) {
      errors.push(message);
    }
  }
  return errors;
}

function pickFields(body) {
  const result = {};
  for (const field of FIELDS) {
    if (Object.hasOwn(body, field)) {
      result[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
    }
  }
  return result;
}

async function findAll({ group } = {}) {
  const contacts = await readAll();
  if (group === undefined) {
    return contacts;
  }
  const wanted = String(group).toLowerCase();
  return contacts.filter((contact) => String(contact.group).toLowerCase() === wanted);
}

async function findById(id) {
  const contacts = await readAll();
  return contacts.find((contact) => contact.id === id) ?? null;
}

async function create(body) {
  const now = new Date().toISOString();
  const contact = { id: crypto.randomUUID(), ...pickFields(body), createdAt: now, updatedAt: now };
  await runExclusive(async () => {
    const contacts = await readAll();
    contacts.push(contact);
    await writeAll(contacts);
  });
  return contact;
}

function modify(id, buildNext) {
  return runExclusive(async () => {
    const contacts = await readAll();
    const index = contacts.findIndex((contact) => contact.id === id);
    if (index === -1) {
      return null;
    }
    const next = buildNext(contacts[index]);
    contacts[index] = next;
    await writeAll(contacts);
    return next;
  });
}

const replace = (id, body) =>
  modify(id, (current) => ({
    id: current.id,
    ...pickFields(body),
    createdAt: current.createdAt,
    updatedAt: new Date().toISOString(),
  }));

const update = (id, body) =>
  modify(id, (current) => ({
    ...current,
    ...pickFields(body),
    updatedAt: new Date().toISOString(),
  }));

function remove(id) {
  return runExclusive(async () => {
    const contacts = await readAll();
    const index = contacts.findIndex((contact) => contact.id === id);
    if (index === -1) {
      return false;
    }
    contacts.splice(index, 1);
    await writeAll(contacts);
    return true;
  });
}

module.exports = { validate, findAll, findById, create, replace, update, remove };

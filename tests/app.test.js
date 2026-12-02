const assert = require('node:assert/strict');
const test = require('node:test');
const http = require('node:http');
const vm = require('node:vm');

const app = require('../server');
const events = require('../backend/events');

function request(server, method, path, body) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request({
      method,
      path,
      port: server.address().port,
      hostname: '127.0.0.1',
      headers: payload ? {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      } : {}
    }, (res) => {
      let data = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => resolve({
        status: res.statusCode,
        body: data ? JSON.parse(data) : null
      }));
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

let server;
let originalEvents;

test.beforeEach(async () => {
  originalEvents = events.slice();
  server = app.listen(0);
});

test.afterEach(async () => {
  events.splice(0, events.length, ...originalEvents);
  await new Promise((resolve) => server.close(resolve));
});

test('GET /api/events returns the current event list', async () => {
  const response = await request(server, 'GET', '/api/events');

  assert.equal(response.status, 200);
  assert.deepEqual(response.body, originalEvents);
});

test('POST /api/events creates and returns an event', async () => {
  const response = await request(server, 'POST', '/api/events', {
    title: 'Study group',
    detail: 'Library room 2',
    date: '2026-12-01'
  });

  assert.equal(response.status, 201);
  assert.equal(response.body.title, 'Study group');
  assert.equal(response.body.detail, 'Library room 2');
  assert.equal(events.length, originalEvents.length + 1);
});

test('POST /api/events rejects an event without a title', async () => {
  const response = await request(server, 'POST', '/api/events', { detail: 'Missing title' });

  assert.equal(response.status, 400);
  assert.match(response.body.error, /title is required/i);
});

test('DELETE /api/events/:eventId removes an existing event', async () => {
  const id = originalEvents[0].id;
  const response = await request(server, 'DELETE', '/api/events/' + id);

  assert.equal(response.status, 200);
  assert.equal(response.body.id, id);
  assert.equal(events.some((event) => event.id === id), false);
});

test('DELETE /api/events/:eventId returns 404 for an unknown event', async () => {
  const response = await request(server, 'DELETE', '/api/events/999999');

  assert.equal(response.status, 404);
  assert.match(response.body.error, /not found/i);
});

function loadVueController(httpClient, confirmResult) {
  const source = require('node:fs').readFileSync(__dirname + '/../app.js', 'utf8');
  let options;

  function FakeVue(config) {
    options = config;
  }

  vm.runInNewContext(source, {
    Vue: FakeVue,
    confirm: () => confirmResult,
    console: { log: () => {} }
  });

  const controller = {
    event: { title: '', detail: '', date: '' },
    events: [],
    $http: httpClient,
    $set(key, value) { this[key] = value; }
  };
  Object.keys(options.methods).forEach((name) => {
    controller[name] = options.methods[name];
  });
  return { controller, ready: options.ready };
}

function successfulRequest(body, context) {
  return {
    success(callback) {
      callback.call(context, body);
      return this;
    },
    error() { return this; }
  };
}

test('Vue controller fetches, adds, and clears events', () => {
  const client = {
    get() { return successfulRequest([{ id: 1, title: 'Existing' }], client.context); },
    post() { return successfulRequest({}, client.context); }
  };
  const { controller, ready } = loadVueController(client, true);
  client.context = controller;

  ready.call(controller);
  assert.equal(controller.events.length, 1);

  controller.event = { title: ' New event ', detail: ' Details ', date: '2026-12-02' };
  controller.addEvent();
  assert.equal(controller.events[1].title, 'New event');
  assert.equal(controller.event.title, '');
  assert.equal(controller.event.detail, '');
  assert.equal(controller.event.date, '');
});

test('Vue controller ignores blank titles and can delete an event', () => {
  const client = {
    post() { throw new Error('blank titles should not be posted'); },
    delete() { return successfulRequest({}, client.context); }
  };
  const { controller } = loadVueController(client, true);
  client.context = controller;
  controller.events = [{ id: 4, title: 'Remove me' }];
  controller.event = { title: '   ', detail: '', date: '' };
  controller.addEvent();
  assert.equal(controller.events.length, 1);

  controller.deleteEvent(4);
  assert.equal(controller.events.length, 0);
});
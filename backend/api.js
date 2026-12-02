var events = require('./events.js');

exports.events = function (req, res) {
  res.json(events);
};

exports.event = function (req, res) {
  var eventId = Number(req.params.eventId);
  var index = events.findIndex(function (event) {
    return event.id === eventId;
  });

  if (req.method === 'POST') {
    var newEvent = {
      id: Date.now(),
      title: String(req.body.title || '').trim(),
      detail: String(req.body.detail || '').trim(),
      date: req.body.date || ''
    };

    if (!newEvent.title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    events.push(newEvent);
    return res.status(201).json(newEvent);
  }

  if (index === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }

  if (req.method === 'DELETE') {
    var removed = events.splice(index, 1)[0];
    return res.json(removed);
  }

  res.json(events[index]);
};

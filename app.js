new Vue({
  el: '#events',

  data: {
    event: { title: '', detail: '', date: '' },
    events: []
  },

  ready: function () {
    this.fetchEvents();
  },

  methods: {

    fetchEvents: function () {
      var events = [];
      this.$http.get('/api/events')
        .success(function (events) {
          this.$set('events', events);
          console.log(events);
        })
        .error(function (err) {
          console.log(err);
        });
    },

    addEvent: function () {
      if (this.event.title.trim()) {
        var newEvent = {
          id: Date.now(),
          title: this.event.title.trim(),
          detail: this.event.detail.trim(),
          date: this.event.date
        };

        this.$http.post('/api/events', newEvent)
          .success(function (res) {
            this.events.push(newEvent);
            this.event = { title: '', detail: '', date: '' };
            console.log('Event added!');
          })
          .error(function (err) {
            console.log(err);
          });
      }
    },

    deleteEvent: function (id) {
      if (confirm('Are you sure you want to delete this event?')) {        
        this.$http.delete('/api/events/' + id)
          .success(function (res) {
            console.log(res);
            var index = this.events.findIndex(function (event) {
              return event.id === id;
            });
            if (index !== -1) {
              this.events.splice(index, 1);
            }
          })
          .error(function (err) {
            console.log(err);
          });
      }
    }
  }
});

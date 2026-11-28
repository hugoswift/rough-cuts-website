/* Rough Cuts: builds the dates list, the main sign-up button and the "Next jam" line
   from the list of nights in nights.js. Nothing in here needs changing month to month.
   Times are worked out in UK time, whatever the visitor's own time zone.
   Without JavaScript, the page keeps the dates written into index.html. */
(function () {
  'use strict';

  var nights = window.ROUGH_CUTS_NIGHTS;
  if (!nights || !nights.length) return;

  var SIGNUP_CLOSES = '19:00'; /* forms close when doors open */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December'];
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var LONG_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var ARROW = '<svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M2 10h15M11 4l6 6-6 6"></path></svg>';

  /* Today's date and time in the UK, as "2027-01-28" and "18:45". */
  function ukNow() {
    var parts = {};
    try {
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
      return { date: parts.year + '-' + parts.month + '-' + parts.day, time: parts.hour + ':' + parts.minute };
    } catch (e) {
      var d = new Date();
      function two(n) { return (n < 10 ? '0' : '') + n; }
      return { date: d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()), time: two(d.getHours()) + ':' + two(d.getMinutes()) };
    }
  }

  function parts(iso) {
    var b = iso.split('-');
    var d = new Date(Date.UTC(+b[0], +b[1] - 1, +b[2]));
    return { year: +b[0], day: +b[2], month: +b[1] - 1, weekday: d.getUTCDay() };
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function shortMonth(m) { return MONTHS[m].slice(0, 3); }

  var now = ukNow();

  /* Give each night its number and its state. */
  var count = 0;
  var list = nights.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (n) {
    var item = { n: n, p: parts(n.date), no: null, state: 'soon' };
    if (!n.paused) { count += 1; item.no = count; }
    var gone = n.date < now.date;
    var today = n.date === now.date;
    var formOpen = !!n.signup && !n.full && (n.date > now.date || (today && now.time < SIGNUP_CLOSES));
    if (n.paused) item.state = 'paused';
    else if (n.moved) item.state = 'moved';
    else if (gone) item.state = 'past';
    else if (today) item.state = 'tonight';
    else if (n.full) item.state = 'full';
    else if (n.signup) item.state = 'open';
    item.formOpen = formOpen;
    item.gone = gone;
    return item;
  });

  function numberText(item) {
    return item.no ? 'No. ' + (item.no < 10 ? '0' : '') + item.no : '&nbsp;';
  }

  function ctaLink(url) {
    return '<a class="cta" href="' + esc(url) + '">Sign up to play' + ARROW + '</a>';
  }

  function row(item, noteText, act) {
    var p = item.p;
    var dateText = p.day + ' ' + shortMonth(p.month);
    var crossed = item.state === 'paused' || item.state === 'moved';
    return '<div class="row">' +
      '<span class="n-no"' + (item.no ? '' : ' aria-hidden="true"') + '>' + numberText(item) + '</span>' +
      '<span class="n-date"><span class="n-day">' + DAYS[p.weekday] + '</span> ' + (crossed ? '<s>' + dateText + '</s>' : dateText) + '</span>' +
      '<span class="n-where">The Talleyrand<span>Levenshulme</span></span>' +
      '<span class="n-note">' + (noteText ? esc(noteText) : '') + '</span>' +
      '<span class="n-act">' + act + '</span>' +
      '</div>';
  }

  /* ---------- Upcoming dates ---------- */

  var upcoming = document.querySelector('.dates .nights:not(.nights-past)');
  if (upcoming) {
    var html = '';
    var lastYear = null;
    list.forEach(function (item) {
      if (item.gone) return;
      var n = item.n;
      var act, note = n.note || '', cls = item.state;
      if (item.state === 'paused') {
        act = '<span class="tag tag-paused">' + esc(n.paused) + '</span>';
      } else if (item.state === 'moved') {
        act = '<span class="tag tag-paused">' + esc(n.moved) + '</span>';
        cls = 'paused';
      } else if (item.state === 'tonight') {
        act = item.formOpen ? ctaLink(n.signup) : '<span class="tag tag-tonight"><span class="rec" aria-hidden="true"></span>Tonight, 7pm</span>';
        note = note || (item.formOpen ? 'Tonight. Sign-ups close at 7pm, then it’s an open floor.' : 'On now. Open floor: come to play, listen or both.');
      } else if (item.state === 'full') {
        act = '<span class="tag tag-full">Sign-ups full</span>';
        note = note || 'The first 90 minutes are booked. Come anyway: after that it’s an open floor.';
      } else if (item.state === 'open') {
        act = ctaLink(n.signup);
        note = note || 'Sign up to play the first 90 minutes. Open floor after, so come to play, listen or both.';
      } else {
        act = '<span class="tag tag-soon">Sign-ups open nearer the night</span>';
      }
      if (item.p.year !== lastYear) {
        html += '<li class="yr" aria-hidden="true"><span>' + item.p.year + '</span></li>';
        lastYear = item.p.year;
      }
      html += '<li class="night is-' + cls + '">' + row(item, note, act) + '</li>';
    });
    upcoming.innerHTML = html;
  }

  /* ---------- Recent nights: placeholders until a write-up is added ---------- */

  var past = document.querySelector('.dates .nights-past');
  if (past) {
    var written = {};
    Array.prototype.forEach.call(past.querySelectorAll('[data-date]'), function (el) {
      written[el.getAttribute('data-date')] = true;
    });
    var waiting = list.filter(function (item) {
      return item.state === 'past' && !written[item.n.date];
    }).reverse();
    if (waiting.length) {
      var firstYr = past.querySelector('.yr span');
      var topYear = firstYr ? +firstYr.textContent : null;
      var add = '';
      var yr = null;
      waiting.forEach(function (item) {
        if (item.p.year !== yr) {
          add += '<li class="yr" aria-hidden="true"><span>' + item.p.year + '</span></li>';
          yr = item.p.year;
        }
        add += '<li class="night is-past" data-date="' + item.n.date + '">' +
          row(item, 'Line-up and photos coming soon.', '<span class="tag tag-soon">Rewind coming soon</span>') + '</li>';
      });
      /* Don't repeat the year heading if the newest write-up is from the same year. */
      if (firstYr && yr === topYear) firstYr.parentNode.parentNode.removeChild(firstYr.parentNode);
      past.insertAdjacentHTML('afterbegin', add);
    }
  }

  /* ---------- Main sign-up button and "Next jam" line ---------- */

  var open = null, next = null;
  list.forEach(function (item) {
    if (!open && item.formOpen && !item.gone) open = item;
    if (!next && !item.gone && item.state !== 'paused' && item.state !== 'moved') next = item;
  });

  function longDate(item) {
    return LONG_DAYS[item.p.weekday] + ' ' + item.p.day + ' ' + MONTHS[item.p.month];
  }

  var signup = document.querySelector('.intro .signup');
  if (signup) {
    if (open) {
      var forWhen = open.n.date === now.date ? 'For tonight' : 'For ' + longDate(open);
      signup.innerHTML = ctaLink(open.n.signup) +
        '<p class="cta-note">' + forWhen + '. Signing up gets you a spot in the first 90 minutes. After that it’s an open floor: join in when you’re ready, or stay and listen.</p>';
    } else {
      signup.innerHTML = '<p class="soon">Sign-ups open soon.</p>';
    }
  }

  var status = document.querySelector('.foot .status');
  if (status) {
    status.textContent = next
      ? 'Next jam: ' + (next.n.date === now.date ? 'tonight, 7pm' : longDate(next))
      : 'Next jam: date coming soon';
  }
})();

/* מחבר את הנתונים שב-site-data.js אל העמוד. אין צורך לערוך את הקובץ הזה. */
(function () {
  'use strict';

  var data = window.SITE || {};

  function text(value) {
    return typeof value === 'string' ? value.trim() : '';
  }

  function all(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  }

  function el(tag, className, content) {
    var node = document.createElement(tag);
    if (className) { node.className = className; }
    if (content) { node.textContent = content; }
    return node;
  }

  /* ---------- תמונת הפתיח ---------- */
  var heroImage = text(data.heroImage);
  if (heroImage) {
    var probe = new Image();
    probe.onload = function () {
      all('[data-hero]').forEach(function (hero) {
        hero.style.setProperty('--hero-image', 'url("' + heroImage.replace(/"/g, '%22') + '")');
        hero.classList.add('hero--photo');
      });
    };
    probe.src = heroImage;
  }

  /* ---------- קובץ הקול הקורא ---------- */
  var callPdf = text(data.callPdf);
  if (callPdf) {
    all('[data-call-pdf]').forEach(function (link) {
      link.href = callPdf;
      link.hidden = false;
    });
  }

  /* ---------- דוברים ומציגים ---------- */
  var showSpeakers = data.showSpeakers === true;
  var speakers = (Array.isArray(data.speakers) ? data.speakers : []).filter(function (s) {
    return s && (text(s.role) || text(s.name));
  });
  var presenters = (Array.isArray(data.presenters) ? data.presenters : []).filter(function (p) {
    return p && text(p.name);
  });
  var speakersOn = showSpeakers && speakers.length > 0;
  var presentersOn = presenters.length > 0;

  if (speakersOn) {
    all('[data-speakers]').forEach(function (list) {
      list.textContent = '';
      speakers.forEach(function (s) {
        var item = el('li', 'speaker');
        var photo = el('div', 'speaker__photo');
        if (text(s.photo)) {
          var img = el('img');
          img.src = text(s.photo);
          img.alt = text(s.name);
          img.loading = 'lazy';
          photo.appendChild(img);
        } else {
          photo.setAttribute('aria-hidden', 'true');
        }
        item.appendChild(photo);
        if (text(s.role)) { item.appendChild(el('p', 'speaker__role', text(s.role))); }
        if (text(s.name)) {
          item.appendChild(el('p', 'speaker__name', text(s.name)));
        } else {
          item.appendChild(el('p', 'speaker__name speaker__name--soon', 'השם יפורסם בהמשך'));
        }
        list.appendChild(item);
      });
    });
    all('[data-speakers-block]').forEach(function (block) { block.hidden = false; });
  }

  if (presentersOn) {
    all('[data-presenters]').forEach(function (host) {
      var list = el('ul', 'talks');
      presenters.forEach(function (p) {
        var item = el('li', 'talk');
        var who = el('div', 'talk__who');
        who.appendChild(el('strong', 'talk__name', text(p.name)));
        if (text(p.affiliation)) { who.appendChild(el('span', 'talk__affiliation', text(p.affiliation))); }
        item.appendChild(who);
        item.appendChild(el('p', 'talk__title', text(p.title)));
        if (text(p.sector)) { item.appendChild(el('span', 'talk__sector', text(p.sector))); }
        list.appendChild(item);
      });
      host.textContent = '';
      host.appendChild(list);
    });
    all('[data-presenters-block]').forEach(function (block) { block.hidden = false; });
  }

  if (speakersOn || presentersOn) {
    all('[data-speakers-section]').forEach(function (section) { section.hidden = false; });
    all('[data-speakers-nav]').forEach(function (item) { item.hidden = false; });
    all('[data-speakers-nav-label]').forEach(function (label) {
      label.textContent = speakersOn ? 'דוברים' : 'מציגים';
    });
  }

  /* ---------- מפה וניווט ---------- */
  var mapQuery = text(data.mapQuery);
  if (mapQuery) {
    var q = encodeURIComponent(mapQuery);
    all('[data-waze-link]').forEach(function (link) {
      link.href = 'https://waze.com/ul?q=' + q + '&navigate=yes';
    });
    all('[data-gmaps-link]').forEach(function (link) {
      link.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    });
    all('[data-map-frame]').forEach(function (frame) {
      var src = 'https://www.google.com/maps?q=' + q + '&hl=he&z=17&output=embed';
      if (frame.getAttribute('src') !== src) { frame.src = src; }
    });
  }

  /* ---------- חניה ---------- */
  var parkingNote = text(data.parkingNote);
  if (parkingNote) {
    all('[data-parking-note]').forEach(function (note) { note.textContent = parkingNote; });
  }

  /* ---------- יצירת קשר ---------- */
  var contactEmail = text(data.contactEmail);
  var contactPhone = text(data.contactPhone);
  var formEndpoint = text(data.contactFormEndpoint);

  if (contactEmail) {
    all('[data-contact-email]').forEach(function (link) {
      link.href = 'mailto:' + contactEmail;
      link.textContent = contactEmail;
    });
    all('[data-contact-email-line]').forEach(function (line) { line.hidden = false; });
  }
  if (contactPhone) {
    all('[data-contact-phone]').forEach(function (link) {
      link.href = 'tel:' + contactPhone.replace(/[^+\d]/g, '');
      link.textContent = contactPhone;
    });
    all('[data-contact-phone-line]').forEach(function (line) { line.hidden = false; });
  }

  all('[data-contact-form]').forEach(function (form) {
    var status = form.querySelector('[data-contact-status]');
    var submit = form.querySelector('[data-contact-submit]');

    function say(message, isError) {
      if (!status) { return; }
      status.textContent = message;
      status.classList.toggle('form__status--error', !!isError);
    }

    all('[data-contact-form] input, [data-contact-form] textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true' && field.checkValidity()) {
          field.removeAttribute('aria-invalid');
        }
      });
    });

    if (!formEndpoint && contactEmail && submit) {
      submit.textContent = 'המשך לשליחה בדוא״ל';
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      /* מסמנים כל שדה שגוי ומציינים בהודעה אילו שדות יש לתקן */
      var invalid = [];
      ['name', 'email', 'subject', 'message'].forEach(function (key) {
        var field = form.elements[key];
        if (field.checkValidity()) {
          field.removeAttribute('aria-invalid');
        } else {
          field.setAttribute('aria-invalid', 'true');
          invalid.push(field);
        }
      });
      if (invalid.length) {
        var names = invalid.map(function (field) {
          var label = form.querySelector('label[for="' + field.id + '"]');
          var name = label ? label.textContent.trim() : field.name;
          return field.value.trim() && field.type === 'email' ? name + ' (הכתובת אינה תקינה)' : name;
        });
        say('יש למלא או לתקן: ' + names.join(', ') + '.', true);
        invalid[0].focus();
        return;
      }

      var values = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        subject: form.elements.subject.value.trim(),
        message: form.elements.message.value.trim()
      };

      if (formEndpoint) {
        if (submit) { submit.disabled = true; }
        say('שולח…', false);
        fetch(formEndpoint, {
          method: 'POST',
          headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify(values)
        }).then(function (response) {
          if (!response.ok) { throw new Error('status ' + response.status); }
          form.reset();
          say('ההודעה נשלחה. נחזור אליך בהקדם.', false);
        }).catch(function () {
          say('ההודעה לא נשלחה. אפשר לנסות שוב' + (contactEmail ? ', או לכתוב אל ' + contactEmail : '') + '.', true);
        }).then(function () {
          if (submit) { submit.disabled = false; }
        });
        return;
      }

      if (contactEmail) {
        var body = values.message + '\n\n' + values.name + '\n' + values.email;
        window.location.href = 'mailto:' + contactEmail +
          '?subject=' + encodeURIComponent(values.subject) +
          '&body=' + encodeURIComponent(body);
        say('ההודעה נפתחה בתוכנת הדוא״ל שלך. כדי לסיים, שולחים אותה משם.', false);
        return;
      }

      say('עדיין לא הוגדרה כתובת לקבלת פניות (contactEmail בקובץ site-data.js).', true);
    });
  });
})();

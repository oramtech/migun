/*
  טופס ההרשמה וטופס הגשת התקציר.
  שולח את הנתונים אל כתובת ה-Web app שב-site-data.js (registrationEndpoint / abstractsEndpoint),
  ומשם הם נכתבים ל-Google Sheets.
  אין צורך לערוך את הקובץ הזה.
*/
(function () {
  'use strict';

  var data = window.SITE || {};

  function text(value) {
    return typeof value === 'string' ? value.trim() : '';
  }

  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  /* לכל טופס כתובת משלו: כל אחד נכתב לגיליון אחר */
  var ENDPOINTS = {
    registration: text(data.registrationEndpoint),
    abstract: text(data.abstractsEndpoint)
  };
  var contactEmail = text(data.contactEmail);
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* כתובת הדוא"ל של הכנס בהודעות שבדף */
  all('[data-contact-email]').forEach(function (link) {
    if (!contactEmail) { return; }
    link.href = 'mailto:' + contactEmail;
    link.textContent = contactEmail;
  });

  function countWords(value) {
    var trimmed = String(value || '').trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }

  all('form[data-form]').forEach(function (form) {
    var kind = form.getAttribute('data-form');
    var endpoint = Object.prototype.hasOwnProperty.call(ENDPOINTS, kind) ? ENDPOINTS[kind] : '';
    var host = form.closest('[data-form-host]') || form.parentNode;
    var offline = host.querySelector('[data-form-offline]');
    var done = host.querySelector('[data-form-done]');
    var status = form.querySelector('[data-form-status]');
    var submit = form.querySelector('[data-form-submit]');
    var submitLabel = submit ? submit.textContent : '';
    var sending = false;

    /* עדיין לא חובר לגיליון: מציגים הודעה במקום הטופס */
    if (!endpoint) {
      form.hidden = true;
      if (offline) { offline.hidden = false; }
      return;
    }

    function fields() {
      return all('input[name], textarea[name], select[name]', form);
    }

    /* השדות שהגולש ממלא, בלי שדה המלכודת לרובוטים */
    function checkedFields() {
      return fields().filter(function (field) { return !field.closest('.form__trap'); });
    }

    function say(message, isError) {
      if (!status) { return; }
      status.textContent = message;
      status.classList.toggle('form__status--error', !!isError);
    }

    /* ---------- מונה מילים ---------- */
    function updateCounter(field) {
      var limit = parseInt(field.getAttribute('data-word-limit'), 10);
      var counter = form.querySelector('[data-word-count-for="' + field.name + '"]');
      if (!limit || !counter) { return; }
      var words = countWords(field.value);
      counter.textContent = words + ' מתוך ' + limit + ' מילים';
      counter.classList.toggle('wordcount--over', words > limit);
    }

    all('[data-word-limit]', form).forEach(function (field) {
      field.addEventListener('input', function () { updateCounter(field); });
      updateCounter(field);
    });

    /* ---------- בדיקת השדות ---------- */
    function problemWith(field) {
      var value = field.value.trim();
      if (!value) {
        return field.required ? 'שדה חובה.' : '';
      }
      if (field.type === 'email' && !EMAIL_PATTERN.test(value)) {
        return 'כתובת הדוא״ל אינה תקינה.';
      }
      var limit = parseInt(field.getAttribute('data-word-limit'), 10);
      if (limit) {
        var words = countWords(value);
        if (words > limit) {
          return 'התקציר ארוך מ-' + limit + ' מילים (כרגע ' + words + '). יש לקצר אותו.';
        }
      }
      return '';
    }

    function errorNodeFor(field) {
      var id = field.id + '-error';
      var node = document.getElementById(id);
      if (!node) {
        node = document.createElement('p');
        node.className = 'field__error';
        node.id = id;
        node.hidden = true;
        field.closest('.field').appendChild(node);
      }
      return node;
    }

    function showProblem(field, message) {
      var node = errorNodeFor(field);
      var describedBy = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (token) {
        return token && token !== node.id;
      });
      if (message) {
        node.textContent = message;
        node.hidden = false;
        field.setAttribute('aria-invalid', 'true');
        describedBy.push(node.id);
      } else {
        node.textContent = '';
        node.hidden = true;
        field.removeAttribute('aria-invalid');
      }
      if (describedBy.length) {
        field.setAttribute('aria-describedby', describedBy.join(' '));
      } else {
        field.removeAttribute('aria-describedby');
      }
    }

    checkedFields().forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.getAttribute('aria-invalid') === 'true' && !problemWith(field)) {
          showProblem(field, '');
        }
      });
    });

    function validate() {
      var firstInvalid = null;
      checkedFields().forEach(function (field) {
        var message = problemWith(field);
        showProblem(field, message);
        if (message && !firstInvalid) { firstInvalid = field; }
      });
      return firstInvalid;
    }

    /* ---------- שליחה ---------- */
    function showDone(values) {
      if (!done) {
        say('הטופס נשלח.', false);
        return;
      }
      all('[data-done-field]', done).forEach(function (node) {
        node.textContent = values[node.getAttribute('data-done-field')] || '';
      });
      form.hidden = true;
      done.hidden = false;
      var title = done.querySelector('[data-form-done-title]');
      if (title) { title.focus(); }
      done.scrollIntoView({ block: 'center' });
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (sending) { return; }

      var firstInvalid = validate();
      if (firstInvalid) {
        say('יש לתקן את השדות המסומנים.', true);
        firstInvalid.focus();
        return;
      }

      var values = { form: kind };
      fields().forEach(function (field) { values[field.name] = field.value.trim(); });

      sending = true;
      if (submit) {
        submit.disabled = true;
        submit.textContent = 'שולח…';
      }
      say('', false);

      /* בלי headers: הבקשה נשלחת כ-text/plain, וכך הדפדפן לא שולח בקשת preflight ש-Apps Script לא עונה עליה */
      fetch(endpoint, { method: 'POST', body: JSON.stringify(values) })
        .then(function (response) {
          if (!response.ok) { throw new Error('status ' + response.status); }
          return response.json();
        })
        .then(function (result) {
          if (result && result.ok) {
            showDone(values);
          } else {
            say((result && result.message) || 'הטופס לא נשמר. נסו שוב בעוד כמה דקות.', true);
          }
        })
        .catch(function () {
          say('השליחה נכשלה. בדקו את החיבור לאינטרנט ונסו שוב' +
            (contactEmail ? ', או כתבו אל ' + contactEmail : '') + '.', true);
        })
        .then(function () {
          sending = false;
          if (submit) {
            submit.disabled = false;
            submit.textContent = submitLabel;
          }
        });
    });

    /* ---------- טופס נוסף אחרי שליחה ---------- */
    if (done) {
      all('[data-form-again]', done).forEach(function (button) {
        button.addEventListener('click', function () {
          form.reset();
          checkedFields().forEach(function (field) { showProblem(field, ''); });
          all('[data-word-limit]', form).forEach(updateCounter);
          say('', false);
          done.hidden = true;
          form.hidden = false;
          var first = form.querySelector('input:not([tabindex="-1"]), textarea');
          if (first) { first.focus(); }
        });
      });
    }
  });
})();

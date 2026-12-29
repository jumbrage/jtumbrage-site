/* Minimal progressive enhancement for signup forms. Works without JS too. */
(function () {
  "use strict";
  var forms = document.querySelectorAll("form.signup");
  Array.prototype.forEach.call(forms, function (form) {
    form.addEventListener("submit", function (ev) {
      var status = form.querySelector(".form-status");
      var provider = form.getAttribute("data-provider");
      var kind = form.getAttribute("data-kind");

      // Collect checkbox groups (e.g. review platforms) into their hidden field.
      var collectors = {};
      Array.prototype.forEach.call(form.querySelectorAll("input[data-collect]"), function (cb) {
        var key = cb.getAttribute("data-collect");
        collectors[key] = collectors[key] || [];
        if (cb.checked) collectors[key].push(cb.value);
      });
      Object.keys(collectors).forEach(function (key) {
        var hidden = form.querySelector('input[type="hidden"][name="' + key + '"]');
        if (hidden) hidden.value = collectors[key].join(", ");
      });

      var say = function (msg, isError) {
        if (!status) return;
        status.textContent = msg;
        status.classList.toggle("is-error", !!isError);
      };
      var success =
        kind === "arc"
          ? "Thank you — your application is in. Please check your inbox to confirm your email."
          : "Thank you — please check your inbox to confirm, and the first chapter will follow.";

      if (provider === "mailto") {
        ev.preventDefault();
        var lines = [];
        Array.prototype.forEach.call(form.elements, function (el) {
          if (!el.name || el.type === "hidden" && !el.value || el.name === "ml-submit" || el.name === "anticsrf") return;
          if ((el.type === "checkbox") && !el.checked) return;
          if (el.getAttribute("data-collect")) return;
          var label = el.name.replace(/^fields\[(.*)\]$/, "$1");
          lines.push(label + ": " + (el.type === "checkbox" ? "yes" : el.value));
        });
        window.location.href = form.action + "&body=" + encodeURIComponent(lines.join("\n"));
        say("Your email app should open with the details filled in — just press send.");
        return;
      }

      if (provider === "mailerlite" && window.fetch) {
        ev.preventDefault();
        var btn = form.querySelector('button[type="submit"]');
        if (btn) btn.disabled = true;
        say("Sending…");
        fetch(form.action, { method: "POST", body: new FormData(form), mode: "cors" })
          .then(function (r) { return r.json().catch(function () { return { success: r.ok }; }); })
          .then(function (data) {
            if (data && data.success) {
              form.classList.add("is-done");
              say(success);
            } else {
              say("Something went wrong. Please check your email address and try again.", true);
              if (btn) btn.disabled = false;
            }
          })
          .catch(function () {
            // CORS/network: retry opaque so the signup still lands.
            fetch(form.action, { method: "POST", body: new FormData(form), mode: "no-cors" })
              .then(function () { form.classList.add("is-done"); say(success); })
              .catch(function () {
                say("We couldn't reach the sign-up service. Please try again in a moment.", true);
                if (btn) btn.disabled = false;
              });
          });
      }
    });
  });
})();

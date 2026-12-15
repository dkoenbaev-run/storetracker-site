// Shopify Sales Tracker uninstall page: one question ("why did you remove it?") sent to a Google Form.
//
// The answer is posted straight to the form's formResponse endpoint (no iframe), so the page stays light.
// Responses land in the form's Google Sheet; "Meta" carries the extension version and Chrome's language.
(function () {
  "use strict";

  // Google Form: https://docs.google.com/forms/d/e/<id>/formResponse and the entry.<n> ids of its
  // three questions. Empty = not configured yet: deploy_welcome.py does not publish this page.
  // Form "ТРЕКЕР ШОП" (connected 2026-12-03); entry ids read from its FB_PUBLIC_LOAD_DATA_.
  var FORM_ACTION = "https://docs.google.com/forms/d/e/1FAIpQLSfHPpF3Tjs4GXcZBZ63-MMfw1hj6GJnsRL5DJTN6-C1FWBnNQ/formResponse";
  var FIELDS = { reason: "entry.690977958", comment: "entry.98854104", meta: "entry.363333658" };
  // Chrome Web Store id; empty until the extension is published (the reinstall link stays hidden).
  var STORE_EXTENSION_ID = "glhjimiaiepfilbpdlblcbcahdjkbpdk";

  var params = new URLSearchParams(window.location.search);
  var version = (params.get("v") || "").slice(0, 20);
  var lang = (params.get("lang") || navigator.language || "en").slice(0, 20);

  var form = document.getElementById("bye-form");
  var send = document.getElementById("send");
  var error = document.getElementById("form-error");
  var thanks = document.getElementById("thanks");
  var comment = document.getElementById("comment");

  function chosenReason() {
    var checked = form.querySelector("input[name=reason]:checked");
    return checked ? checked.value : "";
  }

  // One click on a reason is the answer; the comment is optional.
  function updateButton() {
    send.disabled = !chosenReason();
  }

  function payload() {
    var body = new URLSearchParams();
    body.set(FIELDS.reason, chosenReason());
    body.set(FIELDS.comment, comment.value.trim());
    body.set(FIELDS.meta, "v=" + (version || "?") + "; lang=" + lang);
    return body;
  }

  function submit(event) {
    event.preventDefault();
    if (send.disabled) return;
    error.hidden = true;
    if (!FORM_ACTION || !FIELDS.reason || !FIELDS.comment || !FIELDS.meta) {
      console.error("[SalesTracker] uninstall form is not configured (FORM_ACTION or FIELDS is empty)");
      error.hidden = false;
      return;
    }
    send.disabled = true;
    // Google Forms sends no CORS headers: the response is opaque, only network errors are visible.
    fetch(FORM_ACTION, { method: "POST", mode: "no-cors", body: payload() })
      .then(function () {
        form.hidden = true;
        thanks.hidden = false;
        thanks.focus();
      })
      .catch(function (err) {
        console.error("[SalesTracker] uninstall form failed", err);
        error.hidden = false;
        send.disabled = false;
      });
  }

  if (/^[a-p]{32}$/.test(STORE_EXTENSION_ID)) {
    document.getElementById("reinstall").href =
      "https://chromewebstore.google.com/detail/" + STORE_EXTENSION_ID;
    document.getElementById("reinstall-wrap").hidden = false;
  }
  form.addEventListener("change", updateButton);
  form.addEventListener("submit", submit);
})();

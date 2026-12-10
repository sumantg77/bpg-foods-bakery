/* Green tick animation + success sound, like a UPI app.
   PaySuccess.prime()  - call once from a click, so the browser allows sound later
   PaySuccess.show({ amount, ref, onDone }) */
(function () {
  let ctx = null;

  function prime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctx) ctx = new AC();
      if (ctx.state === "suspended") ctx.resume();
    } catch (e) {}
  }

  function chime() {
    try {
      prime();
      if (!ctx) return;
      const t0 = ctx.currentTime + 0.03;
      [[880, 0], [1108.73, 0.13], [1318.51, 0.26]].forEach(([freq, dt]) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t0 + dt);
        gain.gain.exponentialRampToValueAtTime(0.35, t0 + dt + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.7);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t0 + dt);
        osc.stop(t0 + dt + 0.75);
      });
    } catch (e) {}
  }

  function show(opts) {
    opts = opts || {};
    const old = document.querySelector(".ps-overlay");
    if (old) old.remove();

    const el = document.createElement("div");
    el.className = "ps-overlay";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Payment received");
    el.innerHTML = `
      <div class="ps-card">
        <svg class="ps-svg" viewBox="0 0 120 120" aria-hidden="true">
          <circle class="ps-circle" cx="60" cy="60" r="54"></circle>
          <path class="ps-check" d="M36 62 L53 79 L85 43"></path>
        </svg>
        <h2>Payment received</h2>
        <p class="ps-amount"></p>
        <p class="ps-sub"></p>
        <button class="btn" type="button" id="ps-done">View my orders</button>
      </div>`;
    el.querySelector(".ps-amount").textContent =
      "\u20B9" + Number(opts.amount || 0).toFixed(2);
    el.querySelector(".ps-sub").textContent =
      (opts.ref ? "Order ref " + opts.ref + ". " : "") + "Thank you! Your order is confirmed.";
    document.body.appendChild(el);

    el.querySelector("#ps-done").addEventListener("click", () => {
      el.remove();
      if (typeof opts.onDone === "function") opts.onDone();
    });
    el.querySelector("#ps-done").focus();

    chime();
    try { if (navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch (e) {}
  }

  window.PaySuccess = { prime, show };
})();

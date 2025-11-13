document.getElementById('calculate-change').addEventListener('click', function () {
  // Get Values input and assign variable
  const receivedInput = document.getElementById('amount-received');
  const amountDueInput = document.getElementById('amount-due');

  // Round both values to nearest cent
  const amountReceived = Math.round(parseFloat(receivedInput.value) * 100) / 100;
  const amountDue = Math.round(parseFloat(amountDueInput.value) * 100) / 100;

  // Inline error handling: create the element only when needed to avoid layout shifts
  function showError(text) {
    const container = document.getElementById('error-container');
    if (container) {
      container.innerHTML = '';
      const err = document.createElement('p');
      err.id = 'error-message';
      err.textContent = text;
      container.appendChild(err);
    } else {
      // fallback: previous insertion behavior
      let err = document.getElementById('error-message');
      if (!err) {
        err = document.createElement('p');
        err.id = 'error-message';
        const calcBtn = document.getElementById('calculate-change');
        if (calcBtn && calcBtn.parentNode) calcBtn.parentNode.insertBefore(err, calcBtn);
        else receivedInput.parentNode.insertBefore(err, receivedInput.nextSibling);
      }
      err.textContent = text;
    }
  }

  function clearError() {
    const container = document.getElementById('error-container');
    if (container) container.innerHTML = '';
    else {
      const err = document.getElementById('error-message');
      if (err) err.remove();
    }
  }

  if (isNaN(amountReceived)) {
    showError("Please enter a valid amount received.");
    return;
  }

  if (isNaN(amountDue)) {
    showError("Amount due is missing or invalid.");
    return;
  }

  if (amountReceived < amountDue) {
    showError("Amount received is less than amount due.");
    return;
  }

  clearError();

  const change = amountReceived - amountDue;

  let remaining = Math.round(change * 100); // convert to cents

  const dollars = Math.floor(remaining / 100);
  remaining %= 100;

  const quarters = Math.floor(remaining / 25);
  remaining %= 25;

  const dimes = Math.floor(remaining / 10);
  remaining %= 10;

  const nickels = Math.floor(remaining / 5);
  remaining %= 5;

  const pennies = remaining;

document.getElementById('total-change-output').textContent = `$${change.toFixed(2)}`;

// flying coin helper

function createFlyingCoin() {
  const coin = document.createElement('div');
  coin.className = 'flying-coin inflight-sway';
  // ensure a predictable size immediately so animations can calculate positions
  coin.style.width = '36px';
  coin.style.height = '36px';

  const img = document.createElement('img');
  img.alt = 'coin';
  img.style.width = '100%';
  img.style.height = '100%';
  img.style.display = 'block';

  const trySources = ['assets/coin.png', 'assets/coin.jpg', 'assets/coin.jpeg', 'assets/coin.svg'];
  let tryIndex = 0;

  function setSvgFallback() {
    coin.innerHTML = `
      <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="coinGrad" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stop-color="#fff9df" />
            <stop offset="60%" stop-color="#f4d65a" />
            <stop offset="100%" stop-color="#c99723" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="30" fill="#b88a2e" />
        <circle cx="32" cy="32" r="24" fill="url(#coinGrad)" />
        <circle cx="32" cy="32" r="20" fill="none" stroke="#d8b05a" stroke-width="1" opacity="0.9" />
        <text x="32" y="38" text-anchor="middle" font-size="18" fill="#5a3b05" font-family="Arial" font-weight="700">¢</text>
      </svg>`;
  }

  img.onerror = function () {
    tryIndex += 1;
    if (tryIndex < trySources.length) img.src = trySources[tryIndex];
    else setSvgFallback();
  };

  img.onload = function () {
    // image loaded - append if not already replaced by fallback
    if (!coin.innerHTML) coin.appendChild(img);
  };

  // append element so measurements are available
  document.body.appendChild(coin);
  // start loading first candidate image
  img.src = trySources[tryIndex];

  // if image doesn't load quickly, fallback will be applied via onerror
  return coin;
}

function createFlyingBill() {
  const bill = document.createElement('div');
  bill.className = 'flying-bill inflight-sway';
  bill.style.width = '54px';
  bill.style.height = '30px';

  const img = document.createElement('img');
  img.alt = 'bill';
  img.style.width = '100%';
  img.style.height = '100%';
  img.style.display = 'block';

  const trySources = ['assets/bill.png', 'assets/bill.jpg', 'assets/bill.jpeg', 'assets/bill.svg'];
  let tryIndex = 0;

  function setSvgFallback() {
    bill.innerHTML = `
      <svg viewBox="0 0 120 60" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="2" y="6" width="116" height="48" rx="6" fill="#e6f7e6" stroke="#7abf7a" stroke-width="2" />
        <rect x="10" y="12" width="100" height="36" rx="4" fill="#ffffff" opacity="0.06" />
        <circle cx="30" cy="30" r="8" fill="#7abf7a" opacity="0.9" />
        <text x="88" y="36" font-size="18" fill="#2b6f3b" font-family="Arial" font-weight="700">$</text>
        <text x="8" y="18" font-size="10" fill="#2b6f3b" font-family="Arial">1</text>
        <text x="112" y="50" font-size="10" fill="#2b6f3b" font-family="Arial">1</text>
      </svg>`;
  }

  img.onerror = function () {
    tryIndex += 1;
    if (tryIndex < trySources.length) img.src = trySources[tryIndex];
    else setSvgFallback();
  };

  img.onload = function () {
    if (!bill.innerHTML) bill.appendChild(img);
  };

  // append element so measurements are available
  document.body.appendChild(bill);
  img.src = trySources[tryIndex];
  return bill;
}

function animateToElement(el, toElement, opts = {}) {
  const rect = toElement.getBoundingClientRect();
  // If the target has no size (likely hidden), don't animate — remove flying element to avoid top-left jump
  if (rect.width === 0 && rect.height === 0) {
    // fade out quickly then remove
    el.style.transition = 'opacity 160ms linear';
    el.style.opacity = '0';
    setTimeout(() => { try { el.remove(); } catch (e) {} }, 180);
    return;
  }
  const startX = window.innerWidth / 2; // start from center-bottom
  const startY = window.innerHeight - 40;
  const endX = rect.left + rect.width / 2;
  const endY = rect.top + rect.height / 2;

  // Position at start (left/top) then animate to end left/top
  el.style.left = startX - el.offsetWidth / 2 + 'px';
  el.style.top = startY - el.offsetHeight / 2 + 'px';
  el.style.transform = opts.scale ? `scale(${opts.scale})` : 'none';

  // Force reflow then set destination
  requestAnimationFrame(() => {
    el.style.left = endX - el.offsetWidth / 2 + 'px';
    el.style.top = endY - el.offsetHeight / 2 + 'px';
    el.style.opacity = '0.95';
  });

  const cleanup = () => {
    el.classList.add('shrink');
    if (opts.onEnd) opts.onEnd();
    setTimeout(() => { el.remove(); }, 400);
  };

  el.addEventListener('transitionend', cleanup, { once: true });
}

// animated counter using coin fly if enabled

function setCounterAnimated(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  const prev = parseInt(el.textContent, 10) || 0;
  // Immediately set final value so tests and assistive tech see the result right away
  el.textContent = value;
  const animStored = localStorage.getItem('animations');
  const animationsEnabled = animStored === null ? true : (animStored === 'true');
  if (!animationsEnabled) {
    return;
  }
  // If denominations row is hidden, skip animations for the denom outputs (keep Dollars visible)
  const denomIds = ['twenties-output','tens-output','fives-output','ones-output'];
  const wrapper = document.querySelector('.page-wrapper');
  if (wrapper && wrapper.classList.contains('hide-denoms') && denomIds.indexOf(id) !== -1) {
    // set final value immediately when the denom boxes are hidden
    return;
  }
  // Only animate when value increases; if it decreases or stays the same, set directly
  if (value <= prev) return; // nothing to animate

  const totalIncrements = value - prev;
  if (totalIncrements <= 0) return;

  // Safety cap to avoid creating many elements (adjustable)
  const CAP = 10;
  const animateCount = Math.min(totalIncrements, CAP);
  const delay = 160; // ms between each flying element
  let i = 0;

  function doOne() {
    i++;
    const billIds = new Set(['dollars-output','twenties-output','tens-output','fives-output','ones-output']);
    const isBill = billIds.has(id);
    const flying = isBill ? createFlyingBill() : createFlyingCoin();
    // Create visuals but do NOT modify the text (text already set to final value)
    animateToElement(flying, el, { scale: isBill ? 0.85 : 0.7 });
    if (i < animateCount) {
      setTimeout(doOne, delay);
    }
  }

  doOne();
}

  // Dollar breakdown for 20/10/5/1
  const twenties = Math.floor(dollars / 20);
  let remD = dollars % 20;
  const tens = Math.floor(remD / 10);
  remD %= 10;
  const fives = Math.floor(remD / 5);
  remD %= 5;
  const ones = remD;

  // Update main counters (use animated counters where available)
  setCounterAnimated('dollars-output', dollars);
  setCounterAnimated('twenties-output', twenties);
  setCounterAnimated('tens-output', tens);
  setCounterAnimated('fives-output', fives);
  setCounterAnimated('ones-output', ones);
  setCounterAnimated('quarters-output', quarters);
  setCounterAnimated('dimes-output', dimes);
  setCounterAnimated('nickels-output', nickels);
  setCounterAnimated('pennies-output', pennies);

});

// Reset button clears inputs and outputs
const resetBtn = document.getElementById('reset-form');
if (resetBtn) {
  resetBtn.addEventListener('click', function () {
    const received = document.getElementById('amount-received');
    const due = document.getElementById('amount-due');
    if (received) received.value = '';
    if (due) due.value = '';

    // Reset outputs
    const ids = ['total-change-output','dollars-output','twenties-output','tens-output','fives-output','ones-output','quarters-output','dimes-output','nickels-output','pennies-output'];
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = id === 'total-change-output' ? '0.00' : '0';
    });

    // Remove error message element if present (avoid leaving an empty element that affects layout)
    const err = document.getElementById('error-message');
    if (err) err.remove();
  });
}

// Initialize sidebar behavior and dark-mode wiring once DOM is ready
function initSidebar() {
  const sidebar = document.getElementById('app-sidebar');
  const openSidebarBtn = document.getElementById('open-sidebar');
  const closeSidebarBtn = document.getElementById('close-sidebar');

  // create backdrop if not present
  let backdrop = document.getElementById('sidebar-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'sidebar-backdrop';
    document.body.appendChild(backdrop);
  }

  function openSidebar() {
    if (!sidebar) return;
    sidebar.classList.add('open');
    sidebar.setAttribute('aria-hidden', 'false');
    if (openSidebarBtn) openSidebarBtn.setAttribute('aria-expanded', 'true');
    backdrop.classList.add('visible');
    // move focus into the sidebar for accessibility
    const firstControl = sidebar.querySelector('button, [tabindex], input, select, textarea');
    if (firstControl) firstControl.focus();
  }

  function closeSidebar() {
    if (!sidebar) return;
    sidebar.classList.remove('open');
    sidebar.setAttribute('aria-hidden', 'true');
    if (openSidebarBtn) openSidebarBtn.setAttribute('aria-expanded', 'false');
    backdrop.classList.remove('visible');
    if (openSidebarBtn) openSidebarBtn.focus();
  }

  if (openSidebarBtn) openSidebarBtn.addEventListener('click', function () {
    if (sidebar && sidebar.classList.contains('open')) closeSidebar();
    else openSidebar();
  });
  if (closeSidebarBtn) closeSidebarBtn.addEventListener('click', closeSidebar);

  // Close when clicking the backdrop
  backdrop.addEventListener('click', function () {
    if (sidebar && sidebar.classList.contains('open')) closeSidebar();
  });

  // Close sidebar on Escape key for convenience
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      if (sidebar && sidebar.classList.contains('open')) closeSidebar();
    }
  });

  // Dark mode handling via a sidebar button (matches other option buttons)
  const darkToggleBtn = document.getElementById('toggle-dark');
  function applyDarkMode(enabled) {
    if (enabled) document.body.classList.add('dark-mode');
    else document.body.classList.remove('dark-mode');
  }

  const stored = localStorage.getItem('darkMode');
  const enabled = (stored === 'true');
  applyDarkMode(enabled);
  if (darkToggleBtn) {
    // keep button label simple so it matches other sidebar buttons
    darkToggleBtn.textContent = enabled ? 'Dark mode: On' : 'Dark mode: Off';
    darkToggleBtn.addEventListener('click', function () {
      const now = document.body.classList.toggle('dark-mode');
      darkToggleBtn.textContent = now ? 'Dark mode: On' : 'Dark mode: Off';
      localStorage.setItem('darkMode', now ? 'true' : 'false');
    });
  }

  // Animations toggle - simple, reliable button that persists setting
  const animationsBtn = document.getElementById('toggle-animations');
  if (animationsBtn) {
    const storedAnim = localStorage.getItem('animations');
    const animOn = storedAnim === null ? true : (storedAnim === 'true');
    animationsBtn.textContent = animOn ? 'Animations: On' : 'Animations: Off';
    animationsBtn.addEventListener('click', function () {
      const now = !(localStorage.getItem('animations') === 'true');
      localStorage.setItem('animations', now ? 'true' : 'false');
      animationsBtn.textContent = now ? 'Animations: On' : 'Animations: Off';
    });
  }

  // Denominations toggle - show/hide the denom-row
  const denomsBtn = document.getElementById('toggle-denoms');
  if (denomsBtn) {
    const storedDenoms = localStorage.getItem('denomsVisible');
    const denomsOn = storedDenoms === null ? true : (storedDenoms === 'true');
    const wrapper = document.querySelector('.page-wrapper');
    if (wrapper) {
      if (!denomsOn) wrapper.classList.add('hide-denoms');
      else wrapper.classList.remove('hide-denoms');
    }
    denomsBtn.textContent = denomsOn ? 'Denominations: On' : 'Denominations: Off';
    denomsBtn.addEventListener('click', function () {
      const now = !(localStorage.getItem('denomsVisible') === 'true');
      localStorage.setItem('denomsVisible', now ? 'true' : 'false');
      const wrap = document.querySelector('.page-wrapper');
      if (wrap) {
        if (!now) wrap.classList.add('hide-denoms');
        else wrap.classList.remove('hide-denoms');
      }
      denomsBtn.textContent = now ? 'Denominations: On' : 'Denominations: Off';
    });
  }

  
}

// Run initializer now if DOM is ready, otherwise wait for DOMContentLoaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSidebar);
} else {
  initSidebar();
}
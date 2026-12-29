(function initGamepadNavigation() {
  const FOCUSABLE_SELECTOR = [
    'button:not(:disabled)',
    'a[href]',
    'input:not(:disabled):not([type="hidden"])',
    'select:not(:disabled)',
    'textarea:not(:disabled)',
    '.game-card',
    '.lib-card',
    '.preset-btn',
    '.filter-tab',
    '.nav-tab',
    '.settings-nav-btn',
    '.accent-swatch',
    '.shot-item',
  ].join(', ');

  let rafId = null;
  let activeEl = null;
  let prevButtons = [];
  let dirHeld = null;
  let dirNextRepeatAt = 0;
  let gamepadActive = false;

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    if (el.closest('.hidden')) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function getOpenModal() {
    const modals = Array.from(document.querySelectorAll('.modal:not(.hidden)'));
    return modals.length > 0 ? modals[modals.length - 1] : null;
  }

  function getFocusables() {
    const modal = getOpenModal();
    if (modal) {
      return Array.from(modal.querySelectorAll(FOCUSABLE_SELECTOR)).filter(isElementVisible);
    }
    const view = document.querySelector('.view.active');
    const topNav = document.querySelector('.topbar');
    const list = [];
    if (topNav) list.push(...Array.from(topNav.querySelectorAll(FOCUSABLE_SELECTOR)));
    if (view) list.push(...Array.from(view.querySelectorAll(FOCUSABLE_SELECTOR)));
    return list.filter(isElementVisible);
  }

  function setFocus(el) {
    if (activeEl && activeEl !== el) {
      activeEl.classList.remove('gp-focus');
    }
    activeEl = el || null;
    if (!activeEl) return;
    activeEl.classList.add('gp-focus');
    try {
      activeEl.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    } catch {}
  }

  function clearFocus() {
    if (activeEl) {
      activeEl.classList.remove('gp-focus');
      activeEl = null;
    }
  }

  window.addEventListener('mousemove', () => {
    if (gamepadActive) {
      gamepadActive = false;
      clearFocus();
    }
  }, { passive: true });
  window.addEventListener('mousedown', () => {
    gamepadActive = false;
    clearFocus();
  }, { passive: true });

  function getCenter(rect) {
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  function moveFocus(direction) {
    const items = getFocusables();
    if (items.length === 0) return;

    if (!activeEl || !items.includes(activeEl)) {
      const view = document.querySelector('.view.active');
      const firstInView = view ? items.find((el) => view.contains(el)) : null;
      setFocus(firstInView || items[0]);
      return;
    }

    const curRect = activeEl.getBoundingClientRect();
    const cur = getCenter(curRect);
    let best = null;
    let bestScore = Infinity;

    for (const el of items) {
      if (el === activeEl) continue;
      const r = el.getBoundingClientRect();
      const c = getCenter(r);
      const dx = c.x - cur.x;
      const dy = c.y - cur.y;

      let primary = 0;
      let cross = 0;
      if (direction === 'left') {
        if (dx >= -6) continue;
        primary = -dx;
        cross = Math.abs(dy);
      } else if (direction === 'right') {
        if (dx <= 6) continue;
        primary = dx;
        cross = Math.abs(dy);
      } else if (direction === 'up') {
        if (dy >= -6) continue;
        primary = -dy;
        cross = Math.abs(dx);
      } else if (direction === 'down') {
        if (dy <= 6) continue;
        primary = dy;
        cross = Math.abs(dx);
      }

      const score = primary + cross * 2.2;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }

    if (best) setFocus(best);
  }

  function activateFocused() {
    if (!activeEl || !isElementVisible(activeEl)) {
      moveFocus('down');
      return;
    }
    if (activeEl.tagName === 'INPUT' && activeEl.type !== 'checkbox' && activeEl.type !== 'radio') {
      activeEl.focus();
      return;
    }
    activeEl.click();
    setTimeout(() => {
      if (gamepadActive && (!activeEl || !isElementVisible(activeEl))) {
        const items = getFocusables();
        if (items.length > 0) setFocus(items[0]);
      }
    }, 80);
  }

  function handleBack() {
    const modal = getOpenModal();
    if (modal) {
      const cancelBtn = modal.querySelector('#media-close, #update-later-btn, #disk-cancel-btn, .modal-backdrop');
      if (cancelBtn && isElementVisible(cancelBtn)) cancelBtn.click();
      else modal.classList.add('hidden');
      setTimeout(() => {
        const items = getFocusables();
        if (items.length > 0) setFocus(items[0]);
      }, 60);
      return;
    }

    const openDropdown = document.querySelector('.lib-card-dropdown:not(.hidden)');
    if (openDropdown) {
      openDropdown.classList.add('hidden');
      return;
    }

    if (document.getElementById('view-game')?.classList.contains('active')) {
      document.getElementById('game-back-btn')?.click();
      setTimeout(() => {
        const items = getFocusables();
        if (items.length > 0) setFocus(items[0]);
      }, 60);
    }
  }

  function switchTabByOffset(delta) {
    if (getOpenModal()) return;
    const tabs = Array.from(document.querySelectorAll('.nav-tab')).filter(isElementVisible);
    if (tabs.length === 0) return;
    const curIdx = Math.max(0, tabs.findIndex((t) => t.classList.contains('active')));
    const nextIdx = (curIdx + delta + tabs.length) % tabs.length;
    tabs[nextIdx].click();
    setTimeout(() => {
      if (gamepadActive) {
        const view = document.querySelector('.view.active');
        const items = getFocusables();
        const firstInView = view ? items.find((el) => view.contains(el)) : null;
        setFocus(firstInView || tabs[nextIdx]);
      }
    }, 60);
  }

  function readDirection(gp) {
    const b = gp.buttons || [];
    const axX = gp.axes?.[0] || 0;
    const axY = gp.axes?.[1] || 0;
    if (b[12]?.pressed || axY < -0.55) return 'up';
    if (b[13]?.pressed || axY > 0.55) return 'down';
    if (b[14]?.pressed || axX < -0.55) return 'left';
    if (b[15]?.pressed || axX > 0.55) return 'right';
    return null;
  }

  function tick() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = Array.from(pads || []).find((p) => p && p.connected);
    if (!gp) {
      rafId = null;
      return;
    }

    const now = performance.now();
    const btns = (gp.buttons || []).map((b) => Boolean(b?.pressed));
    const justPressed = (idx) => btns[idx] && !prevButtons[idx];

    const anyInput = btns.some(Boolean)
      || Math.abs(gp.axes?.[0] || 0) > 0.55
      || Math.abs(gp.axes?.[1] || 0) > 0.55;
    if (anyInput) gamepadActive = true;

    const dir = readDirection(gp);
    if (dir) {
      if (dir !== dirHeld) {
        dirHeld = dir;
        moveFocus(dir);
        dirNextRepeatAt = now + 320;
      } else if (now >= dirNextRepeatAt) {
        moveFocus(dir);
        dirNextRepeatAt = now + 125;
      }
    } else {
      dirHeld = null;
    }

    if (justPressed(0)) activateFocused(); // A
    if (justPressed(1)) handleBack(); // B
    if (justPressed(4)) switchTabByOffset(-1); // LB
    if (justPressed(5)) switchTabByOffset(1); // RB
    if (justPressed(2)) {
      // X: focus search or rescan library
      if (document.getElementById('view-discover')?.classList.contains('active')) {
        const s = document.getElementById('search-input');
        if (s && isElementVisible(s)) {
          setFocus(s);
          s.focus();
        }
      } else if (document.getElementById('view-library')?.classList.contains('active')) {
        document.getElementById('rescan-lib-btn')?.click();
      }
    }
    if (justPressed(3)) {
      // Y: random roulette
      const dice = document.getElementById('dice-btn');
      if (dice && isElementVisible(dice)) dice.click();
    }

    // Right stick scroll
    const rsY = gp.axes?.[3] || 0;
    if (Math.abs(rsY) > 0.25) {
      const modal = getOpenModal();
      const scrollTarget = modal?.querySelector('.update-notes, .disk-choices') || document.querySelector('.main-body');
      if (scrollTarget) scrollTarget.scrollTop += rsY * 14;
    }

    prevButtons = btns;
    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!rafId) rafId = requestAnimationFrame(tick);
  }

  window.addEventListener('gamepadconnected', (e) => {
    startLoop();
    const name = e.gamepad?.id ? e.gamepad.id.split('(')[0].trim() : 'Manette';
    if (typeof showToast === 'function') {
      showToast(`Manette connectée : ${name} (A=Valider, B=Retour, LB/RB=Onglets)`, 'info');
    }
  });

  window.addEventListener('gamepaddisconnected', () => {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    if (!Array.from(pads || []).some((p) => p && p.connected)) {
      clearFocus();
      gamepadActive = false;
    }
  });

  const existing = navigator.getGamepads ? Array.from(navigator.getGamepads() || []) : [];
  if (existing.some((p) => p && p.connected)) startLoop();
})();

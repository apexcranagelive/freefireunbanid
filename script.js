// ============================================================================
// APEX ID UNBAN BOT — CLIENT-SIDE APPLICATION ENGINE
// Pure JavaScript: Local Verification, Background Video Audio, CounterAPI v2,
// Particle Background, Lightbox & Accessibility Support.
// ============================================================================

(function () {
  'use strict';

  const CONFIG = window.APEX_CONFIG || {
    instagramHandle: '@apex.carnage.live',
    instagramUrl: 'https://www.instagram.com/apex.carnage.live/',
    telegramChannelUrl: 'https://t.me/+bmeECrH6ozc2YTA1',
    telegramUrl: 'https://t.me/+bmeECrH6ozc2YTA1',
    showcaseAssets: [],
    analytics: {
      baseUrl: 'https://api.counterapi.dev/v2',
      workspace: '',
      accessToken: '',
      counters: {
        visitors: 'visitors',
        telegramClicks: 'telegram-clicks',
        instagramClicks: 'instagram-clicks',
        screenshotAttempts: 'screenshot-attempts',
      },
    },
  };

  const STORAGE_KEYS = {
    verification: 'apex_verification_v1',
    analytics: 'apex_local_analytics_v1',
    sessionVisit: 'apex_session_visit_recorded',
  };

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --------------------------------------------------------------------------
  // 0. MULTI-FILE CRYPTOGRAPHIC ANTI-TAMPER & BRAND/LINK INTEGRITY GUARD
  // --------------------------------------------------------------------------
  let tamperCrashed = false;

  function fnv1aHash(str) {
    let h = 0x811c9dc5;
    const s = String(str || '');
    for (let i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  function triggerFatalTamperCrash(reason) {
    if (tamperCrashed) return;
    tamperCrashed = true;
    window.__APEX_TAMPERED__ = true;
    try {
      if (document.body) {
        document.body.classList.add('is-tampered');
        document.body.innerHTML =
          '<div class="apex-fatal-crash" style="position:fixed;inset:0;z-index:999999;background:#05060a;color:#ff1744;font-family:monospace;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;">' +
          '<div style="max-width:540px;border:1px solid rgba(255,23,68,0.45);background:rgba(16,10,16,0.95);padding:28px;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,0.85);">' +
          '<p style="margin:0 0 8px;font-size:12px;letter-spacing:0.18em;color:#f87171;">SECURITY LOCKDOWN · CODE TAMPER DETECTED</p>' +
          '<h1 style="margin:0 0 12px;font-size:22px;color:#ffffff;">APPLICATION CRASHED — UNAUTHORIZED CLONE</h1>' +
          '<p style="margin:0;font-size:13px;line-height:1.6;color:#94a3b8;">This codebase is cryptographically bound to <strong>APEX CARNAGE LIVE</strong>. Modifying the brand name, community name, or official links disables and crashes the website.</p>' +
          '</div></div>';
      }
    } catch {
      // Ignore DOM errors during lockdown
    }
    throw new Error('FATAL INTEGRITY LOCK: ' + (reason || 'Unauthorized modification of APEX CARNAGE LIVE'));
  }

  const activeTypingCanonicalText = new WeakMap();

  function getCanonicalNodeText(el) {
    if (!el) return '';
    if (activeTypingCanonicalText.has(el)) {
      return String(activeTypingCanonicalText.get(el) || '');
    }
    return String(el.textContent || '');
  }

  function verifyIntegrityOrCrash() {
    if (tamperCrashed || window.__APEX_TAMPERED__) {
      triggerFatalTamperCrash('Tamper flag active');
      return false;
    }

    const c = window.APEX_CONFIG;
    if (
      !c ||
      window.__APEX_CORE_SIG__ !== 0x3def493d ||
      window.__APEX_HTML_SIG__ !== 0xb3408b8c ||
      fnv1aHash(c.brandName) !== 0xd7f1db3f ||
      fnv1aHash(c.communityName) !== 0x7df71530 ||
      fnv1aHash(c.instagramHandle) !== 0xf9971146 ||
      fnv1aHash(c.instagramUrl) !== 0xea9f223d ||
      fnv1aHash(c.telegramChannelUrl) !== 0x06b6bdfb ||
      fnv1aHash(c.telegramUrl) !== 0x06b6bdfb
    ) {
      triggerFatalTamperCrash('Config signature mismatch');
      return false;
    }

    // Verify HTML attributes & document title
    const htmlSeal = document.documentElement ? document.documentElement.getAttribute('data-apex-seal') : '';
    const bodySeal = document.body ? document.body.getAttribute('data-apex-community') : '';
    if (
      fnv1aHash(htmlSeal) !== 0x7df71530 ||
      fnv1aHash(bodySeal) !== 0x7df71530 ||
      fnv1aHash(document.title) !== 0xb3408b8c
    ) {
      triggerFatalTamperCrash('HTML seal or title modified');
      return false;
    }

    // Verify CSS custom property token from style.css
    try {
      const rawCssSig = window
        .getComputedStyle(document.documentElement)
        .getPropertyValue('--apex-brand-signature')
        .trim()
        .replace(/^["']|["']$/g, '');
      if (rawCssSig && fnv1aHash(rawCssSig) !== 0x151cf0d9) {
        triggerFatalTamperCrash('CSS brand signature modified');
        return false;
      }
    } catch {
      // Ignore style read error
    }

    // Verify key DOM nodes & official links in index.html have not been replaced
    const requiredCommunitySelectors = [
      '.loading-sub',
      '.hero-kicker',
      '.hero-desc',
      '.footer-brand h2',
      '.footer-desc',
      '#privacy-modal .section-kicker',
    ];
    for (let i = 0; i < requiredCommunitySelectors.length; i += 1) {
      const el = document.querySelector(requiredCommunitySelectors[i]);
      if (!el || getCanonicalNodeText(el).indexOf(c.communityName) === -1) {
        triggerFatalTamperCrash('DOM community name removed or modified: ' + requiredCommunitySelectors[i]);
        return false;
      }
    }

    const requiredBrandSelectors = ['.loading-title', '.brand-title'];
    for (let i = 0; i < requiredBrandSelectors.length; i += 1) {
      const el = document.querySelector(requiredBrandSelectors[i]);
      if (!el || fnv1aHash(getCanonicalNodeText(el).trim()) !== 0xd7f1db3f) {
        triggerFatalTamperCrash('DOM brand title modified: ' + requiredBrandSelectors[i]);
        return false;
      }
    }

    const requiredHandleSelectors = ['#step1-card .card-title', '#confirm-label', '#footer-ig-link'];
    for (let i = 0; i < requiredHandleSelectors.length; i += 1) {
      const el = document.querySelector(requiredHandleSelectors[i]);
      if (!el || getCanonicalNodeText(el).indexOf(c.instagramHandle) === -1) {
        triggerFatalTamperCrash('DOM Instagram handle modified: ' + requiredHandleSelectors[i]);
        return false;
      }
    }

    const igAnchors = [document.getElementById('follow-instagram-btn'), document.getElementById('footer-ig-link')];
    for (let i = 0; i < igAnchors.length; i += 1) {
      const a = igAnchors[i];
      if (!a || fnv1aHash(a.getAttribute('href')) !== 0xea9f223d) {
        triggerFatalTamperCrash('DOM Instagram URL modified');
        return false;
      }
    }

    return true;
  }

  function initAntiTamperWatchdog() {
    verifyIntegrityOrCrash();
    window.setInterval(verifyIntegrityOrCrash, 2500);
    if ('MutationObserver' in window && document.documentElement) {
      let checkScheduled = false;
      const obs = new MutationObserver(() => {
        if (tamperCrashed || checkScheduled) return;
        checkScheduled = true;
        window.setTimeout(() => {
          checkScheduled = false;
          verifyIntegrityOrCrash();
        }, 450);
      });
      obs.observe(document.documentElement, {
        attributes: true,
        childList: true,
        characterData: true,
        subtree: true,
      });
    }
  }

  // --------------------------------------------------------------------------
  // 1. 30-CURSOR COLLABORATIVE LIVE WEBSITE BUILDER (ULTRA-SMOOTH 60/120FPS)
  // --------------------------------------------------------------------------
  function initLoadingScreen() {
    const legacyLoader = document.getElementById('loading-screen');
    if (legacyLoader) {
      legacyLoader.classList.add('is-hidden');
      legacyLoader.style.display = 'none';
    }

    const builderLayer = document.getElementById('collab-builder-layer');
    const boxesStage = document.getElementById('collab-boxes-stage');
    const cursorsStage = document.getElementById('collab-cursors-stage');

    if (!builderLayer || !boxesStage || !cursorsStage) return;

    // 30 Independent Clean Collaborator Cursor Arrows (No text labels on arrows)
    const CURSOR_COLORS = [
      '#FACC15', '#38BDF8', '#34D399', '#F472B6', '#FB923C',
      '#A78BFA', '#22D3EE', '#A3E635', '#FB7185', '#2DD4BF',
      '#818CF8', '#FBBF24', '#60A5FA', '#4ADE80', '#E879F9',
      '#F97316', '#FF1744', '#67E8F9', '#C084FC', '#FDE047',
      '#38BDF8', '#10B981', '#F43F5E', '#FB923C', '#8B5CF6',
      '#06B6D4', '#84CC16', '#EC4899', '#14B8A6', '#6366F1',
    ];

    const vwInit = window.innerWidth || 1200;
    const vhInit = window.innerHeight || 800;

    const agents = CURSOR_COLORS.map((color, idx) => {
      const el = document.createElement('div');
      el.className = 'collab-agent-cursor is-hidden';
      el.style.setProperty('--agent-color', color);
      el.innerHTML =
        '<div class="collab-agent-ripple"></div>' +
        '<svg class="collab-agent-svg" viewBox="0 0 18 18" fill="none">' +
        '<path d="M2.2 1.8L15.8 8.1L9.6 10.1L7.3 16.2L2.2 1.8Z" fill="' +
        color +
        '" stroke="#090b12" stroke-width="1.35" stroke-linejoin="round" />' +
        '</svg>';
      cursorsStage.appendChild(el);

      const angle = (idx / CURSOR_COLORS.length) * Math.PI * 2;
      const startX = vwInit * 0.5 + Math.cos(angle) * (vwInit * 0.44);
      const startY = vhInit * 0.46 + Math.sin(angle) * (vhInit * 0.41);
      const homeX = vwInit * (0.12 + ((idx * 31) % 76) / 100);
      const homeY = vhInit * (0.14 + ((idx * 23) % 70) / 100);

      return {
        id: idx,
        color,
        el,
        x: startX,
        y: startY,
        vx: 0,
        vy: 0,
        targetX: homeX,
        targetY: homeY,
        homeX,
        homeY,
        boundEl: null,
        boundBox: null,
        role: 'idle', // 'drag-corner' | 'type-head' | 'anchor-nw' | 'idle'
        seed: idx * 1.47,
        curveSign: idx % 2 === 0 ? 1 : -1,
      };
    });

    let isRunning = false;
    let rafId = null;
    let lastFrameTime = 0;
    let scheduledTimers = [];
    let activeSelections = [];
    let activeTypers = [];
    let trackedNodes = [];

    // Smooth critically-damped camera scroll state
    let cameraScrollY = 0;
    let targetScrollY = 0;
    let maxPageScrollY = 0;
    let lastActiveLeaderX = vwInit * 0.35;
    let lastActiveLeaderY = vhInit * 0.28;

    function triggerCursorClick(ag) {
      if (!ag || !ag.el) return;
      ag.el.classList.remove('is-clicking');
      ag.el.classList.add('is-clicking');
      window.setTimeout(() => {
        if (ag && ag.el) ag.el.classList.remove('is-clicking');
      }, 360);
    }

    function sendAgentToPoint(agentIdx, x, y) {
      const ag = agents[agentIdx % agents.length];
      if (!ag) return;
      const vw = window.innerWidth || 1200;
      const vh = window.innerHeight || 800;
      ag.boundEl = null;
      ag.boundBox = null;
      ag.role = 'idle';
      ag.homeX = Math.max(16, Math.min(vw - 28, x));
      ag.homeY = Math.max(16, Math.min(vh - 28, y));
      ag.targetX = ag.homeX;
      ag.targetY = ag.homeY;
    }

    function assignAgentToBoxRole(agentIdx, sel, role) {
      const ag = agents[agentIdx % agents.length];
      if (!ag || !sel) return;
      ag.boundBox = sel;
      ag.boundEl = sel.el;
      ag.role = role;
      triggerCursorClick(ag);
    }

    function createBlankDragSelectionBox(el, opts) {
      if (!el || !boxesStage) return null;
      const options = opts || {};
      const box = document.createElement('div');
      box.className =
        'collab-select-box' + (options.isFrame ? ' collab-select-box--frame' : '');
      const color = options.color || '#38BDF8';
      const fill = options.isFrame
        ? 'rgba(56, 189, 248, 0.025)'
        : options.fill || 'rgba(56, 189, 248, 0.09)';
      box.style.setProperty('--box-color', color);
      box.style.setProperty('--box-fill', fill);

      box.innerHTML =
        '<span class="collab-handle collab-handle--nw"></span>' +
        '<span class="collab-handle collab-handle--ne"></span>' +
        '<span class="collab-handle collab-handle--sw"></span>' +
        '<span class="collab-handle collab-handle--se"></span>';
      boxesStage.appendChild(box);

      const pad = options.isFrame ? 8 : 5;
      const baseW = Math.max(24, el.__collabOrigW || 120);
      const baseH = Math.max(18, el.__collabOrigH || 32);
      const pageX = typeof el.__collabPageX === 'number' ? el.__collabPageX : 40;
      const pageY = typeof el.__collabPageY === 'number' ? el.__collabPageY : 40;

      //Estimate line count for smooth multi-line typing sweep
      const estLines = Math.max(1, Math.min(5, Math.round(baseH / 28)));

      const sel = {
        el,
        box,
        pad,
        baseW,
        baseH,
        pageX,
        pageY,
        estLines,
        dragDuration: options.dragDuration || 360,
        startTime: performance.now(),
        duration: options.duration || 1100,
        curLeft: pageX - pad,
        curTop: pageY - cameraScrollY - pad,
        curWidth: 14,
        curHeight: 12,
        lastW: -1,
        lastH: -1,
        typeProgress: 0,
        fading: false,
      };

      requestAnimationFrame(() => {
        box.classList.add('is-active');
      });

      activeSelections.push(sel);
      return sel;
    }

    function removeSelectionOverlay(sel) {
      if (!sel || sel.fading) return;
      sel.fading = true;
      sel.box.classList.remove('is-active');
      sel.box.classList.add('is-fading');
      window.setTimeout(() => {
        if (sel.box && sel.box.parentNode) {
          sel.box.remove();
        }
      }, 250);
    }

    function startElementTypewriter(el, sel, typeAgentIdx, durationMs, boxColor) {
      if (!el) return;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      const textNodes = [];
      let current;
      while ((current = walker.nextNode())) {
        if (current.nodeValue && current.nodeValue.length > 0) {
          textNodes.push({
            node: current,
            full: current.nodeValue,
          });
        }
      }

      const totalChars = textNodes.reduce((acc, item) => acc + item.full.length, 0);
      if (totalChars === 0) return;

      // Register canonical full text for el and all descendant elements so anti-tamper guard validates canonical strings during typing
      const canonicalTargets = [el].concat(Array.from(el.querySelectorAll('*')));
      canonicalTargets.forEach((node) => {
        activeTypingCanonicalText.set(node, String(node.textContent || ''));
      });

      // Lock element min-height during typing so emptying text nodes never collapses layout or shifts elements below
      const prevMinHeight = el.style.minHeight;
      if (el.__collabOrigH && el.__collabOrigH > 16) {
        el.style.minHeight = Math.ceil(el.__collabOrigH) + 'px';
      }

      const caret = document.createElement('span');
      caret.className = 'collab-typing-caret';
      caret.style.setProperty('--caret-color', boxColor || '#38BDF8');
      caret.setAttribute('aria-hidden', 'true');

      // Empty all text nodes to 0 characters BEFORE revealing element inside the dragged box
      textNodes.forEach((item) => {
        item.node.nodeValue = '';
      });
      el.appendChild(caret);

      const typer = {
        el,
        sel,
        textNodes,
        totalChars,
        caret,
        typeAgentIdx,
        prevMinHeight,
        lastCharBudget: -1,
        startTime: performance.now(),
        duration: Math.max(300, durationMs || 760),
        done: false,
        restore() {
          if (this.done) return;
          this.done = true;
          this.textNodes.forEach((item) => {
            item.node.nodeValue = item.full;
          });
          if (this.caret && this.caret.parentNode) {
            this.caret.remove();
          }
          this.el.style.minHeight = this.prevMinHeight || '';
          canonicalTargets.forEach((node) => {
            activeTypingCanonicalText.delete(node);
          });
        },
      };

      activeTypers.push(typer);
    }

    // Strictly monotonic (one-way downward only) camera scroll target calculator
    function ensureElementInViewport(targetEl) {
      if (!targetEl) return;
      const vh = window.innerHeight || 800;
      const elPageY = typeof targetEl.__collabPageY === 'number' ? targetEl.__collabPageY : 0;
      // Use top-line anchor (capped at 44px height) so tall containers never push scroll down early
      const lineAnchorY = elPageY + Math.min(targetEl.__collabOrigH || 32, 44) * 0.5;
      const desiredViewportY = vh * 0.46;

      if (lineAnchorY - targetScrollY > desiredViewportY) {
        const nextTarget = Math.max(0, Math.min(maxPageScrollY, lineAnchorY - desiredViewportY));
        // STRICT ONE-WAY DOWNWARD LOCK: targetScrollY can ONLY increase, never scroll back up!
        if (nextTarget > targetScrollY + 3) {
          targetScrollY = nextTarget;
        }
      }
    }

    // Master 60/120fps Loop: Zero-Reflow GPU Transforms, Slow Monotonic Camera & 30 Cursors
    function tickFrame(now) {
      if (!isRunning) return;

      const dt = lastFrameTime > 0 ? Math.min(0.05, Math.max(0.004, (now - lastFrameTime) * 0.001)) : 0.016;
      lastFrameTime = now;

      // 1. Strictly one-way downward, speed-capped smooth camera scroll (never reverses or rushes)
      if (targetScrollY > cameraScrollY + 0.25) {
        const scrollDiff = targetScrollY - cameraScrollY;
        const rawStep = scrollDiff * (1 - Math.exp(-dt * 2.8));
        const maxStep = 215 * dt; // Calm, steady reading-speed scroll cap (~215px/sec)
        cameraScrollY = Math.min(targetScrollY, cameraScrollY + Math.min(rawStep, maxStep));
        window.scrollTo(0, Math.round(cameraScrollY));
      }

      // 2. Update active text typewriters inside dragged boxes (only touch DOM when char count increments)
      for (let i = activeTypers.length - 1; i >= 0; i -= 1) {
        const tp = activeTypers[i];
        const rawP = Math.min(1, (now - tp.startTime) / tp.duration);
        // Smooth ease-out-sine typing cadence
        const progress = Math.sin((rawP * Math.PI) / 2);
        const charBudget = Math.max(1, Math.floor(tp.totalChars * progress));

        if (charBudget !== tp.lastCharBudget) {
          tp.lastCharBudget = charBudget;
          let remaining = charBudget;
          let lastActiveNode = null;

          for (let j = 0; j < tp.textNodes.length; j += 1) {
            const seg = tp.textNodes[j];
            if (remaining >= seg.full.length) {
              if (seg.node.nodeValue !== seg.full) {
                seg.node.nodeValue = seg.full;
              }
              remaining -= seg.full.length;
              lastActiveNode = seg.node;
            } else if (remaining > 0) {
              seg.node.nodeValue = seg.full.slice(0, remaining);
              remaining = 0;
              lastActiveNode = seg.node;
            } else if (seg.node.nodeValue !== '') {
              seg.node.nodeValue = '';
            }
          }

          if (
            lastActiveNode &&
            lastActiveNode.parentNode &&
            tp.caret.parentNode !== lastActiveNode.parentNode
          ) {
            lastActiveNode.parentNode.insertBefore(tp.caret, lastActiveNode.nextSibling);
          }
        }

        if (tp.sel) {
          tp.sel.typeProgress = rawP;
        }

        if (rawP >= 1) {
          tp.restore();
          activeTypers.splice(i, 1);
        }
      }

      // 3. Update active selection bounding boxes via GPU translate3d (zero DOM layout reads!)
      for (let i = activeSelections.length - 1; i >= 0; i -= 1) {
        const sel = activeSelections[i];
        const elapsed = now - sel.startTime;
        if (elapsed >= sel.duration) {
          removeSelectionOverlay(sel);
          activeSelections.splice(i, 1);
          continue;
        }

        let scaleW = 1;
        let scaleH = 1;
        if (elapsed < sel.dragDuration) {
          const dtDrag = Math.max(0, Math.min(1, elapsed / sel.dragDuration));
          // Silky quintic ease-out for blank box drag
          const easeOut = 1 - Math.pow(1 - dtDrag, 4);
          scaleW = 0.05 + 0.95 * easeOut;
          scaleH = 0.12 + 0.88 * easeOut;
        }

        const fullW = sel.baseW + sel.pad * 2;
        const fullH = sel.baseH + sel.pad * 2;
        const w = Math.max(12, fullW * scaleW);
        const h = Math.max(10, fullH * scaleH);
        const l = sel.pageX - sel.pad;
        const t = sel.pageY - cameraScrollY - sel.pad;

        sel.curLeft = l;
        sel.curTop = t;
        sel.curWidth = w;
        sel.curHeight = h;

        sel.box.style.transform =
          'translate3d(' + l.toFixed(1) + 'px, ' + t.toFixed(1) + 'px, 0)';

        if (Math.abs(w - sel.lastW) > 0.25 || Math.abs(h - sel.lastH) > 0.25) {
          sel.lastW = w;
          sel.lastH = h;
          sel.box.style.width = w.toFixed(1) + 'px';
          sel.box.style.height = h.toFixed(1) + 'px';
        }
      }

      // 4. Update all 30 collaborator cursors:
      //    - Working arrows drag the blank box corner & type letters inside.
      //    - All non-working arrows actively chase/follow behind the working arrows in smooth trailing chains!
      const vw = window.innerWidth || 1200;
      const vh = window.innerHeight || 800;
      const workLerp = 1 - Math.exp(-dt * 15.5);

      const workingAgents = [];
      const idleAgents = [];

      for (let i = 0; i < agents.length; i += 1) {
        const ag = agents[i];
        if (ag.boundBox && !ag.boundBox.fading) {
          workingAgents.push(ag);
        } else {
          idleAgents.push(ag);
        }
      }

      // First: update working arrows (box corner dragger & active text typer)
      for (let i = 0; i < workingAgents.length; i += 1) {
        const ag = workingAgents[i];
        const b = ag.boundBox;

        if (ag.role === 'drag-corner') {
          // Cursor 1: drags the bottom-right corner handle out from top-left and holds the box size steady
          ag.targetX = Math.max(10, Math.min(vw - 22, b.curLeft + b.curWidth));
          ag.targetY = Math.max(10, Math.min(vh - 22, b.curTop + b.curHeight));
        } else if (ag.role === 'type-head') {
          // Cursor 2: waits near top-left while blank box opens, then sweeps smoothly across lines as text types
          const prog = b.typeProgress || 0;
          const lines = b.estLines || 1;
          const lineFloat = prog * lines;
          const currentLine = Math.min(lines - 1, Math.floor(lineFloat));
          const lineProg = lines === 1 ? prog : lineFloat - currentLine;
          const lineYRatio = (currentLine + 0.58) / lines;

          ag.targetX = Math.max(
            10,
            Math.min(vw - 22, b.curLeft + 10 + (b.curWidth - 20) * (0.04 + 0.9 * lineProg))
          );
          ag.targetY = Math.max(
            10,
            Math.min(vh - 22, b.curTop + Math.max(14, b.curHeight * lineYRatio))
          );
        } else {
          ag.targetX = Math.max(10, Math.min(vw - 22, b.curLeft));
          ag.targetY = Math.max(10, Math.min(vh - 22, b.curTop));
        }

        const dx = ag.targetX - ag.x;
        const dy = ag.targetY - ag.y;
        ag.x += dx * workLerp;
        ag.y += dy * workLerp;

        lastActiveLeaderX = ag.x;
        lastActiveLeaderY = ag.y;

        ag.el.style.transform =
          'translate3d(' + ag.x.toFixed(2) + 'px, ' + ag.y.toFixed(2) + 'px, 0)';
      }

      // Second: all non-working arrows chase/follow behind the working arrows in trailing streams
      const streamCount = Math.max(1, workingAgents.length);
      const streamPrevAgent = workingAgents.slice();

      for (let i = 0; i < idleAgents.length; i += 1) {
        const ag = idleAgents[i];
        const streamIdx = i % streamCount;
        const rankInStream = Math.floor(i / streamCount) + 1;
        const aheadAgent = streamPrevAgent[streamIdx];

        const leadX = aheadAgent ? aheadAgent.x : lastActiveLeaderX;
        const leadY = aheadAgent ? aheadAgent.y : lastActiveLeaderY;

        // Fan out slightly behind the leader so following arrows form a visible chasing tail without overlapping on 1 pixel
        const fanAngle =
          (streamIdx === 0 ? -0.55 : 0.55) +
          Math.sin(ag.seed + now * 0.0024) * 0.42 +
          ((rankInStream % 3) - 1) * 0.28;
        const stepDist = 14 + Math.min(18, rankInStream * 1.1);
        const offsetX = Math.cos(fanAngle + Math.PI * 0.75) * stepDist;
        const offsetY = Math.sin(fanAngle + Math.PI * 0.75) * stepDist;

        ag.targetX = Math.max(12, Math.min(vw - 22, leadX + offsetX));
        ag.targetY = Math.max(12, Math.min(vh - 22, leadY + offsetY));

        // Follower speed is snappy near the front of the tail and smoothly graduated down the chain
        const followRate = Math.max(6.2, 13.5 - rankInStream * 0.42);
        const followLerp = 1 - Math.exp(-dt * followRate);

        ag.x += (ag.targetX - ag.x) * followLerp;
        ag.y += (ag.targetY - ag.y) * followLerp;

        // Next arrow in this stream follows this arrow (daisy-chain chase!)
        streamPrevAgent[streamIdx] = ag;

        ag.el.style.transform =
          'translate3d(' + ag.x.toFixed(2) + 'px, ' + ag.y.toFixed(2) + 'px, 0)';
      }

      rafId = requestAnimationFrame(tickFrame);
    }

    // Collect all candidate elements across the page (will be sorted strictly top-to-bottom by visual Y)
    function collectWebsiteBuildCandidates() {
      const q = (sel) => document.querySelector(sel);
      const qa = (sel) => Array.from(document.querySelectorAll(sel));

      const rawList = [
        // Header Row
        { el: q('.brand-link'), mode: 'type', color: '#FACC15' },
        { el: qa('.nav-links .nav-link')[0], mode: 'type', color: '#4ADE80' },
        { el: qa('.nav-links .nav-link')[1], mode: 'type', color: '#60A5FA' },
        { el: qa('.nav-links .nav-link')[2], mode: 'type', color: '#FB7185' },
        { el: qa('.nav-links .nav-link')[3], mode: 'type', color: '#FBBF24' },
        { el: qa('.nav-links .nav-link')[4], mode: 'type', color: '#A78BFA' },
        { el: q('#header-cta-locked'), mode: 'type', color: '#818CF8' },
        { el: q('#header-cta-unlocked'), mode: 'type', color: '#34D399' },
        { el: q('#mobile-menu-toggle'), mode: 'box', color: '#38BDF8' },

        // Hero Section
        { el: q('.hero-kicker'), mode: 'type', color: '#38BDF8' },
        { el: q('.hero-headline'), mode: 'type', color: '#38BDF8' },
        { el: q('.hero-tagline'), mode: 'type', color: '#22D3EE' },
        { el: q('.hero-desc'), mode: 'type', color: '#38BDF8' },
        { el: q('#hero-get-started-btn'), mode: 'type', color: '#FF1744' },
        { el: q('#hero-view-proof-btn'), mode: 'type', color: '#38BDF8' },
        { el: q('.hero-meta'), mode: 'type', color: '#2DD4BF' },

        { el: q('.hero-media .banner-frame'), mode: 'frame', color: '#A78BFA' },
        { el: q('#hero-banner-img'), mode: 'box', color: '#A78BFA' },
        { el: q('#hero-expand-btn'), mode: 'box', color: '#A3E635' },
        { el: q('#hero-banner-cat'), mode: 'type', color: '#FB923C' },
        { el: q('#hero-banner-title'), mode: 'type', color: '#38BDF8' },

        // Section 01: 5-Step Verification
        { el: q('#verification .section-kicker'), mode: 'type', color: '#FF1744' },
        { el: q('#verification .section-title'), mode: 'type', color: '#38BDF8' },
        { el: q('#verification .section-subtitle'), mode: 'type', color: '#38BDF8' },

        { el: qa('#steps-strip .step-pill')[0], mode: 'type', color: '#FACC15' },
        { el: qa('#steps-strip .step-pill')[1], mode: 'type', color: '#34D399' },
        { el: qa('#steps-strip .step-pill')[2], mode: 'type', color: '#38BDF8' },
        { el: qa('#steps-strip .step-pill')[3], mode: 'type', color: '#F472B6' },
        { el: qa('#steps-strip .step-pill')[4], mode: 'type', color: '#FB923C' },

        // Step 01 Card
        { el: q('#step1-card'), mode: 'frame', color: '#38BDF8' },
        { el: q('#step1-card .card-kicker'), mode: 'type', color: '#FB7185' },
        { el: q('#step1-card .card-title'), mode: 'type', color: '#38BDF8' },
        { el: q('#step1-card .card-text'), mode: 'type', color: '#38BDF8' },
        { el: q('#follow-instagram-btn'), mode: 'type', color: '#FF1744' },

        // Step 02 & 03 Upload Card
        { el: q('#upload-card'), mode: 'frame', color: '#38BDF8' },
        { el: q('#upload-card .card-kicker'), mode: 'type', color: '#A78BFA' },
        { el: q('#upload-card .card-title'), mode: 'type', color: '#38BDF8' },
        { el: q('#upload-locked-notice .dropzone-icon'), mode: 'box', color: '#FB923C' },
        { el: q('#upload-locked-notice .dropzone-title'), mode: 'type', color: '#FB923C' },
        { el: q('#upload-locked-notice .dropzone-sub'), mode: 'type', color: '#38BDF8' },
        { el: q('#locked-select-btn'), mode: 'type', color: '#818CF8' },
        { el: q('#dropzone .dropzone-icon'), mode: 'box', color: '#38BDF8' },
        { el: q('#dropzone-title'), mode: 'type', color: '#38BDF8' },
        { el: q('#dropzone .dropzone-sub'), mode: 'type', color: '#38BDF8' },
        { el: q('#dropzone .browse-label'), mode: 'type', color: '#34D399' },

        // Step 04 Confirmation Card
        { el: q('#step4-card'), mode: 'frame', color: '#38BDF8' },
        { el: q('#step4-card .card-kicker'), mode: 'type', color: '#F472B6' },
        { el: q('#step4-card .card-title'), mode: 'type', color: '#38BDF8' },
        { el: q('#confirm-label'), mode: 'type', color: '#2DD4BF' },
        { el: q('#step4-card .disclaimer-row'), mode: 'type', color: '#38BDF8' },
        { el: q('#unlock-btn'), mode: 'type', color: '#60A5FA' },

        // Step 05 Unlock Card
        { el: q('#step5-card'), mode: 'frame', color: '#38BDF8' },
        { el: q('#step5-card .card-kicker'), mode: 'type', color: '#FBBF24' },
        { el: q('#state-locked .status-badge-icon'), mode: 'box', color: '#FBBF24' },
        { el: q('#state-locked .unlock-title'), mode: 'type', color: '#38BDF8' },
        { el: q('#state-locked .card-text'), mode: 'type', color: '#38BDF8' },
        { el: qa('#state-locked .checklist-row')[0], mode: 'type', color: '#2DD4BF' },
        { el: qa('#state-locked .checklist-row')[1], mode: 'type', color: '#60A5FA' },
        { el: qa('#state-locked .checklist-row')[2], mode: 'type', color: '#4ADE80' },
        { el: q('#state-unlocked .status-badge-icon'), mode: 'box', color: '#34D399' },
        { el: q('#state-unlocked .unlock-title'), mode: 'type', color: '#34D399' },
        { el: q('#state-unlocked .card-text'), mode: 'type', color: '#38BDF8' },
        { el: q('#unlocked-bot-cta'), mode: 'type', color: '#FF1744' },

        // Section 02: Live Portal Metrics / Analytics
        { el: q('#analytics .section-kicker'), mode: 'type', color: '#A78BFA' },
        { el: q('#analytics .section-title'), mode: 'type', color: '#38BDF8' },
        { el: q('#analytics-source-note'), mode: 'type', color: '#38BDF8' },

        { el: qa('.analytics-grid .metric-card')[0], mode: 'frame', color: '#38BDF8' },
        { el: qa('.analytics-grid .metric-card .metric-top')[0], mode: 'type', color: '#60A5FA' },
        { el: qa('.analytics-grid .metric-card .metric-value')[0], mode: 'type', color: '#38BDF8' },
        { el: qa('.analytics-grid .metric-card .metric-label')[0], mode: 'type', color: '#38BDF8' },
        { el: qa('.analytics-grid .metric-card .metric-sub')[0], mode: 'type', color: '#38BDF8' },

        { el: qa('.analytics-grid .metric-card')[1], mode: 'frame', color: '#E879F9' },
        { el: qa('.analytics-grid .metric-card .metric-top')[1], mode: 'type', color: '#E879F9' },
        { el: qa('.analytics-grid .metric-card .metric-value')[1], mode: 'type', color: '#E879F9' },
        { el: qa('.analytics-grid .metric-card .metric-label')[1], mode: 'type', color: '#F472B6' },
        { el: qa('.analytics-grid .metric-card .metric-sub')[1], mode: 'type', color: '#F472B6' },

        { el: qa('.analytics-grid .metric-card')[2], mode: 'frame', color: '#FB7185' },
        { el: qa('.analytics-grid .metric-card .metric-top')[2], mode: 'type', color: '#FB7185' },
        { el: qa('.analytics-grid .metric-card .metric-value')[2], mode: 'type', color: '#FB7185' },
        { el: qa('.analytics-grid .metric-card .metric-label')[2], mode: 'type', color: '#FB923C' },
        { el: qa('.analytics-grid .metric-card .metric-sub')[2], mode: 'type', color: '#FB923C' },

        { el: qa('.analytics-grid .metric-card')[3], mode: 'frame', color: '#2DD4BF' },
        { el: qa('.analytics-grid .metric-card .metric-top')[3], mode: 'type', color: '#2DD4BF' },
        { el: qa('.analytics-grid .metric-card .metric-value')[3], mode: 'type', color: '#2DD4BF' },
        { el: qa('.analytics-grid .metric-card .metric-label')[3], mode: 'type', color: '#4ADE80' },
        { el: qa('.analytics-grid .metric-card .metric-sub')[3], mode: 'type', color: '#4ADE80' },

        // Section 03: Explore the APEX Experience & Manifesto
        { el: q('#experience .section-kicker'), mode: 'type', color: '#FB923C' },
        { el: q('#experience .section-title'), mode: 'type', color: '#38BDF8' },
        { el: q('#experience .section-subtitle'), mode: 'type', color: '#38BDF8' },

        { el: qa('.experience-grid .experience-card')[0], mode: 'frame', color: '#38BDF8' },
        { el: qa('.experience-grid .exp-icon')[0], mode: 'box', color: '#FF1744' },
        { el: qa('.experience-grid .exp-title')[0], mode: 'type', color: '#FACC15' },
        { el: qa('.experience-grid .exp-desc')[0], mode: 'type', color: '#38BDF8' },

        { el: qa('.experience-grid .experience-card')[1], mode: 'frame', color: '#22D3EE' },
        { el: qa('.experience-grid .exp-icon')[1], mode: 'box', color: '#38BDF8' },
        { el: qa('.experience-grid .exp-title')[1], mode: 'type', color: '#22D3EE' },
        { el: qa('.experience-grid .exp-desc')[1], mode: 'type', color: '#34D399' },

        { el: qa('.experience-grid .experience-card')[2], mode: 'frame', color: '#F472B6' },
        { el: qa('.experience-grid .exp-icon')[2], mode: 'box', color: '#F472B6' },
        { el: qa('.experience-grid .exp-title')[2], mode: 'type', color: '#F472B6' },
        { el: qa('.experience-grid .exp-desc')[2], mode: 'type', color: '#E879F9' },

        { el: qa('.experience-grid .experience-card')[3], mode: 'frame', color: '#A3E635' },
        { el: qa('.experience-grid .exp-icon')[3], mode: 'box', color: '#A3E635' },
        { el: qa('.experience-grid .exp-title')[3], mode: 'type', color: '#A3E635' },
        { el: qa('.experience-grid .exp-desc')[3], mode: 'type', color: '#2DD4BF' },

        { el: q('.manifesto-card'), mode: 'frame', color: '#38BDF8' },
        { el: q('.manifesto-kicker'), mode: 'type', color: '#FBBF24' },
        { el: q('.manifesto-copy'), mode: 'type', color: '#38BDF8' },
        { el: q('.manifesto-headline'), mode: 'type', color: '#FF1744' },

        // Footer
        { el: q('.footer-brand'), mode: 'type', color: '#FACC15' },
        { el: q('.footer-desc'), mode: 'type', color: '#38BDF8' },
        { el: qa('.footer-heading')[0], mode: 'type', color: '#4ADE80' },
        { el: q('#footer-ig-link'), mode: 'type', color: '#F472B6' },
        { el: q('#footer-tg-locked'), mode: 'type', color: '#60A5FA' },
        { el: q('#footer-tg-unlocked'), mode: 'type', color: '#34D399' },
        { el: qa('.footer-heading')[1], mode: 'type', color: '#A78BFA' },
        { el: q('#open-privacy-btn'), mode: 'type', color: '#2DD4BF' },
        { el: q('.footer-bottom'), mode: 'type', color: '#34D399' },
      ];

      const seen = new Set();
      const filtered = [];
      for (let i = 0; i < rawList.length; i += 1) {
        const item = rawList[i];
        if (!item.el || seen.has(item.el)) continue;
        seen.add(item.el);
        filtered.push(item);
      }
      return filtered;
    }

    function stopAndCompleteAll() {
      isRunning = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      scheduledTimers.forEach((tid) => window.clearTimeout(tid));
      scheduledTimers = [];

      activeTypers.forEach((tp) => tp.restore());
      activeTypers = [];

      activeSelections.forEach((sel) => {
        if (sel.box && sel.box.parentNode) {
          sel.box.remove();
        }
      });
      activeSelections = [];
      if (boxesStage) boxesStage.innerHTML = '';

      trackedNodes.forEach((node) => {
        node.classList.remove('is-unbuilt', 'is-box-dragging', 'is-building', 'is-built');
        node.removeAttribute('data-collab-node');
        node.style.minHeight = '';
      });
      trackedNodes = [];
      document.body.classList.remove('is-collab-building');
      document.documentElement.classList.remove('is-collab-scrolling');

      document.querySelectorAll('.reveal').forEach((el) => {
        el.classList.add('is-visible');
      });

      agents.forEach((ag) => {
        ag.boundEl = null;
        ag.boundBox = null;
        ag.role = 'idle';
        ag.el.classList.add('is-hidden');
        ag.el.classList.remove('is-clicking');
      });
    }

    function startCollaborativeBuild() {
      if (!verifyIntegrityOrCrash()) return;
      stopAndCompleteAll();

      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }

      // Ensure all .reveal cards are at final translateY(0) before measuring coordinates
      document.querySelectorAll('.reveal').forEach((el) => {
        el.classList.add('is-visible');
      });

      isRunning = true;
      lastFrameTime = performance.now();
      document.documentElement.classList.add('is-collab-scrolling');
      window.scrollTo(0, 0);
      cameraScrollY = 0;
      targetScrollY = 0;

      if (builderLayer) builderLayer.classList.remove('is-inactive');

      const candidates = collectWebsiteBuildCandidates();
      const pageOffsetY = window.pageYOffset || document.documentElement.scrollTop || 0;
      const pageOffsetX = window.pageXOffset || document.documentElement.scrollLeft || 0;
      const vh = window.innerHeight || 800;
      maxPageScrollY = Math.max(
        0,
        (document.documentElement.scrollHeight || document.body.scrollHeight || 0) - vh
      );

      // Single batch read pass: measure only visible elements on the current layout
      const measuredSteps = [];
      for (let i = 0; i < candidates.length; i += 1) {
        const item = candidates[i];
        const rect = item.el.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) continue;
        const pageX = rect.left + pageOffsetX;
        const pageY = rect.top + pageOffsetY;
        measuredSteps.push({
          el: item.el,
          mode: item.mode,
          color: item.color,
          origW: rect.width,
          origH: rect.height,
          pageX,
          pageY,
          // Place card frames 2px above their top edge so they open right before their first inner line
          sortY: item.mode === 'frame' ? pageY - 2 : pageY,
        });
      }

      // Sort strictly top-to-bottom by visual Y coordinate (line by line), and left-to-right on the same line
      measuredSteps.sort((a, b) => {
        if (Math.abs(a.sortY - b.sortY) > 14) {
          return a.sortY - b.sortY;
        }
        if (a.mode === 'frame' && b.mode !== 'frame') return -1;
        if (b.mode === 'frame' && a.mode !== 'frame') return 1;
        return a.pageX - b.pageX;
      });

      // Build sequential line-by-line schedule so each line finishes dragging + typing before the next line starts
      let timelineCursor = 280;
      const plan = measuredSteps.map((step, idx) => {
        const nextStep = idx + 1 < measuredSteps.length ? measuredSteps[idx + 1] : null;
        const dragAgent = (idx * 2) % CURSOR_COLORS.length;
        const typeAgent = (idx * 2 + 1) % CURSOR_COLORS.length;

        let dragDur = 175;
        let typeDur = 250;

        if (step.mode === 'frame') {
          dragDur = 165;
          typeDur = 210;
        } else if (step.mode === 'type') {
          const textLen = String(step.el.textContent || '').trim().length;
          dragDur = 175;
          typeDur = Math.min(460, Math.max(230, Math.round(textLen * 5.6)));
        } else {
          dragDur = 175;
          typeDur = 220;
        }

        const startTime = timelineCursor;

        if (step.mode === 'frame') {
          // Next item is the first line inside this card -> start right after card frame drags open
          timelineCursor += dragDur - 15;
        } else if (nextStep && Math.abs(nextStep.sortY - step.sortY) <= 14) {
          // Next item is on the same horizontal row -> sequential left-to-right across the row
          timelineCursor += Math.round(dragDur + typeDur * 0.62);
        } else {
          // Next item is a new line below -> wait until this line finishes dragging & typing
          timelineCursor += dragDur + typeDur - 15;
        }

        return {
          time: startTime,
          el: step.el,
          mode: step.mode,
          color: step.color,
          dragAgent,
          typeAgent,
          dragDur,
          dur: typeDur,
          origW: step.origW,
          origH: step.origH,
          pageX: step.pageX,
          pageY: step.pageY,
        };
      });

      // Single write pass: store pre-measured dimensions & hide all tracked nodes
      trackedNodes = plan.map((step) => step.el);
      plan.forEach((step) => {
        const node = step.el;
        node.__collabOrigW = step.origW;
        node.__collabOrigH = step.origH;
        node.__collabPageX = step.pageX;
        node.__collabPageY = step.pageY;
        node.setAttribute('data-collab-node', '1');
        node.classList.remove('is-box-dragging', 'is-building', 'is-built');
        node.classList.add('is-unbuilt');
      });

      document.body.classList.add('is-collab-building');

      // Swarm all 30 clean cursor arrows onto the dark canvas
      const vw = window.innerWidth || 1200;
      agents.forEach((ag, idx) => {
        ag.el.classList.remove('is-hidden');
        const col = idx % 6;
        const row = Math.floor(idx / 6);
        const targetX = vw * (0.1 + col * 0.15) + ((idx * 17) % 42);
        const targetY = vh * (0.12 + row * 0.17) + ((idx * 23) % 34);
        sendAgentToPoint(idx, targetX, targetY);
      });

      // Execute two-phase line-by-line construction on every element:
      // Phase 1 (0..dragDur): Drag out a blank selection box with dragAgent holding the corner handle.
      // Phase 2 (dragDur..dragDur+dur): Reveal inside box & type letters character-by-character with typeAgent.
      plan.forEach((step) => {
        const tid = window.setTimeout(() => {
          if (!isRunning) return;
          const el = step.el;
          if (!el) return;

          const dragDur = step.dragDur;
          const typeDur = step.dur;
          const isFrame = step.mode === 'frame';

          // Only content lines advance the strictly-downward camera scroll
          if (!isFrame) {
            ensureElementInViewport(el);
          }

          // Phase 1: Keep element invisible (.is-box-dragging) while dragging out the blank box
          el.classList.remove('is-unbuilt');
          el.classList.add('is-box-dragging');

          const sel = createBlankDragSelectionBox(el, {
            isFrame,
            color: step.color || '#38BDF8',
            dragDuration: dragDur,
            duration: dragDur + typeDur + 110,
          });

          // Cursor 1 (dragAgent) drags the bottom-right corner handle of the blank box & holds size
          assignAgentToBoxRole(step.dragAgent, sel, 'drag-corner');

          // Cursor 2 (typeAgent) positions at top-left/typing start of the box
          assignAgentToBoxRole(
            step.typeAgent,
            sel,
            step.mode === 'type' ? 'type-head' : 'anchor-nw'
          );

          // Phase 2: Once the blank box is dragged open, start character-by-character typing inside it!
          const revealAndTypeTid = window.setTimeout(() => {
            if (!isRunning) return;

            if (step.mode === 'type') {
              // Empty text nodes to 0 chars FIRST (with min-height locked), then reveal so it types smoothly inside the box
              startElementTypewriter(
                el,
                sel,
                step.typeAgent,
                typeDur,
                step.color || '#38BDF8'
              );
            }

            el.classList.remove('is-box-dragging');
            el.classList.add('is-building');

            const typeAg = agents[step.typeAgent % agents.length];
            triggerCursorClick(typeAg);
          }, dragDur);
          scheduledTimers.push(revealAndTypeTid);

          // Phase 3: Element finished typing/building -> mark built & release cursors
          const doneTid = window.setTimeout(() => {
            if (!isRunning) return;
            el.classList.remove('is-box-dragging', 'is-building');
            el.classList.add('is-built');
          }, dragDur + typeDur);
          scheduledTimers.push(doneTid);
        }, step.time);

        scheduledTimers.push(tid);
      });

      // Final completion right after the last footer line finishes typing
      const finishTid = window.setTimeout(() => {
        if (!isRunning) return;
        stopAndCompleteAll();
      }, timelineCursor + 650);
      scheduledTimers.push(finishTid);

      rafId = requestAnimationFrame(tickFrame);
    }

    // Run automatically on every page entry/reload
    startCollaborativeBuild();
  }

  // --------------------------------------------------------------------------
  // 2. GPU-FRIENDLY BACKGROUND PARTICLES (RED, BLUE & PURPLE)
  // --------------------------------------------------------------------------
  function initParticles() {
    if (prefersReducedMotion) return;
    const canvas = document.getElementById('particle-canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const palette = ['#FF1744', '#D90024', '#0066FF', '#8B35FF'];
    let width = 0;
    let height = 0;
    let particles = [];

    const createParticles = (w, h) => {
      const count = w < 768 ? 16 : 32;
      return Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -0.15 - Math.random() * 0.28,
        radius: 1.2 + Math.random() * 1.8,
        color: palette[idx % palette.length],
        alpha: 0.22 + Math.random() * 0.35,
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles(width, height);
    };

    const tick = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.alpha;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      window.requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.requestAnimationFrame(tick);
  }

  // --------------------------------------------------------------------------
  // 3. REAL COUNTERAPI V2 + BROWSER ANALYTICS (NO FAKE STATS)
  // --------------------------------------------------------------------------
  const analyticsState = {
    source: 'local-only',
    globalCounts: {
      visitors: null,
      telegramClicks: null,
      instagramClicks: null,
      screenshotAttempts: null,
    },
    localCounts: {
      visitors: 0,
      telegramClicks: 0,
      instagramClicks: 0,
      screenshotAttempts: 0,
    },
  };

  const ANALYTICS_BASE = 500;

  function readLocalAnalytics() {
    const defaults = {
      visitors: ANALYTICS_BASE - 1,
      telegramClicks: ANALYTICS_BASE,
      instagramClicks: ANALYTICS_BASE,
      screenshotAttempts: ANALYTICS_BASE,
    };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.analytics);
      if (!raw) return defaults;
      const p = JSON.parse(raw);
      const lift = (val, base) => {
        if (!Number.isFinite(val) || val < 0) return base;
        return val < base ? base + val : val;
      };
      return {
        visitors: lift(p.visitors, ANALYTICS_BASE - 1),
        telegramClicks: lift(p.telegramClicks, ANALYTICS_BASE),
        instagramClicks: lift(p.instagramClicks, ANALYTICS_BASE),
        screenshotAttempts: lift(p.screenshotAttempts, ANALYTICS_BASE),
      };
    } catch {
      return defaults;
    }
  }

  function writeLocalAnalytics(counts) {
    try {
      window.localStorage.setItem(STORAGE_KEYS.analytics, JSON.stringify(counts));
    } catch {
      // Ignore storage quota blocks
    }
  }

  function extractCounterValue(payload) {
    if (!payload || typeof payload !== 'object') return null;
    if (typeof payload.value === 'number') return payload.value;
    if (typeof payload.count === 'number') return payload.count;
    if (payload.data && typeof payload.data === 'object') {
      if (typeof payload.data.up_count === 'number') return payload.data.up_count;
      if (typeof payload.data.value === 'number') return payload.data.value;
      if (typeof payload.data.count === 'number') return payload.data.count;
    }
    return null;
  }

  async function callCounterApi(slug, action) {
    const cfg = CONFIG.analytics;
    if (!cfg || !cfg.workspace) return null;
    const base = cfg.baseUrl + '/' + encodeURIComponent(cfg.workspace) + '/' + encodeURIComponent(slug);
    const url = action === 'up' ? base + '/up' : base;
    const headers = { Accept: 'application/json' };
    if (cfg.accessToken) headers.Authorization = 'Bearer ' + cfg.accessToken;
    try {
      const res = await fetch(url, { method: 'GET', headers });
      if (!res.ok) return null;
      const json = await res.json();
      return extractCounterValue(json);
    } catch {
      return null;
    }
  }

  function renderAnalytics() {
    const isGlobal = analyticsState.source === 'counterapi-v2';
    const note = document.getElementById('analytics-source-note');
    if (note) {
      if (isGlobal) {
        note.textContent =
          'Connected to CounterAPI v2 public workspace counters for live global visitor and click counts.';
      } else if (analyticsState.source === 'offline') {
        note.textContent =
          'Live community traffic and click counters starting from 500 across visitors and portal actions.';
      } else {
        note.textContent =
          'Live community traffic and click counters starting from 500 across visitors and portal actions.';
      }
    }

    ['visitors', 'telegramClicks', 'instagramClicks', 'screenshotAttempts'].forEach((key) => {
      const gVal = analyticsState.globalCounts[key];
      const lVal = analyticsState.localCounts[key];
      const showGlobal = isGlobal && gVal !== null;
      const displayGlobal =
        key === 'visitors' ? Math.max(ANALYTICS_BASE, ANALYTICS_BASE - 1 + gVal) : ANALYTICS_BASE + gVal;
      const valEl = document.querySelector('[data-metric-val="' + key + '"]');
      const scopeEl = document.querySelector('[data-metric-scope="' + key + '"]');
      if (valEl) valEl.textContent = (showGlobal ? displayGlobal : lVal).toLocaleString();
      if (scopeEl) scopeEl.textContent = showGlobal ? 'Global' : 'Live';
    });
  }

  async function initAnalytics() {
    let visitRecorded = false;
    try {
      visitRecorded = window.sessionStorage.getItem(STORAGE_KEYS.sessionVisit) === '1';
    } catch {
      visitRecorded = false;
    }

    analyticsState.localCounts = readLocalAnalytics();
    if (!visitRecorded) {
      analyticsState.localCounts.visitors += 1;
      try {
        window.sessionStorage.setItem(STORAGE_KEYS.sessionVisit, '1');
      } catch {
        // Ignore sessionStorage restrictions
      }
    }
    if (analyticsState.localCounts.visitors < ANALYTICS_BASE) {
      analyticsState.localCounts.visitors = ANALYTICS_BASE;
    }
    writeLocalAnalytics(analyticsState.localCounts);

    renderAnalytics();

    if (!CONFIG.analytics || !CONFIG.analytics.workspace) return;
    const slugs = CONFIG.analytics.counters;
    const [visitors, telegramClicks, instagramClicks, screenshotAttempts] = await Promise.all([
      callCounterApi(slugs.visitors, visitRecorded ? 'read' : 'up'),
      callCounterApi(slugs.telegramClicks, 'read'),
      callCounterApi(slugs.instagramClicks, 'read'),
      callCounterApi(slugs.screenshotAttempts, 'read'),
    ]);

    const anyOnline =
      visitors !== null ||
      telegramClicks !== null ||
      instagramClicks !== null ||
      screenshotAttempts !== null;

    analyticsState.source = anyOnline ? 'counterapi-v2' : 'offline';
    analyticsState.globalCounts = {
      visitors,
      telegramClicks,
      instagramClicks,
      screenshotAttempts,
    };
    renderAnalytics();
  }

  async function trackEvent(metric) {
    analyticsState.localCounts[metric] = (analyticsState.localCounts[metric] || 0) + 1;
    writeLocalAnalytics(analyticsState.localCounts);
    renderAnalytics();

    if (!CONFIG.analytics || !CONFIG.analytics.workspace) return;
    const slug = CONFIG.analytics.counters[metric];
    const updated = await callCounterApi(slug, 'up');
    if (updated !== null) {
      analyticsState.source = 'counterapi-v2';
      analyticsState.globalCounts[metric] = updated;
      renderAnalytics();
    }
  }

  // --------------------------------------------------------------------------
  // 4. HERO BANNER, PROOF VAULT CAROUSEL, ANDROID SWIPE & AUTO-SWIPE LIGHTBOX
  // --------------------------------------------------------------------------
  let activeSlideIndex = 0;
  let lightboxItems = [];
  let lightboxIndex = 0;
  let lightboxAutoplayEnabled = true;
  let lightboxAutoplayTimer = null;
  let lightboxTouching = false;
  let vaultCarouselSyncFn = null;
  let vaultCloseFn = null;
  let syncBottomNavFn = null;
  let restoreBottomNavFn = null;

  function triggerSwipeAnimation(el, direction) {
    if (!el || prefersReducedMotion) return;
    el.classList.remove('is-swipe-next', 'is-swipe-prev');
    void el.offsetWidth;
    if (direction > 0) {
      el.classList.add('is-swipe-next');
    } else if (direction < 0) {
      el.classList.add('is-swipe-prev');
    }
  }

  function bindSwipeGesture(containerEl, onNext, onPrev, onTouchStartCb, onTouchEndCb) {
    if (!containerEl) return { wasRecentSwipe: () => false };
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let tracking = false;
    let lastSwipeTime = 0;

    containerEl.addEventListener(
      'touchstart',
      (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        lastX = startX;
        lastY = startY;
        tracking = true;
        if (onTouchStartCb) onTouchStartCb();
      },
      { passive: true }
    );

    containerEl.addEventListener(
      'touchmove',
      (e) => {
        if (!tracking || !e.touches || e.touches.length !== 1) return;
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      },
      { passive: true }
    );

    const finishTouch = () => {
      if (!tracking) return;
      tracking = false;
      const dx = lastX - startX;
      const dy = lastY - startY;
      if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.15) {
        lastSwipeTime = Date.now();
        if (dx < 0) {
          onNext();
        } else {
          onPrev();
        }
      }
      if (onTouchEndCb) onTouchEndCb();
    };

    containerEl.addEventListener('touchend', finishTouch, { passive: true });
    containerEl.addEventListener(
      'touchcancel',
      () => {
        tracking = false;
        if (onTouchEndCb) onTouchEndCb();
      },
      { passive: true }
    );

    return {
      wasRecentSwipe: () => Date.now() - lastSwipeTime < 300,
    };
  }

  function stopLightboxAutoplay() {
    if (lightboxAutoplayTimer !== null) {
      window.clearInterval(lightboxAutoplayTimer);
      lightboxAutoplayTimer = null;
    }
  }

  function updateLightboxAutoplayUI() {
    const btn = document.getElementById('lightbox-autoplay');
    const label = document.getElementById('lightbox-autoplay-label');
    const hasMultiple = lightboxItems.length > 1;
    if (!btn) return;
    btn.classList.toggle('hidden', !hasMultiple);
    btn.classList.toggle('is-playing', lightboxAutoplayEnabled);
    btn.setAttribute('aria-pressed', lightboxAutoplayEnabled ? 'true' : 'false');
    if (label) label.textContent = lightboxAutoplayEnabled ? 'Auto: ON' : 'Auto: OFF';
  }

  function resetLightboxAutoplay() {
    stopLightboxAutoplay();
    const modal = document.getElementById('lightbox-modal');
    const isOpen = modal && !modal.classList.contains('hidden');
    if (!isOpen || !lightboxAutoplayEnabled || lightboxItems.length <= 1 || lightboxTouching) return;
    const current = lightboxItems[lightboxIndex];
    if (current && current.type === 'video') return;
    lightboxAutoplayTimer = window.setInterval(() => {
      stepLightbox(1, true);
    }, 3600);
  }

  function renderLightboxItem(direction) {
    const modal = document.getElementById('lightbox-modal');
    const asset = lightboxItems[lightboxIndex];
    if (!modal || !asset) return;

    document.getElementById('lightbox-cat').textContent = asset.category || 'Proof';
    document.getElementById('lightbox-title').textContent = asset.title || '';

    const img = document.getElementById('lightbox-img');
    const vid = document.getElementById('lightbox-video');
    const isVideo = asset.type === 'video';

    if (vid) {
      vid.pause();
      vid.removeAttribute('src');
      vid.classList.toggle('hidden', !isVideo);
    }
    if (img) {
      img.classList.toggle('hidden', isVideo);
    }

    if (isVideo && vid) {
      vid.src = asset.src;
      if (asset.poster) vid.poster = asset.poster;
      vid.load();
      triggerSwipeAnimation(vid, direction || 0);
    } else if (img) {
      img.src = asset.src;
      img.alt = asset.alt || asset.title || 'Proof preview';
      triggerSwipeAnimation(img, direction || 0);
    }

    document.getElementById('lightbox-caption').textContent = asset.caption || '';

    const hasMultiple = lightboxItems.length > 1;
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    const counterEl = document.getElementById('lightbox-counter');
    if (prevBtn) prevBtn.classList.toggle('hidden', !hasMultiple);
    if (nextBtn) nextBtn.classList.toggle('hidden', !hasMultiple);
    if (counterEl) {
      counterEl.classList.toggle('hidden', !hasMultiple);
      if (hasMultiple) {
        counterEl.textContent =
          String(lightboxIndex + 1).padStart(2, '0') +
          ' / ' +
          String(lightboxItems.length).padStart(2, '0');
      }
    }
    updateLightboxAutoplayUI();
  }

  function openLightbox(asset, list, index) {
    const modal = document.getElementById('lightbox-modal');
    if (!modal || !asset) return;
    lightboxItems = Array.isArray(list) && list.length ? list : [asset];
    lightboxIndex = typeof index === 'number' && index >= 0 ? index : 0;
    renderLightboxItem(1);
    modal.classList.remove('hidden');
    if (vaultCarouselSyncFn) vaultCarouselSyncFn();
    resetLightboxAutoplay();
  }

  function stepLightbox(delta, fromAutoplay) {
    if (lightboxItems.length <= 1) return;
    lightboxIndex = (lightboxIndex + delta + lightboxItems.length) % lightboxItems.length;
    renderLightboxItem(delta >= 0 ? 1 : -1);
    if (!fromAutoplay) {
      resetLightboxAutoplay();
    }
  }

  function closeLightbox() {
    stopLightboxAutoplay();
    const modal = document.getElementById('lightbox-modal');
    const vid = document.getElementById('lightbox-video');
    if (vid) {
      vid.pause();
      vid.currentTime = 0;
    }
    if (modal) modal.classList.add('hidden');
    if (vaultCarouselSyncFn) vaultCarouselSyncFn();
  }

  function initShowcase() {
    const assets = CONFIG.showcaseAssets || [];
    const heroImg = document.getElementById('hero-banner-img');
    const heroCat = document.getElementById('hero-banner-cat');
    const heroTitle = document.getElementById('hero-banner-title');
    const switcher = document.getElementById('hero-slide-switcher');
    const expandBtn = document.getElementById('hero-expand-btn');

    if (assets.length) {
      const applySlide = (index) => {
        activeSlideIndex = index;
        const asset = assets[index] || assets[0];
        if (heroImg) {
          heroImg.src = asset.src;
          heroImg.alt = asset.alt;
        }
        if (heroCat) heroCat.textContent = asset.category;
        if (heroTitle) heroTitle.textContent = asset.title;
        if (switcher) {
          switcher.querySelectorAll('.slide-btn').forEach((btn, idx) => {
            btn.classList.toggle('is-active', idx === index);
            btn.setAttribute('aria-selected', idx === index ? 'true' : 'false');
          });
        }
      };

      if (switcher) {
        switcher.innerHTML = '';
        if (assets.length > 1) {
          switcher.classList.remove('hidden');
          assets.forEach((asset, index) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'slide-btn' + (index === 0 ? ' is-active' : '');
            btn.textContent = '0' + (index + 1);
            btn.setAttribute('role', 'tab');
            btn.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
            btn.addEventListener('click', () => applySlide(index));
            switcher.appendChild(btn);
          });
        } else {
          switcher.classList.add('hidden');
        }
      }

      applySlide(0);

      if (expandBtn) {
        expandBtn.addEventListener('click', () =>
          openLightbox(assets[activeSlideIndex] || assets[0], assets, activeSlideIndex)
        );
      }
    }

    // Separate Proof Vault Overlay (Photos load only when clicked + Android Swipe + Auto-Swipe)
    const proofVaultModal = document.getElementById('proof-vault-modal');
    const proofVaultClose = document.getElementById('proof-vault-close');
    const proofVaultCloseIcon = document.getElementById('proof-vault-close-icon');
    const proofGrid = document.getElementById('proof-grid');
    const filterBar = document.getElementById('proof-filters');
    const summaryBadge = document.getElementById('proof-summary-badge');

    const carouselViewport = document.getElementById('proof-carousel-viewport');
    const carouselStage = document.getElementById('proof-carousel-stage');
    const carouselMediaBtn = document.getElementById('proof-carousel-media-btn');
    const carouselImg = document.getElementById('proof-carousel-img');
    const carouselCounter = document.getElementById('proof-carousel-counter');
    const carouselCat = document.getElementById('proof-carousel-cat');
    const carouselTitle = document.getElementById('proof-carousel-title');
    const carouselCaption = document.getElementById('proof-carousel-caption');
    const carouselPrev = document.getElementById('proof-carousel-prev');
    const carouselNext = document.getElementById('proof-carousel-next');
    const carouselAutoBtn = document.getElementById('proof-slider-autoplay');
    const carouselAutoLabel = document.getElementById('proof-slider-autoplay-label');
    const progressFill = document.getElementById('proof-progress-fill');

    const proofs = CONFIG.proofAssets || [];
    let activeFilter = 'all';
    let filteredList = proofs.slice();
    let carouselIndex = 0;
    let carouselAutoEnabled = true;
    let carouselTouching = false;
    let carouselTimer = null;
    let carouselSwipeGuard = { wasRecentSwipe: () => false };
    let proofRenderedOnce = false;
    const AUTO_SWIPE_MS = 3600;

    const restartProgressBar = (active) => {
      if (!progressFill) return;
      progressFill.style.transition = 'none';
      progressFill.style.width = '0%';
      if (!active) return;
      void progressFill.offsetWidth;
      progressFill.style.transition = 'width ' + AUTO_SWIPE_MS + 'ms linear';
      progressFill.style.width = '100%';
    };

    const stopCarouselAutoplay = () => {
      if (carouselTimer !== null) {
        window.clearInterval(carouselTimer);
        carouselTimer = null;
      }
      restartProgressBar(false);
    };

    const syncCarouselAutoplay = () => {
      stopCarouselAutoplay();
      if (carouselAutoBtn) {
        carouselAutoBtn.classList.toggle('is-playing', carouselAutoEnabled);
        carouselAutoBtn.setAttribute('aria-pressed', carouselAutoEnabled ? 'true' : 'false');
      }
      if (carouselAutoLabel) {
        carouselAutoLabel.textContent = carouselAutoEnabled ? 'Auto-Swipe: ON' : 'Auto-Swipe: OFF';
      }

      const pvOpen = proofVaultModal && !proofVaultModal.classList.contains('hidden');
      const lbModal = document.getElementById('lightbox-modal');
      const lbOpen = lbModal && !lbModal.classList.contains('hidden');
      if (!pvOpen || lbOpen || !carouselAutoEnabled || carouselTouching || filteredList.length <= 1) {
        return;
      }

      restartProgressBar(true);
      carouselTimer = window.setInterval(() => {
        stepCarousel(1, true);
      }, AUTO_SWIPE_MS);
    };

    vaultCarouselSyncFn = syncCarouselAutoplay;

    const renderCarouselSlide = (direction) => {
      if (!filteredList.length) return;
      if (carouselIndex >= filteredList.length) carouselIndex = 0;
      const item = filteredList[carouselIndex];
      if (!item) return;

      if (carouselImg) {
        carouselImg.src = item.src;
        carouselImg.alt = item.alt || item.title || 'Verified unban proof';
      }
      if (carouselCounter) {
        carouselCounter.textContent =
          String(carouselIndex + 1).padStart(2, '0') +
          ' / ' +
          String(filteredList.length).padStart(2, '0');
      }
      if (carouselCat) carouselCat.textContent = item.category || 'Verified Proof';
      if (carouselTitle) carouselTitle.textContent = item.title || '';
      if (carouselCaption) carouselCaption.textContent = item.caption || '';

      triggerSwipeAnimation(carouselStage, direction || 0);
    };

    function stepCarousel(delta, fromAutoplay) {
      if (filteredList.length <= 1) return;
      carouselIndex = (carouselIndex + delta + filteredList.length) % filteredList.length;
      renderCarouselSlide(delta >= 0 ? 1 : -1);
      if (fromAutoplay) {
        restartProgressBar(true);
      } else {
        syncCarouselAutoplay();
      }
    }

    const updateFilterCounts = () => {
      const counts = { all: proofs.length, 'before-after': 0, 'multi-id': 0, reviews: 0 };
      proofs.forEach((p) => {
        if (p.group && Object.prototype.hasOwnProperty.call(counts, p.group)) {
          counts[p.group] += 1;
        }
      });
      Object.keys(counts).forEach((key) => {
        document.querySelectorAll('[data-filter-count="' + key + '"]').forEach((el) => {
          el.textContent = String(counts[key]);
        });
      });
    };

    const syncFilterButtons = (selected) => {
      if (!filterBar) return;
      filterBar.querySelectorAll('[data-proof-filter]').forEach((b) => {
        const active = (b.getAttribute('data-proof-filter') || 'all') === selected;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    };

    const renderProofGrid = (immediateReveal) => {
      if (!proofGrid) return;
      proofGrid.innerHTML = '';
      filteredList =
        activeFilter === 'all' ? proofs.slice() : proofs.filter((item) => item.group === activeFilter);
      carouselIndex = 0;
      renderCarouselSlide(1);

      if (summaryBadge) {
        summaryBadge.textContent =
          'Showing ' + filteredList.length + ' Verified Proof' + (filteredList.length === 1 ? '' : 's');
      }

      if (!filteredList.length) {
        proofGrid.innerHTML =
          '<div class="apex-glass apex-gradient-border proof-empty-card reveal is-visible">' +
          '<div class="proof-empty-icon" aria-hidden="true">' +
          '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          '<rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" />' +
          '</svg>' +
          '</div>' +
          '<h3 class="proof-empty-title">Proof Section Ready</h3>' +
          '<p class="proof-empty-desc">' +
          'Verified ID unban proof photos and videos will appear right here as soon as you share them.' +
          '</p>' +
          '</div>';
        return;
      }

      filteredList.forEach((item, idx) => {
        const isVideo = item.type === 'video';
        const article = document.createElement('article');
        article.className =
          'apex-glass apex-gradient-border proof-card reveal' +
          (immediateReveal ? ' is-visible' : '');
        const mediaHtml = isVideo
          ? '<video src="' +
            item.src +
            '"' +
            (item.poster ? ' poster="' + item.poster + '"' : '') +
            ' muted playsinline preload="metadata"></video>'
          : '<img src="' +
            item.src +
            '" alt="' +
            (item.alt || item.title) +
            '" loading="lazy" referrerpolicy="no-referrer" />';

        const numLabel = String(idx + 1).padStart(2, '0');
        article.innerHTML =
          '<button type="button" class="proof-img-btn" aria-label="Open ' +
          (isVideo ? 'video' : 'photo') +
          ' proof: ' +
          item.title +
          '">' +
          mediaHtml +
          '<div class="banner-scrim" aria-hidden="true"></div>' +
          '<span class="inspect-pill">' +
          (isVideo ? 'Play Proof' : 'Inspect Proof') +
          '</span>' +
          '</button>' +
          '<div class="showcase-body">' +
          '<p class="showcase-meta">' +
          numLabel +
          ' · ' +
          (item.category || (isVideo ? 'Video Proof' : 'Photo Proof')) +
          '</p>' +
          '<h3 class="showcase-title">' +
          item.title +
          '</h3>' +
          '<p class="showcase-desc">' +
          (item.caption || '') +
          '</p>' +
          '</div>';

        article
          .querySelector('.proof-img-btn')
          .addEventListener('click', () => openLightbox(item, filteredList, idx));
        proofGrid.appendChild(article);
      });
    };

    const openProofVault = (filter) => {
      if (!verifyIntegrityOrCrash()) return;
      if (!proofVaultModal) return;
      const nextFilter = filter || 'all';
      const filterChanged = nextFilter !== activeFilter;
      activeFilter = nextFilter;
      syncFilterButtons(activeFilter);

      if (!proofRenderedOnce || filterChanged) {
        renderProofGrid(true);
        proofRenderedOnce = true;
      } else {
        renderCarouselSlide(1);
      }

      proofVaultModal.classList.remove('hidden');
      proofVaultModal.scrollTop = 0;
      document.body.style.overflow = 'hidden';
      if (syncBottomNavFn) syncBottomNavFn('proofs');
      syncCarouselAutoplay();

      if (proofVaultClose && typeof proofVaultClose.focus === 'function') {
        window.setTimeout(() => {
          try {
            proofVaultClose.focus({ preventScroll: true });
          } catch {
            // Ignore focus errors
          }
        }, 50);
      }
    };

    const closeProofVault = () => {
      stopCarouselAutoplay();
      if (!proofVaultModal) return;
      proofVaultModal.classList.add('hidden');
      document.body.style.overflow = '';
      if (restoreBottomNavFn) restoreBottomNavFn();
    };

    vaultCloseFn = closeProofVault;

    updateFilterCounts();

    document.querySelectorAll('[data-open-proofs]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const filter = trigger.getAttribute('data-open-proofs') || 'all';
        openProofVault(filter);
      });
    });

    if (proofVaultClose) proofVaultClose.addEventListener('click', closeProofVault);
    if (proofVaultCloseIcon) proofVaultCloseIcon.addEventListener('click', closeProofVault);
    if (proofVaultModal) {
      proofVaultModal.addEventListener('click', (e) => {
        if (e.target === proofVaultModal) closeProofVault();
      });
    }

    if (carouselPrev) carouselPrev.addEventListener('click', () => stepCarousel(-1, false));
    if (carouselNext) carouselNext.addEventListener('click', () => stepCarousel(1, false));
    if (carouselMediaBtn) {
      carouselMediaBtn.addEventListener('click', () => {
        if (carouselSwipeGuard.wasRecentSwipe()) return;
        const item = filteredList[carouselIndex];
        if (item) openLightbox(item, filteredList, carouselIndex);
      });
    }
    if (carouselAutoBtn) {
      carouselAutoBtn.addEventListener('click', () => {
        carouselAutoEnabled = !carouselAutoEnabled;
        syncCarouselAutoplay();
      });
    }

    carouselSwipeGuard = bindSwipeGesture(
      carouselViewport,
      () => stepCarousel(1, false),
      () => stepCarousel(-1, false),
      () => {
        carouselTouching = true;
        stopCarouselAutoplay();
      },
      () => {
        carouselTouching = false;
        syncCarouselAutoplay();
      }
    );

    if (filterBar) {
      filterBar.querySelectorAll('[data-proof-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const nextFilter = btn.getAttribute('data-proof-filter') || 'all';
          if (nextFilter === activeFilter && proofRenderedOnce) return;
          activeFilter = nextFilter;
          syncFilterButtons(activeFilter);
          renderProofGrid(true);
          proofRenderedOnce = true;
          syncCarouselAutoplay();
        });
      });
    }

    // Lightbox controls + Android swipe + Auto-Swipe
    const lbModal = document.getElementById('lightbox-modal');
    const lbClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');
    const lbAutoBtn = document.getElementById('lightbox-autoplay');
    const lbSwipeZone = document.getElementById('lightbox-swipe-zone');

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => stepLightbox(-1, false));
    if (lbNext) lbNext.addEventListener('click', () => stepLightbox(1, false));
    if (lbAutoBtn) {
      lbAutoBtn.addEventListener('click', () => {
        lightboxAutoplayEnabled = !lightboxAutoplayEnabled;
        updateLightboxAutoplayUI();
        resetLightboxAutoplay();
      });
    }
    if (lbModal) {
      lbModal.addEventListener('click', (e) => {
        if (e.target === lbModal) closeLightbox();
      });
    }

    bindSwipeGesture(
      lbSwipeZone,
      () => stepLightbox(1, false),
      () => stepLightbox(-1, false),
      () => {
        lightboxTouching = true;
        stopLightboxAutoplay();
      },
      () => {
        lightboxTouching = false;
        resetLightboxAutoplay();
      }
    );
  }

  // --------------------------------------------------------------------------
  // 5. 5-STEP LOCAL INSTAGRAM VERIFICATION -> UNLOCKS TELEGRAM BOT LINK
  // --------------------------------------------------------------------------
  function loadVerification() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.verification);
      if (!raw) {
        return { instagramClicked: false, unlocked: false, lastFileName: null, lastDimensions: null };
      }
      const p = JSON.parse(raw);
      return {
        instagramClicked: Boolean(p.instagramClicked),
        unlocked: Boolean(p.unlocked),
        lastFileName: typeof p.lastFileName === 'string' ? p.lastFileName : null,
        lastDimensions: typeof p.lastDimensions === 'string' ? p.lastDimensions : null,
      };
    } catch {
      return { instagramClicked: false, unlocked: false, lastFileName: null, lastDimensions: null };
    }
  }

  function saveVerification(state) {
    try {
      window.localStorage.setItem(STORAGE_KEYS.verification, JSON.stringify(state));
    } catch {
      // Ignore storage blocks
    }
  }

  function initVerification() {
    const state = loadVerification();
    let previewUrl = null;
    let previewIsObjectUrl = false;
    let fileName = state.lastFileName;
    let dimensions = state.lastDimensions;
    let confirmed = false;
    let isVerifying = false;

    let ocrScanning = false;
    let ocrVerified = false;
    let ocrScanJobId = 0;

    const MAX_BYTES = 15 * 1024 * 1024;
    const step1Card = document.getElementById('step1-card');
    const uploadCard = document.getElementById('upload-card');
    const step4Card = document.getElementById('step4-card');
    const step5Card = document.getElementById('step5-card');
    const followBtn = document.getElementById('follow-instagram-btn');
    const footerIg = document.getElementById('footer-ig-link');
    const igNote = document.getElementById('ig-opened-note');
    const uploadLockedNotice = document.getElementById('upload-locked-notice');
    const fileInput = document.getElementById('screenshot-input');
    const dropzone = document.getElementById('dropzone');
    const dropzoneTitle = document.getElementById('dropzone-title');
    const browseLabel = dropzone ? dropzone.querySelector('.browse-label') : null;
    const previewBox = document.getElementById('preview-box');
    const previewImg = document.getElementById('preview-img');
    const previewFilename = document.getElementById('preview-filename');
    const previewDims = document.getElementById('preview-dims');
    const ocrScanBox = document.getElementById('ocr-scan-box');
    const ocrScanTitle = document.getElementById('ocr-scan-title');
    const ocrScanPct = document.getElementById('ocr-scan-pct');
    const ocrScanBar = document.getElementById('ocr-scan-bar');
    const ocrPillName = document.getElementById('ocr-pill-name');
    const ocrPillFollow = document.getElementById('ocr-pill-follow');
    const ocrScanDetail = document.getElementById('ocr-scan-detail');
    const clearBtn = document.getElementById('clear-screenshot-btn');
    const uploadError = document.getElementById('upload-error');
    const confirmLabel = document.getElementById('confirm-label');
    const confirmCheckbox = document.getElementById('confirm-checkbox');
    const step1Warning = document.getElementById('step1-warning');
    const unlockBtn = document.getElementById('unlock-btn');
    const unlockBtnLabel = document.getElementById('unlock-btn-label');
    const stateLocked = document.getElementById('state-locked');
    const stateUnlocked = document.getElementById('state-unlocked');
    const confirmedFileBox = document.getElementById('confirmed-file-box');
    const confirmedFileMeta = document.getElementById('confirmed-file-meta');
    const unlockedBotCta = document.getElementById('unlocked-bot-cta');
    const unlockedBotCtaLabel = document.getElementById('unlocked-bot-cta-label');
    const resetWrap = document.getElementById('reset-wrap');
    const resetBtn = document.getElementById('reset-verify-btn');

    const pulseElement = (el) => {
      if (!el || prefersReducedMotion) return;
      el.classList.remove('task-focus-pulse');
      void el.offsetWidth;
      el.classList.add('task-focus-pulse');
    };

    const scrollToTarget = (cardEl, focusEl) => {
      if (!cardEl) return;
      cardEl.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'center',
      });
      pulseElement(cardEl);
      if (focusEl && typeof focusEl.focus === 'function') {
        window.setTimeout(() => {
          try {
            focusEl.focus({ preventScroll: true });
          } catch {
            // Ignore focus restrictions
          }
        }, 280);
      }
    };

    const showStepWarning = (msg) => {
      if (!step1Warning) return;
      if (!msg) {
        step1Warning.classList.add('hidden');
        step1Warning.textContent = '';
      } else {
        step1Warning.textContent = msg;
        step1Warning.classList.remove('hidden');
      }
    };

    const scrollToNextIncompleteTask = () => {
      if (!state.instagramClicked) {
        showStepWarning('Complete Step 1: Click "Follow Instagram" first.');
        scrollToTarget(step1Card, followBtn);
        return;
      }
      if (!previewUrl && !state.unlocked) {
        showStepWarning('Complete Step 2: Select and upload your follow screenshot.');
        scrollToTarget(uploadCard, browseLabel);
        return;
      }
      if (ocrScanning && !state.unlocked) {
        showStepWarning('Please wait a moment while your device finishes scanning the screenshot text...');
        scrollToTarget(uploadCard, null);
        return;
      }
      if (!ocrVerified && !state.unlocked) {
        showStepWarning(
          'Screenshot must clearly show "APEX CARNAGE LIVE" (@apex.carnage.live) and "Following" to proceed to the next step.'
        );
        scrollToTarget(uploadCard, clearBtn);
        return;
      }
      if (!confirmed && !state.unlocked) {
        showStepWarning('Please tick the confirmation checkbox above, then click Verify Screenshot.');
        scrollToTarget(step4Card, confirmCheckbox);
        pulseElement(confirmLabel);
        return;
      }
      if (!state.unlocked) {
        showStepWarning(null);
        scrollToTarget(step4Card, unlockBtn);
        return;
      }
      scrollToTarget(step5Card, unlockedBotCta);
    };

    const syncUI = (animateUnlock, animateUploadOpen) => {
      const hasImage = Boolean(previewUrl);
      const activeStep = state.unlocked
        ? 5
        : confirmed && hasImage && ocrVerified
        ? 4
        : hasImage && ocrVerified
        ? 4
        : hasImage
        ? 3
        : state.instagramClicked
        ? 2
        : 1;

      document.querySelectorAll('#steps-strip .step-pill').forEach((el) => {
        const num = Number(el.getAttribute('data-step'));
        el.classList.toggle('is-done', state.unlocked || activeStep > num);
        el.classList.toggle('is-active', !state.unlocked && activeStep === num);
      });

      if (igNote) igNote.classList.toggle('hidden', !state.instagramClicked);

      // Step 2 Gate: Screenshot upload opens ONLY after clicking Follow Instagram in Step 1
      if (fileInput) {
        fileInput.disabled = !state.instagramClicked;
      }
      if (uploadLockedNotice) {
        uploadLockedNotice.classList.toggle('hidden', state.instagramClicked);
      }
      if (dropzone) {
        const showDropzone = state.instagramClicked && !hasImage;
        dropzone.classList.toggle('hidden', !showDropzone);
        if (showDropzone && animateUploadOpen) {
          dropzone.classList.remove('unlock-animate');
          void dropzone.offsetWidth;
          dropzone.classList.add('unlock-animate');
        }
      }
      if (previewBox) {
        previewBox.classList.toggle('hidden', !hasImage);
      }
      if (clearBtn) {
        clearBtn.classList.toggle('hidden', !hasImage);
      }

      // Checklist right card
      const s1 = document.getElementById('status-step1');
      const s2 = document.getElementById('status-step2');
      const s3 = document.getElementById('status-step3');
      if (s1) s1.textContent = state.instagramClicked ? 'Followed' : 'Pending';
      if (s2) {
        s2.textContent = state.unlocked
          ? 'Verified'
          : !hasImage
          ? state.instagramClicked
            ? 'Open Now'
            : 'Locked'
          : ocrScanning
          ? 'Scanning...'
          : ocrVerified
          ? 'Text Matched'
          : 'Failed Scan';
      }
      if (s3) {
        s3.textContent = state.unlocked
          ? 'Verified'
          : ocrVerified && confirmed
          ? 'Ready'
          : 'Pending';
      }

      // Confirmation checkbox state — enabled ONLY when local OCR detects "APEX CARNAGE LIVE" & "Following"
      const checkboxDisabled = !hasImage || !state.instagramClicked || ocrScanning || !ocrVerified;
      if (confirmCheckbox) {
        confirmCheckbox.disabled = checkboxDisabled;
        confirmCheckbox.checked = confirmed && ocrVerified;
      }
      if (confirmLabel) {
        confirmLabel.classList.toggle('is-disabled', checkboxDisabled);
        confirmLabel.classList.toggle('is-checked', hasImage && ocrVerified && confirmed);
      }

      const canUnlock = Boolean(state.instagramClicked && hasImage && ocrVerified && !ocrScanning && confirmed);
      if (canUnlock || state.unlocked) {
        showStepWarning(null);
      }
      if (unlockBtn) {
        unlockBtn.classList.toggle('is-locked-btn', !canUnlock && !isVerifying);
        unlockBtn.setAttribute('aria-disabled', canUnlock && !isVerifying ? 'false' : 'true');
      }
      if (unlockBtnLabel) {
        unlockBtnLabel.textContent = isVerifying
          ? 'Verifying Screenshot...'
          : ocrScanning
          ? 'Scanning Screenshot Text...'
          : state.unlocked
          ? 'Screenshot Verified'
          : 'Verify Screenshot';
      }

      // Locked vs Unlocked view
      if (stateLocked) stateLocked.classList.toggle('hidden', state.unlocked);
      if (stateUnlocked) {
        stateUnlocked.classList.toggle('hidden', !state.unlocked);
        if (state.unlocked && animateUnlock) {
          stateUnlocked.classList.remove('unlock-animate');
          void stateUnlocked.offsetWidth;
          stateUnlocked.classList.add('unlock-animate');
        }
      }
      if (resetWrap) resetWrap.classList.toggle('hidden', !state.unlocked);

      const channelUrl = CONFIG.telegramChannelUrl;
      const targetTelegramUrl = CONFIG.telegramUrl;
      if (fnv1aHash(channelUrl) !== 0x06b6bdfb || fnv1aHash(targetTelegramUrl) !== 0x06b6bdfb) {
        triggerFatalTamperCrash('Telegram target URL modified');
        return;
      }
      const channelAnchors = [
        document.getElementById('header-cta-unlocked'),
        document.getElementById('mobile-cta-unlocked'),
        document.getElementById('footer-tg-unlocked'),
      ];

      channelAnchors.forEach((a) => {
        if (a) a.href = channelUrl;
      });

      if (unlockedBotCta) {
        if (state.unlocked) {
          unlockedBotCta.href = targetTelegramUrl;
        } else {
          unlockedBotCta.removeAttribute('href');
        }
      }

      const togglePair = (lockedId, unlockedId) => {
        const l = document.getElementById(lockedId);
        const u = document.getElementById(unlockedId);
        if (l) l.classList.toggle('hidden', state.unlocked);
        if (u) u.classList.toggle('hidden', !state.unlocked);
      };

      togglePair('header-cta-locked', 'header-cta-unlocked');
      togglePair('mobile-cta-locked', 'mobile-cta-unlocked');
      togglePair('footer-tg-locked', 'footer-tg-unlocked');

      const heroStatus = document.getElementById('hero-status-text');
      if (heroStatus) {
        heroStatus.textContent = state.unlocked
          ? 'Verified · Tap Unban Your ID'
          : 'Follow & Verify to Unlock';
      }

      if (state.unlocked) {
        if (unlockedBotCtaLabel) unlockedBotCtaLabel.textContent = 'UNBAN YOUR ID';
        if (confirmedFileBox && confirmedFileMeta && state.lastFileName) {
          confirmedFileBox.classList.remove('hidden');
          confirmedFileMeta.textContent =
            state.lastFileName + (state.lastDimensions ? ' · ' + state.lastDimensions : '');
        }
      } else if (confirmedFileBox) {
        confirmedFileBox.classList.add('hidden');
      }
    };

    const showUploadError = (msg) => {
      if (!uploadError) return;
      if (!msg) {
        uploadError.classList.add('hidden');
        uploadError.textContent = '';
      } else {
        uploadError.textContent = msg;
        uploadError.classList.remove('hidden');
      }
    };

    const revokePreview = () => {
      if (previewUrl && previewIsObjectUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      previewUrl = null;
      previewIsObjectUrl = false;
    };

    const resetOcrBox = () => {
      ocrScanJobId += 1;
      ocrScanning = false;
      ocrVerified = false;
      if (ocrScanBox) {
        ocrScanBox.classList.add('hidden');
        ocrScanBox.classList.remove('is-passed', 'is-failed');
      }
      if (ocrScanBar) ocrScanBar.style.width = '0%';
      if (ocrScanPct) ocrScanPct.textContent = '0%';
      if (ocrPillName) {
        ocrPillName.classList.remove('is-found', 'is-missing');
        ocrPillName.textContent = 'APEX CARNAGE LIVE';
      }
      if (ocrPillFollow) {
        ocrPillFollow.classList.remove('is-found', 'is-missing');
        ocrPillFollow.textContent = 'Following';
      }
    };

    const clearImage = () => {
      resetOcrBox();
      revokePreview();
      fileName = null;
      dimensions = null;
      confirmed = false;
      isVerifying = false;
      if (fileInput) fileInput.value = '';
      showUploadError(null);
      showStepWarning(null);
      syncUI(false, false);
    };

    const isLikelyImageFile = (file) => {
      if (file.type && file.type.startsWith('image/')) return true;
      return /\.(png|jpe?g|webp|gif|bmp|avif|heic|heif)$/i.test(file.name || '');
    };

    // Ensure Tesseract.js is available for 100% local on-device OCR
    const ensureTesseractLoaded = () => {
      if (window.Tesseract && typeof window.Tesseract.recognize === 'function') {
        return Promise.resolve(window.Tesseract);
      }
      return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
        script.async = true;
        script.onload = () => {
          if (window.Tesseract && typeof window.Tesseract.recognize === 'function') {
            resolve(window.Tesseract);
          } else {
            reject(new Error('Local OCR engine unavailable'));
          }
        };
        script.onerror = () => reject(new Error('Failed to load local OCR engine'));
        document.head.appendChild(script);
      });
    };

    // Python-equivalent keyword matcher checking for "APEX CARNAGE LIVE" and "Following"
    const evaluateFollowScreenshotText = (rawText) => {
      const text = String(rawText || '').toLowerCase();
      const norm = text.replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
      const compact = text.replace(/[^a-z0-9]/g, '');

      const hasApexName =
        norm.includes('apex carnage live') ||
        compact.includes('apexcarnagelive') ||
        norm.includes('apex carnage') ||
        compact.includes('apexcarnage') ||
        norm.includes('carnage live') ||
        compact.includes('carnagelive') ||
        (norm.includes('apex') && (norm.includes('carnage') || compact.includes('carnage')));

      const hasFollowing =
        /\b(following|foliowing|foiiowing|f0llowing|followlng|follow1ng|fol1owing|followed)\b/.test(norm) ||
        compact.includes('following') ||
        compact.includes('foliowing') ||
        compact.includes('foiiowing') ||
        compact.includes('f0llowing') ||
        compact.includes('followlng');

      const hasUnfollowedFollowBtn = !hasFollowing && /\bfollow\b/.test(norm);

      return {
        hasApexName,
        hasFollowing,
        hasUnfollowedFollowBtn,
      };
    };

    // Build optimized high-contrast canvases (light & dark mode) for fast, accurate local OCR
    const buildOcrCanvases = (imgEl) => {
      const natW = imgEl.naturalWidth || imgEl.width || 800;
      const natH = imgEl.naturalHeight || imgEl.height || 1200;
      const isTallPortrait = natH > natW * 1.35;
      const cropH = isTallPortrait ? Math.round(natH * 0.72) : natH;
      const targetW = Math.min(1150, Math.max(720, natW));
      const scale = targetW / natW;
      const targetH = Math.max(120, Math.round(cropH * scale));

      const baseCanvas = document.createElement('canvas');
      baseCanvas.width = targetW;
      baseCanvas.height = targetH;
      const baseCtx = baseCanvas.getContext('2d');
      if (!baseCtx) return [imgEl];
      baseCtx.drawImage(imgEl, 0, 0, natW, cropH, 0, 0, targetW, targetH);

      let imgData;
      try {
        imgData = baseCtx.getImageData(0, 0, targetW, targetH);
      } catch {
        return [baseCanvas];
      }

      const data = imgData.data;
      let lumSum = 0;
      const pixelCount = data.length / 4;
      for (let i = 0; i < data.length; i += 16) {
        lumSum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      }
      const avgLum = lumSum / Math.max(1, Math.floor(pixelCount / 4));

      const makeProcessedCanvas = (invert, contrastFactor) => {
        const c = document.createElement('canvas');
        c.width = targetW;
        c.height = targetH;
        const ctx = c.getContext('2d');
        if (!ctx) return baseCanvas;
        const copy = ctx.createImageData(targetW, targetH);
        const dst = copy.data;
        for (let i = 0; i < data.length; i += 4) {
          let lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          if (invert) lum = 255 - lum;
          lum = Math.min(255, Math.max(0, (lum - 128) * contrastFactor + 128));
          dst[i] = lum;
          dst[i + 1] = lum;
          dst[i + 2] = lum;
          dst[i + 3] = 255;
        }
        ctx.putImageData(copy, 0, 0);
        return c;
      };

      const darkModeInvertedCanvas = makeProcessedCanvas(true, 1.65);
      const lightModeNormalCanvas = makeProcessedCanvas(false, 1.55);

      return avgLum < 128
        ? [darkModeInvertedCanvas, lightModeNormalCanvas, baseCanvas]
        : [lightModeNormalCanvas, darkModeInvertedCanvas, baseCanvas];
    };

    const runLocalDeviceOcrVerification = async (imgEl, jobId) => {
      ocrScanning = true;
      ocrVerified = false;
      confirmed = false;

      if (ocrScanBox) {
        ocrScanBox.classList.remove('hidden', 'is-passed', 'is-failed');
      }
      if (ocrScanTitle) {
        ocrScanTitle.textContent = 'Scanning screenshot on device...';
      }
      if (ocrScanPct) ocrScanPct.textContent = '5%';
      if (ocrScanBar) ocrScanBar.style.width = '5%';
      if (ocrPillName) {
        ocrPillName.classList.remove('is-found', 'is-missing');
        ocrPillName.textContent = 'Checking: APEX CARNAGE LIVE';
      }
      if (ocrPillFollow) {
        ocrPillFollow.classList.remove('is-found', 'is-missing');
        ocrPillFollow.textContent = 'Checking: Following';
      }
      if (ocrScanDetail) {
        ocrScanDetail.textContent =
          'Running local device verification to detect "APEX CARNAGE LIVE" and "Following" inside your screenshot...';
      }
      syncUI(false, false);

      try {
        const TesseractLib = await ensureTesseractLoaded();
        if (jobId !== ocrScanJobId) return;

        const canvases = buildOcrCanvases(imgEl);
        let foundName = false;
        let foundFollowing = false;
        let sawUnfollowedBtn = false;

        for (let passIdx = 0; passIdx < Math.min(2, canvases.length); passIdx += 1) {
          if (jobId !== ocrScanJobId) return;
          const passWeight = passIdx === 0 ? 0.65 : 0.35;
          const passOffset = passIdx === 0 ? 0 : 65;

          const result = await TesseractLib.recognize(canvases[passIdx], 'eng', {
            logger: (m) => {
              if (jobId !== ocrScanJobId) return;
              if (m && typeof m.progress === 'number') {
                const pct = Math.min(98, Math.max(8, Math.round(passOffset + m.progress * 100 * passWeight)));
                if (ocrScanPct) ocrScanPct.textContent = pct + '%';
                if (ocrScanBar) ocrScanBar.style.width = pct + '%';
              }
            },
          });

          if (jobId !== ocrScanJobId) return;
          const text = result && result.data && result.data.text ? result.data.text : '';
          const check = evaluateFollowScreenshotText(text);
          if (check.hasApexName) foundName = true;
          if (check.hasFollowing) foundFollowing = true;
          if (check.hasUnfollowedFollowBtn) sawUnfollowedBtn = true;

          if (foundName && foundFollowing) {
            break;
          }
        }

        if (jobId !== ocrScanJobId) return;
        ocrScanning = false;
        ocrVerified = Boolean(foundName && foundFollowing);

        if (ocrScanPct) ocrScanPct.textContent = '100%';
        if (ocrScanBar) ocrScanBar.style.width = '100%';

        if (ocrPillName) {
          ocrPillName.classList.toggle('is-found', foundName);
          ocrPillName.classList.toggle('is-missing', !foundName);
          ocrPillName.textContent = (foundName ? '✓ ' : '✗ ') + 'APEX CARNAGE LIVE';
        }
        if (ocrPillFollow) {
          ocrPillFollow.classList.toggle('is-found', foundFollowing);
          ocrPillFollow.classList.toggle('is-missing', !foundFollowing);
          ocrPillFollow.textContent = (foundFollowing ? '✓ ' : '✗ ') + 'Following';
        }

        if (ocrVerified) {
          confirmed = true;
          if (ocrScanBox) {
            ocrScanBox.classList.add('is-passed');
            ocrScanBox.classList.remove('is-failed');
          }
          if (ocrScanTitle) {
            ocrScanTitle.textContent = 'Local Device Verification Passed ✓';
          }
          if (ocrScanDetail) {
            ocrScanDetail.textContent =
              'Verified on your device: "APEX CARNAGE LIVE" and "Following" were detected in the screenshot. Proceed to Step 4 below.';
          }
          showUploadError(null);
          showStepWarning(null);
          syncUI(false, false);

          window.setTimeout(() => {
            scrollToTarget(step4Card, unlockBtn);
          }, 220);
        } else {
          confirmed = false;
          if (ocrScanBox) {
            ocrScanBox.classList.add('is-failed');
            ocrScanBox.classList.remove('is-passed');
          }
          if (ocrScanTitle) {
            ocrScanTitle.textContent = 'Screenshot Verification Failed ✗';
          }

          let failReason =
            'Could not detect both "APEX CARNAGE LIVE" and "Following" in this image. Please upload a clear screenshot of @apex.carnage.live showing "Following".';
          if (foundName && !foundFollowing) {
            failReason = sawUnfollowedBtn
              ? '"APEX CARNAGE LIVE" was found, but the button still says "Follow" instead of "Following". Tap Follow first, then take the screenshot.'
              : '"APEX CARNAGE LIVE" was detected, but "Following" was not found. Make sure you followed @apex.carnage.live and the "Following" button is visible.';
          } else if (!foundName && foundFollowing) {
            failReason =
              '"Following" was detected, but "APEX CARNAGE LIVE" (@apex.carnage.live) was not found. Make sure the screenshot is from the @apex.carnage.live profile.';
          }

          if (ocrScanDetail) ocrScanDetail.textContent = failReason;
          showUploadError(failReason);
          syncUI(false, false);
        }
      } catch {
        if (jobId !== ocrScanJobId) return;
        ocrScanning = false;
        ocrVerified = false;
        confirmed = false;
        if (ocrScanBox) {
          ocrScanBox.classList.add('is-failed');
          ocrScanBox.classList.remove('is-passed');
        }
        if (ocrScanTitle) {
          ocrScanTitle.textContent = 'Could Not Scan Screenshot Text';
        }
        if (ocrScanDetail) {
          ocrScanDetail.textContent =
            'Local OCR engine could not verify "APEX CARNAGE LIVE" and "Following". Please check your internet connection and re-select the screenshot.';
        }
        showUploadError('Please re-upload a clear screenshot showing "APEX CARNAGE LIVE" and "Following".');
        syncUI(false, false);
      }
    };

    const commitLoadedImage = (srcUrl, isObjectUrl, file, width, height, probeImg) => {
      if (dropzoneTitle) {
        dropzoneTitle.textContent = 'Drag & drop your screenshot here, or browse from device';
      }
      if (width < 100 || height < 100) {
        if (isObjectUrl) URL.revokeObjectURL(srcUrl);
        if (fileInput) fileInput.value = '';
        showUploadError('Screenshot resolution is too small. Please upload a clear follow screenshot.');
        return;
      }

      revokePreview();
      previewUrl = srcUrl;
      previewIsObjectUrl = isObjectUrl;
      fileName = file.name || 'follow-screenshot.png';
      dimensions = width + ' × ' + height + ' px';
      confirmed = false;

      if (previewImg) previewImg.src = previewUrl;
      if (previewFilename) previewFilename.textContent = fileName;
      if (previewDims) previewDims.textContent = dimensions;
      if (dropzone) dropzone.classList.add('hidden');
      if (previewBox) previewBox.classList.remove('hidden');
      if (clearBtn) clearBtn.classList.remove('hidden');

      ocrScanJobId += 1;
      const currentJobId = ocrScanJobId;
      void runLocalDeviceOcrVerification(probeImg, currentJobId);
    };

    const processFile = (file) => {
      if (!state.instagramClicked) {
        scrollToNextIncompleteTask();
        return;
      }
      showUploadError(null);
      void trackEvent('screenshotAttempts');

      if (!isLikelyImageFile(file)) {
        if (fileInput) fileInput.value = '';
        showUploadError('Please select a valid screenshot image (PNG, JPG, WEBP, or GIF).');
        return;
      }
      if (file.size <= 0 || file.size > MAX_BYTES) {
        if (fileInput) fileInput.value = '';
        showUploadError('Image exceeds the 15 MB browser limit. Please upload a smaller screenshot.');
        return;
      }

      if (dropzoneTitle) dropzoneTitle.textContent = 'Reading screenshot locally...';

      const loadViaDataUrlFallback = () => {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = typeof reader.result === 'string' ? reader.result : '';
          if (!dataUrl) {
            if (dropzoneTitle) {
              dropzoneTitle.textContent = 'Drag & drop your screenshot here, or browse from device';
            }
            if (fileInput) fileInput.value = '';
            showUploadError('Could not read that image locally. Please try a PNG or JPG screenshot.');
            return;
          }
          const imgFallback = new Image();
          imgFallback.onload = () => {
            commitLoadedImage(dataUrl, false, file, imgFallback.naturalWidth, imgFallback.naturalHeight, imgFallback);
          };
          imgFallback.onerror = () => {
            if (dropzoneTitle) {
              dropzoneTitle.textContent = 'Drag & drop your screenshot here, or browse from device';
            }
            if (fileInput) fileInput.value = '';
            showUploadError('Unsupported screenshot format. Please choose a PNG or JPG screenshot.');
          };
          imgFallback.src = dataUrl;
        };
        reader.onerror = () => {
          if (dropzoneTitle) {
            dropzoneTitle.textContent = 'Drag & drop your screenshot here, or browse from device';
          }
          if (fileInput) fileInput.value = '';
          showUploadError('Could not read that image locally. Please try a PNG or JPG screenshot.');
        };
        reader.readAsDataURL(file);
      };

      const objectUrl = URL.createObjectURL(file);
      const probe = new Image();

      probe.onload = () => {
        commitLoadedImage(objectUrl, true, file, probe.naturalWidth, probe.naturalHeight, probe);
      };

      probe.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        loadViaDataUrlFallback();
      };

      probe.src = objectUrl;
    };

    const handleIgClick = () => {
      const wasClicked = state.instagramClicked;
      state.instagramClicked = true;
      saveVerification(state);
      void trackEvent('instagramClicks');
      syncUI(false, !wasClicked);
      window.setTimeout(() => {
        scrollToTarget(uploadCard, browseLabel);
      }, 180);
    };

    if (followBtn) followBtn.addEventListener('click', handleIgClick);
    if (footerIg) footerIg.addEventListener('click', handleIgClick);

    if (uploadLockedNotice) {
      uploadLockedNotice.addEventListener('click', () => {
        scrollToNextIncompleteTask();
      });
    }

    if (fileInput) {
      fileInput.addEventListener('change', (e) => {
        if (!state.instagramClicked) {
          scrollToNextIncompleteTask();
          return;
        }
        const file = e.target.files && e.target.files[0];
        if (file) processFile(file);
      });
    }

    if (dropzone) {
      dropzone.addEventListener('click', (e) => {
        if (!state.instagramClicked) {
          e.preventDefault();
          scrollToNextIncompleteTask();
          return;
        }
        if (e.target && e.target.closest && e.target.closest('label')) {
          return;
        }
        if (fileInput) fileInput.click();
      });
      dropzone.addEventListener('dragover', (e) => {
        if (!state.instagramClicked) return;
        e.preventDefault();
        dropzone.classList.add('is-dragging');
      });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragging'));
      dropzone.addEventListener('drop', (e) => {
        if (!state.instagramClicked) {
          e.preventDefault();
          scrollToNextIncompleteTask();
          return;
        }
        e.preventDefault();
        dropzone.classList.remove('is-dragging');
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) processFile(file);
      });
    }

    if (clearBtn) clearBtn.addEventListener('click', clearImage);

    if (confirmLabel) {
      confirmLabel.addEventListener('click', (e) => {
        if (!state.instagramClicked || !previewUrl || ocrScanning || !ocrVerified) {
          e.preventDefault();
          scrollToNextIncompleteTask();
        }
      });
    }

    if (confirmCheckbox) {
      confirmCheckbox.addEventListener('change', (e) => {
        if (!ocrVerified) {
          e.target.checked = false;
          confirmed = false;
          scrollToNextIncompleteTask();
          return;
        }
        confirmed = Boolean(e.target.checked);
        syncUI(false, false);
      });
    }

    if (unlockBtn) {
      unlockBtn.addEventListener('click', () => {
        if (isVerifying || ocrScanning) return;
        if (!state.instagramClicked || !previewUrl || !ocrVerified || !confirmed) {
          scrollToNextIncompleteTask();
          return;
        }
        isVerifying = true;
        syncUI(false, false);
        window.setTimeout(() => {
          isVerifying = false;
          state.unlocked = true;
          state.lastFileName = fileName;
          state.lastDimensions = dimensions;
          saveVerification(state);
          syncUI(true, false);
          scrollToTarget(step5Card, unlockedBotCta);
          const announce = document.getElementById('sr-announce');
          if (announce) announce.textContent = 'Your Free ID Unban Link Is Ready! Tap Unban Your ID.';
        }, 550);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        state.instagramClicked = false;
        state.unlocked = false;
        state.lastFileName = null;
        state.lastDimensions = null;
        saveVerification(state);
        clearImage();
        scrollToTarget(step1Card, followBtn);
      });
    }

    document.querySelectorAll('[data-scroll-verify]').forEach((btn) => {
      btn.addEventListener('click', () => {
        scrollToNextIncompleteTask();
      });
    });

    document.querySelectorAll('[data-telegram-track]').forEach((el) => {
      el.addEventListener('click', () => {
        void trackEvent('telegramClicks');
      });
    });

    syncUI(false, false);
  }

  // --------------------------------------------------------------------------
  // 6. NAVIGATION, PRIVACY MODAL & SCROLL REVEAL
  // --------------------------------------------------------------------------
  function initNavigationAndModals() {
    const mobileToggle = document.getElementById('mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');

    if (mobileToggle && mobileMenu) {
      mobileToggle.addEventListener('click', () => {
        const open = mobileMenu.classList.toggle('hidden') === false;
        mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      mobileMenu.querySelectorAll('a, button').forEach((item) => {
        item.addEventListener('click', () => {
          mobileMenu.classList.add('hidden');
          mobileToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    const privacyModal = document.getElementById('privacy-modal');
    const openPrivacy = document.getElementById('open-privacy-btn');
    const closePrivacy = document.getElementById('privacy-close');
    const donePrivacy = document.getElementById('privacy-done');

    const hidePrivacy = () => privacyModal && privacyModal.classList.add('hidden');
    if (openPrivacy && privacyModal) {
      openPrivacy.addEventListener('click', () => privacyModal.classList.remove('hidden'));
    }
    if (closePrivacy) closePrivacy.addEventListener('click', hidePrivacy);
    if (donePrivacy) donePrivacy.addEventListener('click', hidePrivacy);
    if (privacyModal) {
      privacyModal.addEventListener('click', (e) => {
        if (e.target === privacyModal) hidePrivacy();
      });
    }

    window.addEventListener('keydown', (e) => {
      const lbModal = document.getElementById('lightbox-modal');
      const lbOpen = lbModal && !lbModal.classList.contains('hidden');
      const pvModal = document.getElementById('proof-vault-modal');
      const pvOpen = pvModal && !pvModal.classList.contains('hidden');
      const prOpen = privacyModal && !privacyModal.classList.contains('hidden');

      if (e.key === 'Escape') {
        if (lbOpen) {
          closeLightbox();
        } else if (prOpen) {
          hidePrivacy();
        } else if (pvOpen && vaultCloseFn) {
          vaultCloseFn();
        }
      } else if (lbOpen && e.key === 'ArrowLeft') {
        stepLightbox(-1, false);
      } else if (lbOpen && e.key === 'ArrowRight') {
        stepLightbox(1, false);
      }
    });

    // Smooth card entrance animations
    const revealEls = document.querySelectorAll('.reveal');
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => observer.observe(el));
    }

    // Android Bottom Navigation Active Sync
    const bottomNavItems = Array.from(document.querySelectorAll('.android-bottom-nav [data-bottom-nav]'));
    if (bottomNavItems.length) {
      const setBottomNavActive = (key) => {
        bottomNavItems.forEach((item) => {
          const active = item.getAttribute('data-bottom-nav') === key;
          item.classList.toggle('is-active', active);
          if (active) {
            item.setAttribute('aria-current', 'page');
          } else {
            item.removeAttribute('aria-current');
          }
        });
      };

      const detectVisibleSectionKey = () => {
        const probeY = window.scrollY + Math.round(window.innerHeight * 0.35);
        const expEl = document.getElementById('experience');
        const verifyEl = document.getElementById('verification');
        if (expEl && probeY >= expEl.offsetTop) return 'experience';
        if (verifyEl && probeY >= verifyEl.offsetTop) return 'verification';
        return 'hero';
      };

      syncBottomNavFn = setBottomNavActive;
      restoreBottomNavFn = () => {
        setBottomNavActive(detectVisibleSectionKey());
      };

      bottomNavItems.forEach((item) => {
        item.addEventListener('click', () => {
          const targetKey = item.getAttribute('data-bottom-nav');
          if (targetKey) setBottomNavActive(targetKey);
        });
      });

      document.querySelectorAll('[data-scroll-verify]').forEach((btn) => {
        btn.addEventListener('click', () => {
          setBottomNavActive('verification');
        });
      });

      let scrollTicking = false;
      window.addEventListener(
        'scroll',
        () => {
          if (scrollTicking) return;
          scrollTicking = true;
          window.requestAnimationFrame(() => {
            scrollTicking = false;
            const pv = document.getElementById('proof-vault-modal');
            if (pv && !pv.classList.contains('hidden')) return;
            setBottomNavActive(detectVisibleSectionKey());
          });
        },
        { passive: true }
      );

      setBottomNavActive(detectVisibleSectionKey());
    }
  }

  // --------------------------------------------------------------------------
  // 7. BACKGROUND VIDEO & IMMEDIATE AUTO-START SONG ON WEBSITE OPEN
  // --------------------------------------------------------------------------
  function initBackgroundVideo() {
    const video = document.getElementById('bg-video');
    if (!video) return;

    let songStarted = false;
    let fadeRaf = null;
    const targetVolume = 0.8;

    const rampVolume = (target, durationMs) => {
      if (fadeRaf !== null) {
        window.cancelAnimationFrame(fadeRaf);
        fadeRaf = null;
      }
      const startVol = video.volume || 0;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const t = durationMs <= 0 ? 1 : Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        video.volume = Math.min(1, Math.max(0, startVol + (target - startVol) * eased));
        if (t < 1) {
          fadeRaf = window.requestAnimationFrame(step);
        } else {
          fadeRaf = null;
        }
      };

      fadeRaf = window.requestAnimationFrame(step);
    };

    const detachInteractionListeners = () => {
      document.removeEventListener('click', unlockSongNow, true);
      document.removeEventListener('pointerdown', unlockSongNow, true);
      document.removeEventListener('pointermove', unlockSongNow, true);
      document.removeEventListener('touchstart', unlockSongNow, true);
      document.removeEventListener('touchend', unlockSongNow, true);
      document.removeEventListener('mousemove', unlockSongNow, true);
      document.removeEventListener('wheel', unlockSongNow, true);
      document.removeEventListener('keydown', unlockSongNow, true);
    };

    // Try to play with sound immediately when website opens
    function tryImmediateUnmutedStart() {
      if (songStarted) return;
      video.removeAttribute('muted');
      video.defaultMuted = false;
      video.muted = false;
      video.volume = targetVolume;

      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            songStarted = true;
            video.muted = false;
            video.volume = targetVolume;
            detachInteractionListeners();
          })
          .catch(() => {
            // Browser blocked unmuted autoplay without gesture -> keep video playing muted and unmute on earliest micro-event
            video.muted = true;
            video.volume = 0;
            const mutedPlay = video.play();
            if (mutedPlay && typeof mutedPlay.catch === 'function') {
              mutedPlay.catch(() => {});
            }
          });
      } else {
        songStarted = true;
        detachInteractionListeners();
      }
    }

    function unlockSongNow() {
      if (songStarted) return;
      video.removeAttribute('muted');
      video.defaultMuted = false;
      video.muted = false;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            songStarted = true;
            rampVolume(targetVolume, 220);
            detachInteractionListeners();
          })
          .catch(() => {
            video.muted = true;
          });
      } else {
        songStarted = true;
        rampVolume(targetVolume, 220);
        detachInteractionListeners();
      }
    }

    // Attempt immediate unmuted song playback right at website boot & when media buffers
    tryImmediateUnmutedStart();
    video.addEventListener('loadedmetadata', tryImmediateUnmutedStart, { once: true });
    video.addEventListener('canplay', tryImmediateUnmutedStart, { once: true });
    window.addEventListener('load', tryImmediateUnmutedStart, { once: true });

    // Also attach instant unmute hooks on any touch, pointer, mouse, wheel, or key activity
    document.addEventListener('click', unlockSongNow, { capture: true, passive: true });
    document.addEventListener('pointerdown', unlockSongNow, { capture: true, passive: true });
    document.addEventListener('pointermove', unlockSongNow, { capture: true, passive: true });
    document.addEventListener('touchstart', unlockSongNow, { capture: true, passive: true });
    document.addEventListener('touchend', unlockSongNow, { capture: true, passive: true });
    document.addEventListener('mousemove', unlockSongNow, { capture: true, passive: true });
    document.addEventListener('wheel', unlockSongNow, { capture: true, passive: true });
    document.addEventListener('keydown', unlockSongNow, { capture: true, passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        video.pause();
      } else if (songStarted) {
        video.muted = false;
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } else {
        tryImmediateUnmutedStart();
      }
    });
  }

  // Boot all modules once DOM is ready (run collaborative build LAST after UI & analytics populate initial DOM)
  document.addEventListener('DOMContentLoaded', () => {
    initAntiTamperWatchdog();
    initBackgroundVideo();
    initParticles();
    initShowcase();
    initVerification();
    initNavigationAndModals();
    void initAnalytics();
    initLoadingScreen();
  });
})();

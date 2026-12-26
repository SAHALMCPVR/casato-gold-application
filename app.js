// CASÀTO GOLD — Download Website
// Reads the latest release from Supabase public.app_version using ONLY the
// public publishable key (read-only via Row Level Security).
// Never place a secret or service_role key in this file.

(function () {
  'use strict';

  const SUPABASE_URL = 'https://ooqaxwbindhzgesfmyrw.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY =
    'sb_publishable_k8_6Q9gsoMw99_DfNwXKbw_yNoVX1Yw';

  const FALLBACK_RELEASE = {
    latest_version: '1.0.0',
    latest_build_number: 1,
    apk_direct_url: '',
    release_notes:
      'Initial CASÀTO GOLD workshop release:\n' +
      '• Live multi-phone order sync via Supabase\n' +
      '• Role-based access for Admin, Manager & Staff\n' +
      '• Activity History tracking for Admin\n' +
      '• Live gold price card & WhatsApp / PDF order slips\n' +
      '• Automatic in-app update notifications',
    updated_at: null,
  };

  const versionBadge = document.getElementById('versionBadge');
  const updatedText = document.getElementById('updatedText');
  const downloadBtn = document.getElementById('downloadBtn');
  const downloadBtnLabel = document.getElementById('downloadBtnLabel');
  const downloadHint = document.getElementById('downloadHint');
  const releaseNotes = document.getElementById('releaseNotes');

  function isSafeHttpUrl(raw) {
    if (!raw || typeof raw !== 'string') return false;
    try {
      const parsed = new URL(raw.trim());
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch (_) {
      return false;
    }
  }

  function formatUpdatedDate(iso) {
    if (!iso) return 'Official Android APK';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Official Android APK';
    return (
      'Updated ' +
      d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    );
  }

  function renderReleaseNotes(text) {
    releaseNotes.textContent = '';
    const raw = (text && text.trim()) || FALLBACK_RELEASE.release_notes;
    const lines = raw
      .split(/\r?\n/)
      .map(function (line) {
        return line.trim();
      })
      .filter(Boolean);

    lines.forEach(function (line) {
      const p = document.createElement('p');
      if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
        p.className = 'notes-item notes-bullet';
        p.textContent = line.replace(/^[•\-*]\s*/, '');
      } else {
        p.className = 'notes-item';
        p.textContent = line;
      }
      releaseNotes.appendChild(p);
    });
  }

  function renderRelease(row, isFallback) {
    const version = (row.latest_version || '1.0.0').trim().replace(/^v/i, '');
    const build = Number(row.latest_build_number) || 1;
    const apkUrl = (row.apk_direct_url || '').trim();

    versionBadge.textContent = 'v' + version + ' · Build ' + build;
    updatedText.textContent = formatUpdatedDate(row.updated_at);
    renderReleaseNotes(row.release_notes);

    downloadBtn.classList.remove('is-loading');

    if (isSafeHttpUrl(apkUrl)) {
      downloadBtn.classList.remove('is-disabled');
      downloadBtn.setAttribute('href', apkUrl);
      downloadBtn.setAttribute('aria-disabled', 'false');
      downloadBtn.setAttribute('rel', 'noopener noreferrer');
      downloadBtnLabel.textContent = 'Download Android APK (v' + version + ')';
      downloadHint.textContent =
        'Free direct install · Android 8.0+ · Keeps all orders & logins safe';
    } else {
      downloadBtn.classList.add('is-disabled');
      downloadBtn.setAttribute('href', '#download');
      downloadBtn.setAttribute('aria-disabled', 'true');
      downloadBtnLabel.textContent = 'APK Upload Pending';
      downloadHint.textContent = isFallback
        ? 'Could not reach the release server right now. Please try again in a moment.'
        : 'Admin has not uploaded the APK link yet. Check back shortly.';
    }
  }

  async function loadLatestRelease() {
    const endpoint =
      SUPABASE_URL +
      '/rest/v1/app_version?id=eq.1&select=latest_version,latest_build_number,download_url,apk_direct_url,release_notes,force_update,updated_at';

    const controller = new AbortController();
    const timer = setTimeout(function () {
      controller.abort();
    }, 8000);

    try {
      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Accept: 'application/json',
        },
        cache: 'no-store',
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }

      const rows = await response.json();
      if (!Array.isArray(rows) || rows.length === 0) {
        renderRelease(FALLBACK_RELEASE, false);
        return;
      }

      renderRelease(rows[0], false);
    } catch (_) {
      renderRelease(FALLBACK_RELEASE, true);
    } finally {
      clearTimeout(timer);
    }
  }

  loadLatestRelease();
})();

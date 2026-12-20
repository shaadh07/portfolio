import {
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
} from './supabase-config.js';


/* ==========================================
   Analytics Configuration
========================================== */

const VISITOR_COUNTRY_API =
    'https://admin-portfolio-liart.vercel.app/api/visitor-country';

const COUNTRY_STORAGE_KEY =
    'portfolio_analytics_country';

const ANALYTICS_PREFERENCE =
    'portfolio_analytics_excluded';

const SESSION_STORAGE_KEY =
    'portfolio_analytics_session';

let excludedForCurrentPage = false;
let countryRequest = null;


/* ==========================================
   Analytics Preferences
========================================== */

function configureAnalyticsPreference() {
    try {
        const url = new URL(window.location.href);

        const preference =
            url.searchParams.get('analytics');

        if (preference === 'off') {
            excludedForCurrentPage = true;

            try {
                localStorage.setItem(
                    ANALYTICS_PREFERENCE,
                    'true'
                );
            } catch {
                // Exclusion still applies to the current page.
            }
        }

        if (preference === 'on') {
            if (
                window.confirm(
                    'Enable analytics tracking for this browser?'
                )
            ) {
                localStorage.removeItem(
                    ANALYTICS_PREFERENCE
                );

                excludedForCurrentPage = false;
            }
        }

        if (
            preference === 'off' ||
            preference === 'on'
        ) {
            url.searchParams.delete('analytics');

            window.history.replaceState(
                window.history.state,
                '',
                url.toString()
            );
        }

    } catch {
        // Preferences must not interrupt the portfolio.
    }
}


/* ==========================================
   Tracking Permission
========================================== */

function isTrackingDisabled() {
    if (
        excludedForCurrentPage ||
        navigator.doNotTrack === '1' ||
        navigator.globalPrivacyControl === true
    ) {
        return true;
    }

    try {
        return localStorage.getItem(
            ANALYTICS_PREFERENCE
        ) === 'true';

    } catch {
        return true;
    }
}

configureAnalyticsPreference();


/* ==========================================
   Anonymous Session
========================================== */

function getSessionId() {
    try {
        let id = sessionStorage.getItem(
            SESSION_STORAGE_KEY
        );

        if (!id) {
            id = crypto.randomUUID();

            sessionStorage.setItem(
                SESSION_STORAGE_KEY,
                id
            );
        }

        return id;

    } catch {
        return null;
    }
}


/* ==========================================
   Device Detection
========================================== */

function getDeviceType() {
    const width = window.innerWidth;

    if (width < 768) return 'Mobile';

    if (width < 1024) return 'Tablet';

    return 'Desktop';
}


/* ==========================================
   Traffic Source
========================================== */

function getReferrer() {
    try {
        if (!document.referrer) {
            return 'Direct';
        }

        const url = new URL(document.referrer);

        return url.hostname === location.hostname
            ? 'Internal'
            : url.hostname;

    } catch {
        return 'Direct';
    }
}


/* ==========================================
   Country Detection
========================================== */

function isValidCountry(country) {
    return (
        typeof country === 'string' &&
        /^[A-Z]{2}$/.test(country) &&
        country !== 'XX'
    );
}

function getCachedCountry() {
    try {
        const country = sessionStorage.getItem(
            COUNTRY_STORAGE_KEY
        );

        return isValidCountry(country)
            ? country
            : null;

    } catch {
        return null;
    }
}

async function getVisitorCountry() {
    const cached = getCachedCountry();

    if (cached) return cached;

    if (countryRequest) return countryRequest;

    countryRequest = (async () => {
        const controller = new AbortController();

        const timeout = setTimeout(
            () => controller.abort(),
            2000
        );

        try {
            const response = await fetch(
                VISITOR_COUNTRY_API,
                {
                    method: 'GET',
                    credentials: 'omit',
                    referrerPolicy: 'no-referrer',
                    cache: 'no-store',
                    signal: controller.signal
                }
            );

            if (!response.ok) return null;

            const data = await response.json();

            const country = data.country;

            if (!isValidCountry(country)) {
                return null;
            }

            try {
                sessionStorage.setItem(
                    COUNTRY_STORAGE_KEY,
                    country
                );

            } catch {
                // Storage may be unavailable.
            }

            return country;

        } catch {
            return null;

        } finally {
            clearTimeout(timeout);
        }
    })();

    return countryRequest;
}


/* ==========================================
   Analytics Event Tracking
========================================== */

async function trackEvent(type, label = null) {

    // Respect browser privacy preferences.

    if (isTrackingDisabled()) return;


    // Exclude local development traffic.

    if (
        ['localhost', '127.0.0.1', '[::1]']
            .includes(location.hostname)
    ) {
        return;
    }


    // Get anonymous session identifier.

    const sessionId = getSessionId();

    if (!sessionId) return;

    try {

        // Resolve country on page views.
        // Other events use the cached country.

        const country = type === 'page_view'
            ? await getVisitorCountry()
            : getCachedCountry();


        // Recheck preferences after country lookup.

        if (isTrackingDisabled()) return;


        // Submit the event to Supabase.

        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/rpc/track_event_with_country`,
            {
                method: 'POST',

                headers: {
                    apikey: SUPABASE_PUBLISHABLE_KEY,
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    p_event_type: type,
                    p_session_id: sessionId,
                    p_page_path: location.pathname,
                    p_event_label: label,
                    p_referrer: getReferrer(),
                    p_device_type: getDeviceType(),
                    p_country_code: country
                }),

                keepalive: true
            }
        );

        if (!response.ok) {
            console.warn(
                'Analytics event not recorded.'
            );
        }

    } catch {
        // Analytics must never interrupt the portfolio.
    }
}


/* ==========================================
   Page View Tracking
========================================== */

trackEvent('page_view');


/* ==========================================
   Interaction Tracking
========================================== */

document.addEventListener('click', event => {

    if (isTrackingDisabled()) return;

    const target = event.target;

    if (!(target instanceof Element)) return;


    // Project clicks.

    const project = target.closest('.work-action');

    if (project) {
        const title = project
            .closest('.work-item')
            ?.querySelector('.work-title')
            ?.textContent
            ?.trim();

        trackEvent(
            'project_click',
            title || 'Project'
        );

        return;
    }


    // Resume clicks.

    if (target.closest('#public-resume-link')) {
        trackEvent(
            'resume_click',
            'Resume'
        );

        return;
    }


    // Certificate clicks.

    const certificate =
        target.closest('.certificate-card');

    if (certificate) {
        const title = certificate
            .querySelector('h3')
            ?.textContent
            ?.trim();

        trackEvent(
            'certificate_click',
            title || 'Certificate'
        );
    }
});
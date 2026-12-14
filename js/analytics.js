
import {
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
} from './supabase-config.js';

const trackingDisabled =
    navigator.doNotTrack === '1' ||
    navigator.globalPrivacyControl === true;

function getSessionId() {
    const key = 'portfolio_analytics_session';

    try {
        let id = sessionStorage.getItem(key);

        if (!id) {
            id = crypto.randomUUID();
            sessionStorage.setItem(key, id);
        }

        return id;
    } catch {
        return null;
    }
}

function getDeviceType() {
    const width = window.innerWidth;

    if (width < 768) return 'Mobile';
    if (width < 1024) return 'Tablet';

    return 'Desktop';
}

function getReferrer() {
    try {
        if (!document.referrer) return 'Direct';

        const url = new URL(document.referrer);

        return url.hostname === location.hostname
            ? 'Internal'
            : url.hostname;
    } catch {
        return 'Direct';
    }
}

async function trackEvent(type, label = null) {
    if (trackingDisabled) return;

    // Exclude local development traffic.
    if (
        ['localhost', '127.0.0.1', '[::1]']
            .includes(location.hostname)
    ) return;

    const sessionId = getSessionId();

    if (!sessionId) return;

    try {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/rpc/track_event`,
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
                    p_device_type: getDeviceType()
                }),
                keepalive: true
            }
        );

        if (!response.ok) {
            console.warn('Analytics event not recorded.');
        }
    } catch {
        // Analytics must never interrupt the portfolio.
    }
}

trackEvent('page_view');

document.addEventListener('click', event => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const project = target.closest('.work-action');

    if (project) {
        const title = project
            .closest('.work-item')
            ?.querySelector('.work-title')
            ?.textContent
            ?.trim();

        trackEvent('project_click', title || 'Project');
        return;
    }

    if (target.closest('#public-resume-link')) {
        trackEvent('resume_click', 'Resume');
        return;
    }

    const certificate = target.closest('.certificate-card');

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

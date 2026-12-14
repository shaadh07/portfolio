
import {
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
} from './supabase-config.js';

async function getPublishedCertificates() {
    const params = new URLSearchParams({
        select: 'id,title,issuer,issued_date,image_url,credential_url',
        is_published: 'eq.true',
        order: 'display_order.asc,id.asc'
    });

    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/certificates?${params}`,
        {
            headers: {
                apikey: SUPABASE_PUBLISHABLE_KEY,
                Accept: 'application/json'
            }
        }
    );

    if (!response.ok) {
        throw new Error('Unable to load certificates.');
    }

    return response.json();
}

function createCertificate(certificate) {
    const card = document.createElement('button');

    card.className = 'certificate-card';
    card.type = 'button';

    const url = new URL(certificate.image_url);

    if (!['https:', 'http:'].includes(url.protocol)) {
        throw new Error('Invalid certificate URL.');
    }

    const isPdf = url.pathname.toLowerCase().endsWith('.pdf');

    const preview = document.createElement('div');
    preview.className = 'certificate-preview';

    if (isPdf) {
        preview.classList.add('certificate-pdf-preview');
        preview.textContent = 'View PDF Certificate';

        card.addEventListener('click', () => {
            window.open(
                url.href,
                '_blank',
                'noopener,noreferrer'
            );
        });
    } else {
        card.dataset.certificateSrc = url.href;
        card.dataset.certificateTitle = certificate.title;

        card.setAttribute('aria-haspopup', 'dialog');
        card.setAttribute('aria-controls', 'certificate-dialog');

        const image = document.createElement('img');

        image.src = url.href;
        image.alt = certificate.title;
        image.loading = 'lazy';

        preview.append(image);
    }

    const issuer = document.createElement('span');

    issuer.className = 'certificate-issuer';

    const year = certificate.issued_date?.slice(0, 4);

    issuer.textContent = [
        certificate.issuer,
        year
    ].filter(Boolean).join(' · ');

    const title = document.createElement('h3');

    title.textContent = certificate.title;

    card.append(preview, issuer, title);

    return card;
}

async function renderCertificates() {
    const track = document.getElementById(
        'certificate-carousel'
    );

    if (!track) return;

    try {
        const certificates =
            await getPublishedCertificates();

        const fragment =
            document.createDocumentFragment();

        certificates.forEach(certificate => {
            if (!certificate.image_url) return;

            fragment.append(
                createCertificate(certificate)
            );
        });

        if (!fragment.childNodes.length) {
            const message = document.createElement('p');

            message.textContent =
                'No certificates available.';

            fragment.append(message);
        }

        track.replaceChildren(fragment);

        document.dispatchEvent(
            new CustomEvent(
                'portfolio:certificates-rendered'
            )
        );

    } catch (error) {
        console.error(
            'Certificate loading failed:',
            error
        );

        track.textContent =
            'Unable to load certificates.';
    }
}

renderCertificates();

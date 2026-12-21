import {
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
} from './supabase-config.js';

/* ========================================
   PDF.JS CONFIGURATION
======================================== */

let pdfLibraryPromise = null;

async function getPdfLibrary() {
    if (!pdfLibraryPromise) {
        pdfLibraryPromise = import(
            './vendor/pdfjs/pdf.min.mjs'
        ).then(pdfjs => {

            pdfjs.GlobalWorkerOptions.workerSrc =
                new URL(
                    './vendor/pdfjs/pdf.worker.min.mjs',
                    import.meta.url
                ).href;

            return pdfjs;

        }).catch(error => {
            pdfLibraryPromise = null;
            throw error;
        });
    }

    return pdfLibraryPromise;
}

/* ========================================
   FETCH PUBLISHED CERTIFICATES
======================================== */

async function getPublishedCertificates() {
    const params = new URLSearchParams({
        select: [
            'id',
            'title',
            'issuer',
            'issued_date',
            'image_url',
            'credential_url'
        ].join(','),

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
        throw new Error(
            'Unable to load certificates.'
        );
    }

    return response.json();
}

/* ========================================
   PDF CERTIFICATE PREVIEW
======================================== */

async function renderPdfPreview(
    preview,
    url,
    title
) {
    let loadingTask = null;

    try {
        const pdfjs = await getPdfLibrary();

        if (!preview.isConnected) return;

        /* Load PDF document */

        loadingTask = pdfjs.getDocument({
            url
        });

        const pdf = await loadingTask.promise;

        /* Retrieve first page */

        const page = await pdf.getPage(1);

        if (!preview.isConnected) return;

        /* Calculate preview resolution */

        const originalViewport =
            page.getViewport({
                scale: 1
            });

        const scale = Math.min(
            1600 / originalViewport.width,
            1600 / originalViewport.height,
            2.5
        );

        const viewport = page.getViewport({
            scale
        });

        /* Create canvas */

        const canvas =
            document.createElement('canvas');

        const context =
            canvas.getContext('2d');

        if (!context) {
            throw new Error(
                'Canvas is unavailable.'
            );
        }

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        canvas.className =
            'certificate-pdf-canvas';

        canvas.setAttribute('role', 'img');

        canvas.setAttribute(
            'aria-label',
            title || 'Certificate preview'
        );

        /* Maintain original proportions */

        Object.assign(canvas.style, {
            display: 'block',
            width: '100%',
            height: '100%',
            minWidth: '0',
            minHeight: '0',
            objectFit: 'contain'
        });

        /* Render PDF */

        await page.render({
            canvas,
            canvasContext: context,
            viewport,
            background: '#ffffff'
        }).promise;

        if (!preview.isConnected) return;

        /* Display certificate */

        preview.replaceChildren(canvas);

        preview.removeAttribute('aria-busy');

        page.cleanup();

    } catch (error) {

        console.error(
            'Certificate PDF preview failed:',
            error
        );

        if (preview.isConnected) {
            preview.removeAttribute('aria-busy');

            preview.textContent =
                'View PDF Certificate';
        }

    } finally {

        if (loadingTask) {
            await loadingTask.destroy().catch(
                () => {}
            );
        }
    }
}

/* ========================================
   LAZY LOAD PDF PREVIEWS
======================================== */

function schedulePdfPreview(
    preview,
    url,
    title
) {
    preview.setAttribute('aria-busy', 'true');

    preview.textContent =
        'Loading certificate...';

    if (!('IntersectionObserver' in window)) {
        queueMicrotask(() => {
            renderPdfPreview(
                preview,
                url,
                title
            );
        });

        return;
    }

    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                observer.disconnect();

                renderPdfPreview(
                    preview,
                    url,
                    title
                );
            });
        },
        {
            rootMargin: '300px',
            threshold: 0
        }
    );

    observer.observe(preview);
}

/* ========================================
   IMAGE CERTIFICATE PREVIEW
======================================== */

function createImagePreview(
    preview,
    url,
    title
) {
    const image = document.createElement('img');

    image.src = url;

    image.alt = title || 'Certificate';

    image.loading = 'lazy';

    image.decoding = 'async';

    image.addEventListener('error', () => {
        preview.textContent =
            'View Certificate';
    });

    preview.append(image);
}

/* ========================================
   CREATE CERTIFICATE CARD
======================================== */

function createCertificate(certificate) {
    const card = document.createElement('button');

    card.className = 'certificate-card';

    card.type = 'button';

    const url = new URL(
        certificate.image_url
    );

    if (
        !['https:', 'http:'].includes(
            url.protocol
        )
    ) {
        throw new Error(
            'Invalid certificate URL.'
        );
    }

    const isPdf = url.pathname
        .toLowerCase()
        .endsWith('.pdf');

    /* Certificate Preview */

    const preview =
        document.createElement('div');

    preview.className = 'certificate-preview';

    /* ====================================
       PDF CERTIFICATE
    ==================================== */

    if (isPdf) {
        preview.classList.add(
            'certificate-pdf-preview'
        );

        card.setAttribute(
            'aria-label',
            'View ' +
            certificate.title +
            ' PDF in a new tab'
        );

        schedulePdfPreview(
            preview,
            url.href,
            certificate.title
        );

        /* Open original PDF */

        card.addEventListener('click', () => {
            window.open(
                url.href,
                '_blank',
                'noopener,noreferrer'
            );
        });

    } else {

        /* ==================================
           IMAGE CERTIFICATE
        ================================== */

        card.dataset.certificateSrc =
            url.href;

        card.dataset.certificateTitle =
            certificate.title;

        card.setAttribute(
            'aria-haspopup',
            'dialog'
        );

        card.setAttribute(
            'aria-controls',
            'certificate-dialog'
        );

        createImagePreview(
            preview,
            url.href,
            certificate.title
        );
    }

    /* ====================================
       CERTIFICATE INFORMATION
    ==================================== */

    const issuer =
        document.createElement('span');

    issuer.className = 'certificate-issuer';

    const year =
        certificate.issued_date?.slice(0, 4);

    issuer.textContent = [
        certificate.issuer,
        year
    ]
        .filter(Boolean)
        .join(' · ');

    /* Certificate Title */

    const title =
        document.createElement('h3');

    title.textContent =
        certificate.title;

    /* Assemble Certificate */

    card.append(
        preview,
        issuer,
        title
    );

    return card;
}

/* ========================================
   RENDER CERTIFICATES
======================================== */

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

            try {
                const card =
                    createCertificate(certificate);

                fragment.append(card);

            } catch (error) {
                console.warn(
                    'Unable to create certificate:',
                    certificate.id,
                    error
                );
            }
        });

        /* Empty State */

        if (!fragment.childNodes.length) {
            const message =
                document.createElement('p');

            message.textContent =
                'No certificates available.';

            fragment.append(message);
        }

        /* Update Carousel */

        track.replaceChildren(fragment);

        /* Notify Carousel Script */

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

/* ========================================
   INITIALIZE
======================================== */

renderCertificates();
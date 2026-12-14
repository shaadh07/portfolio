
import {
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
} from './supabase-config.js';

async function loadResume() {
    const link = document.getElementById(
        'public-resume-link'
    );

    if (!link) return;

    try {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/resume?select=file_url&id=eq.1`,
            {
                headers: {
                    apikey: SUPABASE_PUBLISHABLE_KEY,
                    Accept: 'application/json'
                }
            }
        );

        if (!response.ok) {
            throw new Error('Unable to load resume.');
        }

        const data = await response.json();

        if (!data[0]?.file_url) return;

        const url = new URL(data[0].file_url);

        if (url.protocol !== 'https:') return;

        link.href = url.href;

    } catch (error) {
        console.error('Resume loading failed:', error);
    }
}

loadResume();

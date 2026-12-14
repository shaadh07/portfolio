import {
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
} from './supabase-config.js';

export async function getPublishedProjects({
    featuredOnly = false
} = {}) {
    const params = new URLSearchParams({
        select: 'id,title,slug,overview_description,live_url,is_featured,display_order',
        is_published: 'eq.true',
        order: 'display_order.asc,id.asc'
    });

    if (featuredOnly) {
        params.set('is_featured', 'eq.true');
    }

    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/projects?${params}`,
        {
            headers: {
                apikey: SUPABASE_PUBLISHABLE_KEY,
                Accept: 'application/json'
            }
        }
    );

    if (!response.ok) {
        throw new Error(
            `Unable to load projects: ${response.status}`
        );
    }

    return response.json();
}
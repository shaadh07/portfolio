
import { getPublishedProjects } from './projects.js';

const arrow = `
    <svg class="ui-icon" viewBox="0 0 24 24"
         aria-hidden="true" focusable="false">
        <path d="M6 18 18 6M8 6h10v10"/>
    </svg>
`;

function getSafeUrl(value) {
    try {
        const url = new URL(value);

        return ['http:', 'https:'].includes(url.protocol)
            ? url.href
            : null;
    } catch {
        return null;
    }
}

function createProject(project, index) {
    const item = document.createElement('details');

    item.className = 'work-item';

    item.innerHTML = `
        <summary class="work-row">
            <span class="work-name">
                <span class="work-number"></span>
                <span class="work-title"></span>
            </span>

            <span class="work-discipline">View details</span>

            <span class="work-year"></span>

            <span class="work-arrow" aria-hidden="true">
                ${arrow}
            </span>
        </summary>

        <div class="work-expanded">
            <div class="work-overview">
                <div>
                    <p class="card-label">PROJECT OVERVIEW</p>
                    <p class="dynamic-project-description"></p>
                </div>

                <div class="work-project-info">
                    <div class="work-actions"></div>
                </div>
            </div>
        </div>
    `;

    item.querySelector('.work-number').textContent =
        String(index + 1).padStart(2, '0');

    item.querySelector('.work-title').textContent =
        project.title;

    item.querySelector(
        '.dynamic-project-description'
    ).textContent = project.overview_description || '';

    const url = getSafeUrl(project.live_url);

    if (url) {
        const link = document.createElement('a');

        link.className = 'work-action';
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.innerHTML = `View Project ${arrow}`;

        item.querySelector('.work-actions').append(link);
    }

    return item;
}

async function renderProjects() {
    const container = document.getElementById(
        'dynamic-projects'
    );

    if (!container) return;

    try {
        const projects = await getPublishedProjects({
            featuredOnly: true
        });

        const fragment = document.createDocumentFragment();

        const header = container.querySelector(
            '.work-list-header'
        )?.cloneNode(true);

        if (header) {
            header.children[1].textContent = 'Details';
            header.children[2].textContent = '';

            fragment.append(header);
        }

        projects.forEach((project, index) => {
            fragment.append(
                createProject(project, index)
            );
        });

        if (!projects.length) {
            const empty = document.createElement('p');

            empty.className = 'dynamic-project-message';
            empty.textContent = 'New projects coming soon.';

            fragment.append(empty);
        }

        const footer = document.createElement('div');

        footer.className = 'work-list-footer';

        const count = document.createElement('span');

        count.textContent =
            `${String(projects.length).padStart(2, '0')} ` +
            `${projects.length === 1 ? 'Project' : 'Projects'}`;

        footer.append(count);
        fragment.append(footer);

        container.replaceChildren(fragment);

        document.dispatchEvent(
            new CustomEvent('portfolio:projects-rendered')
        );

    } catch (error) {
        console.error('Unable to load projects:', error);

        // Preserve existing content during migration
        // if the database connection fails.
    }
}

renderProjects();

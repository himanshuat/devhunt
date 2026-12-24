const ICON_SPRITE = 'images/icons.svg';

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

const numberFormatter = new Intl.NumberFormat('en-US');

const elements = {
    themeToggle: document.getElementById('theme-toggle'),
    themeToggleLabel: document.getElementById('theme-toggle-label'),
    themeToggleIcon: document.getElementById('theme-toggle-icon'),

    searchBar: document.getElementById('search-bar'),
    usernameInput: document.getElementById('username-input'),
    searchSubmit: document.getElementById('search-submit'),
    searchError: document.getElementById('search-error'),

    profileCard: document.getElementById('profile-card'),
    statusAnnouncer: document.getElementById('status-announcer'),
    profileSkeleton: document.getElementById('profile-skeleton'),
    profileContent: document.getElementById('profile-content'),

    profileAvatar: document.getElementById('profile-avatar'),
    profileName: document.getElementById('profile-name'),
    profileHandle: document.getElementById('profile-handle'),
    profileJoinedDate: document.getElementById('profile-joined-date'),
    profileBio: document.getElementById('profile-bio'),

    statReposLink: document.getElementById('stat-repos-link'),
    statRepos: document.getElementById('stat-repos'),
    statFollowersLink: document.getElementById('stat-followers-link'),
    statFollowers: document.getElementById('stat-followers'),
    statFollowingLink: document.getElementById('stat-following-link'),
    statFollowing: document.getElementById('stat-following'),

    metaLocation: document.getElementById('meta-location'),
    metaX: document.getElementById('meta-x'),
    metaWebsite: document.getElementById('meta-website'),
    metaCompany: document.getElementById('meta-company'),

    emptyState: document.getElementById('empty-state'),
    emptyIconUse: document.getElementById('empty-icon-use'),
    emptyTitle: document.getElementById('empty-title'),
    emptyMessage: document.getElementById('empty-message'),
    emptyAction: document.getElementById('empty-action'),

    toast: document.getElementById('toast'),
    toastTitle: document.getElementById('toast-title'),
    toastMessage: document.getElementById('toast-message'),
};

let toastTimerId = null;

function normalizeWebsiteUrl(rawUrl) {
    if (!rawUrl || !rawUrl.trim()) return null;

    const trimmed = rawUrl.trim();
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

    try {
        const parsed = new URL(candidate);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            return null;
        }
        const cleanPath = parsed.pathname.replace(/\/$/, '');
        return {
            href: parsed.href,
            label: `${parsed.host}${cleanPath}`,
        };
    } catch {
        return null;
    }
}

function updateMetaItem(itemEl, value, href = null) {
    const slot = itemEl.querySelector('.meta-slot');
    const trimmed = typeof value === 'string' ? value.trim() : '';

    if (!trimmed) {
        itemEl.classList.add('is-unavailable');
        const span = document.createElement('span');
        span.className = 'meta-text';
        span.textContent = 'Not Available';
        slot.replaceChildren(span);
        return;
    }

    itemEl.classList.remove('is-unavailable');

    if (href) {
        const link = document.createElement('a');
        link.className = 'meta-link';
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = trimmed;
        link.title = trimmed;
        slot.replaceChildren(link);
        return;
    }

    const span = document.createElement('span');
    span.className = 'meta-text';
    span.textContent = trimmed;
    span.title = trimmed;
    slot.replaceChildren(span);
}

export function syncThemeUI(theme) {
    const isLight = theme === 'light';
    document.documentElement.dataset.theme = theme;
    elements.themeToggleLabel.textContent = isLight ? 'DARK' : 'LIGHT';
    elements.themeToggleIcon.setAttribute('href', `${ICON_SPRITE}#${isLight ? 'icon-moon' : 'icon-sun'}`);
    elements.themeToggle.setAttribute('aria-pressed', String(isLight));
    elements.themeToggle.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
}

export function showFieldError(message) {
    elements.searchBar.classList.add('has-error');
    elements.usernameInput.setAttribute('aria-invalid', 'true');
    elements.searchError.textContent = message;
    elements.searchError.hidden = false;
}

export function clearFieldError() {
    elements.searchBar.classList.remove('has-error');
    elements.usernameInput.setAttribute('aria-invalid', 'false');
    elements.searchError.textContent = '';
    elements.searchError.hidden = true;
}

export function setLoadingState(isLoading) {
    elements.profileCard.setAttribute('aria-busy', String(isLoading));
    elements.searchSubmit.disabled = isLoading;

    if (isLoading) {
        elements.profileContent.hidden = true;
        elements.emptyState.hidden = true;
        elements.profileSkeleton.hidden = false;
    } else {
        elements.profileSkeleton.hidden = true;
    }
}

export function renderProfile(user) {
    const displayName = user.name?.trim() || user.login;
    const profileUrl = user.html_url;
    const createdDate = new Date(user.created_at);

    elements.profileAvatar.src = user.avatar_url;
    elements.profileAvatar.alt = `${displayName}'s GitHub avatar`;

    elements.profileName.textContent = displayName;
    elements.profileHandle.textContent = `@${user.login}`;
    elements.profileHandle.href = profileUrl;

    elements.profileJoinedDate.dateTime = createdDate.toISOString().split('T')[0];
    elements.profileJoinedDate.textContent = dateFormatter.format(createdDate);

    const bioText = user.bio?.trim();
    if (bioText) {
        elements.profileBio.textContent = bioText;
        elements.profileBio.classList.remove('is-empty');
    } else {
        elements.profileBio.textContent = 'This profile has no bio';
        elements.profileBio.classList.add('is-empty');
    }

    const reposFormatted = numberFormatter.format(user.public_repos);
    const followersFormatted = numberFormatter.format(user.followers);
    const followingFormatted = numberFormatter.format(user.following);

    elements.statRepos.textContent = reposFormatted;
    elements.statReposLink.href = `${profileUrl}?tab=repositories`;
    elements.statReposLink.setAttribute('aria-label', `${reposFormatted} repositories for ${displayName} on GitHub`);

    elements.statFollowers.textContent = followersFormatted;
    elements.statFollowersLink.href = `${profileUrl}?tab=followers`;
    elements.statFollowersLink.setAttribute('aria-label', `${followersFormatted} followers of ${displayName} on GitHub`);

    elements.statFollowing.textContent = followingFormatted;
    elements.statFollowingLink.href = `${profileUrl}?tab=following`;
    elements.statFollowingLink.setAttribute('aria-label', `${displayName} follows ${followingFormatted} accounts on GitHub`);

    const xHandle = user.twitter_username?.trim() || '';
    const website = normalizeWebsiteUrl(user.blog);

    updateMetaItem(elements.metaLocation, user.location);
    updateMetaItem(elements.metaX, xHandle ? `@${xHandle}` : null, xHandle ? `https://x.com/${encodeURIComponent(xHandle)}` : null);
    updateMetaItem(elements.metaWebsite, website ? website.label : null, website ? website.href : null);
    updateMetaItem(elements.metaCompany, user.company);

    elements.emptyState.hidden = true;
    elements.profileContent.hidden = false;
    elements.statusAnnouncer.textContent = `Loaded GitHub profile for ${displayName}.`;
}

export function renderNotFoundState(username) {
    elements.emptyIconUse.setAttribute('href', `${ICON_SPRITE}#icon-not-found`);
    elements.emptyTitle.textContent = 'No GitHub user found';

    const handleSpan = document.createElement('span');
    handleSpan.className = 'empty-handle';
    handleSpan.textContent = `@${username}`;

    elements.emptyMessage.replaceChildren(
        document.createTextNode("We couldn't find "),
        handleSpan,
        document.createTextNode('. Double-check the spelling and try again.')
    );

    elements.emptyAction.textContent = 'Back to default profile';
    elements.profileContent.hidden = true;
    elements.emptyState.hidden = false;
    elements.statusAnnouncer.textContent = `No GitHub user found for ${username}.`;
}

export function renderFallbackErrorState(message) {
    elements.emptyIconUse.setAttribute('href', `${ICON_SPRITE}#icon-alert`);
    elements.emptyTitle.textContent = 'Unable to load profile';
    elements.emptyMessage.textContent = message;
    elements.emptyAction.textContent = 'Try again';
    elements.profileContent.hidden = true;
    elements.emptyState.hidden = false;
    elements.statusAnnouncer.textContent = message;
}

export function showToast(title, message) {
    if (toastTimerId) {
        clearTimeout(toastTimerId);
    }
    elements.toastTitle.textContent = title;
    elements.toastMessage.textContent = message;
    elements.toast.hidden = false;

    toastTimerId = window.setTimeout(() => {
        hideToast();
    }, 6000);
}

export function hideToast() {
    if (toastTimerId) {
        clearTimeout(toastTimerId);
        toastTimerId = null;
    }
    elements.toast.hidden = true;
}

export function revealProfileCard() {
    elements.profileContent.hidden = false;
}
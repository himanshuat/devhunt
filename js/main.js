import { fetchGitHubUser, ApiError } from './api.js';
import {
    syncThemeUI,
    showFieldError,
    clearFieldError,
    setLoadingState,
    renderProfile,
    renderNotFoundState,
    renderFallbackErrorState,
    showToast,
    hideToast,
    revealProfileCard,
} from './ui.js';

const DEFAULT_USERNAME = 'github';
const THEME_STORAGE_KEY = 'devhunt-theme';
const GITHUB_USERNAME_REGEX = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

const themeToggleBtn = document.getElementById('theme-toggle');
const searchForm = document.getElementById('search-form');
const usernameInput = document.getElementById('username-input');
const emptyActionBtn = document.getElementById('empty-action');
const toastCloseBtn = document.getElementById('toast-close');
const toastEl = document.getElementById('toast');

let activeController = null;
let hasLoadedProfile = false;
let emptyActionMode = 'reset';
let lastAttemptedUsername = DEFAULT_USERNAME;

function getStoredTheme() {
    try {
        const stored = localStorage.getItem(THEME_STORAGE_KEY);
        return stored === 'light' || stored === 'dark' ? stored : null;
    } catch {
        return null;
    }
}

function saveTheme(theme) {
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        // Ignore storage errors in restricted browsing contexts
    }
}

function initTheme() {
    const current = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    syncThemeUI(current);

    themeToggleBtn.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        syncThemeUI(next);
        saveTheme(next);
    });

    const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
    mediaQuery.addEventListener('change', (event) => {
        if (!getStoredTheme()) {
            syncThemeUI(event.matches ? 'light' : 'dark');
        }
    });
}

async function loadUser(username) {
    if (activeController) {
        activeController.abort();
    }

    activeController = new AbortController();
    lastAttemptedUsername = username;
    setLoadingState(true);

    try {
        const user = await fetchGitHubUser(username, activeController.signal);
        renderProfile(user);
        hasLoadedProfile = true;
        hideToast();
    } catch (error) {
        if (error.name === 'AbortError') {
            return;
        }

        if (error instanceof ApiError && error.code === 'NOT_FOUND') {
            emptyActionMode = 'reset';
            renderNotFoundState(username);
            return;
        }

        const title = error instanceof ApiError && error.code === 'RATE_LIMIT'
            ? 'GitHub API rate limit reached'
            : 'Request failed';
        const message = error instanceof ApiError
            ? error.message
            : 'Something went wrong while fetching this profile.';

        showToast(title, message);

        if (hasLoadedProfile) {
            revealProfileCard();
        } else {
            emptyActionMode = 'retry';
            renderFallbackErrorState(message);
        }
    } finally {
        setLoadingState(false);
    }
}

searchForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const username = usernameInput.value.trim();

    if (!username) {
        showFieldError('Please enter a GitHub username.');
        usernameInput.focus();
        return;
    }

    if (!GITHUB_USERNAME_REGEX.test(username)) {
        showFieldError('Use letters, numbers, or single hyphens only (max 39 characters).');
        usernameInput.focus();
        return;
    }

    clearFieldError();
    loadUser(username);
});

usernameInput.addEventListener('input', () => {
    clearFieldError();
});

emptyActionBtn.addEventListener('click', () => {
    clearFieldError();
    if (emptyActionMode === 'retry') {
        loadUser(lastAttemptedUsername);
    } else {
        usernameInput.value = '';
        loadUser(DEFAULT_USERNAME);
    }
});

toastCloseBtn.addEventListener('click', hideToast);

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !toastEl.hidden) {
        hideToast();
    }
});

initTheme();
loadUser(DEFAULT_USERNAME);
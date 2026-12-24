const GITHUB_USERS_ENDPOINT = 'https://api.github.com/users/';

export class ApiError extends Error {
    constructor(code, message, resetMinutes = null) {
        super(message);
        this.name = 'ApiError';
        this.code = code;
        this.resetMinutes = resetMinutes;
    }
}

function getResetMinutes(response) {
    const resetHeader = response.headers.get('x-ratelimit-reset');
    if (!resetHeader) return null;

    const resetMs = Number(resetHeader) * 1000;
    if (!Number.isFinite(resetMs)) return null;

    const diffMinutes = Math.ceil((resetMs - Date.now()) / 60000);
    return diffMinutes > 0 ? diffMinutes : 1;
}

export async function fetchGitHubUser(username, signal) {
    let response;

    try {
        response = await fetch(`${GITHUB_USERS_ENDPOINT}${encodeURIComponent(username)}`, {
            headers: { Accept: 'application/vnd.github+json' },
            signal,
        });
    } catch (error) {
        if (error.name === 'AbortError') {
            throw error;
        }
        throw new ApiError('NETWORK', 'Unable to reach GitHub. Check your internet connection and try again.');
    }

    if (response.status === 404) {
        throw new ApiError('NOT_FOUND', `No GitHub user found for ${username}.`);
    }

    if (response.status === 403 || response.status === 429) {
        const remaining = response.headers.get('x-ratelimit-remaining');
        if (remaining === '0' || response.status === 429) {
            const minutes = getResetMinutes(response);
            const waitText = minutes
                ? `Try again in about ${minutes} minute${minutes === 1 ? '' : 's'}.`
                : 'Please wait a bit and try again.';
            throw new ApiError('RATE_LIMIT', `Unauthenticated GitHub API limit (60 req/hr) reached. ${waitText}`, minutes);
        }
    }

    if (!response.ok) {
        throw new ApiError('HTTP_ERROR', `GitHub returned an unexpected error (HTTP ${response.status}).`);
    }

    return response.json();
}
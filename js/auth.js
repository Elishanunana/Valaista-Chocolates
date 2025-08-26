// Basic Authentication Script for Valaista Chocolates

// Mock user database (in a real application, this would be server-side)
const users = [
    { username: 'admin@valaista.com', password: 'ChocolateLove2024!' },
    { username: 'customer@example.com', password: 'ValaistaTaste123' }
];

document.addEventListener('DOMContentLoaded', () => {
    // Get all necessary DOM elements
    const loginModal = document.getElementById('login-modal');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    const logoutButton = document.getElementById('logout-button');
    const showLoginModal = document.getElementById('show-login-modal');
    const userProfile = document.querySelector('.user-profile');
    const usernameSpan = document.querySelector('.username');

    // Add login modal trigger
    if (showLoginModal && loginModal) {
        showLoginModal.addEventListener('click', () => {
            loginModal.style.display = 'flex';
        });
    }

    // Close modal when clicking outside
    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) {
                loginModal.style.display = 'none';
            }
        });
    }

    // Login form submission handler
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username')?.value;
            const password = document.getElementById('password')?.value;

            const user = authenticateUser(username, password);

            if (user) {
                localStorage.setItem('currentUser', JSON.stringify(user));
                loginModal.style.display = 'none';
                updateUIForLoggedInUser(user);
            } else if (loginError) {
                loginError.textContent = 'Invalid username or password';
                loginError.style.display = 'block';
            }
        });
    }

    // Logout handler
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            updateUIForLoggedOutUser();
        });
    }

    // Check initial login status
    checkInitialLoginStatus();

    function authenticateUser(username, password) {
        return users.find(user => 
            user.username === username && user.password === password
        );
    }

    function checkInitialLoginStatus() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (currentUser) {
            updateUIForLoggedInUser(currentUser);
        } else {
            updateUIForLoggedOutUser();
        }
    }

    function updateUIForLoggedInUser(user) {
        if (showLoginModal) showLoginModal.style.display = 'none';
        if (userProfile) {
            userProfile.style.display = 'block';
            if (usernameSpan) usernameSpan.textContent = user.username;
        }
    }

    function updateUIForLoggedOutUser() {
        if (showLoginModal) showLoginModal.style.display = 'block';
        if (userProfile) userProfile.style.display = 'none';
    }
});
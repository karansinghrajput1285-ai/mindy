function logout() {
    fetch('/logout')
        .then(() => {
            window.location.href = '/';
        })
        .catch(err => {
            console.error("Logout failed:", err);
        });
}

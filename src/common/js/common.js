const Toast = {
    container: null,
    init: function() {
        this.container = document.createElement('div');
        this.container.className = 'toast-container';
        document.body.appendChild(this.container);
    },
    show: function(message, type = 'success', duration = 3000) {
        if (!this.container) {
            this.init();
        }
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span>${message}</span>
        `;
        this.container.appendChild(toast);
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => {
                this.container.removeChild(toast);
            }, 300);
        }, duration);
    },
    success: function(message) {
        this.show(message, 'success');
    },
    error: function(message) {
        this.show(message, 'error');
    },
    warning: function(message) {
        this.show(message, 'warning');
    }
};
const Clipboard = {
    copy: function(text, successCallback, errorCallback) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                successCallback && successCallback();
            }).catch(() => {
                this.fallbackCopy(text, successCallback, errorCallback);
            });
        } else {
            this.fallbackCopy(text, successCallback, errorCallback);
        }
    },
    fallbackCopy: function(text, successCallback, errorCallback) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        try {
            document.execCommand('copy');
            successCallback && successCallback();
        } catch (e) {
            errorCallback && errorCallback(e);
        } finally {
            document.body.removeChild(textarea);
        }
    }
};
const Utils = {
    formatJson: function(obj) {
        return JSON.stringify(obj, null, 2);
    },
    parseJson: function(str) {
        try {
            return JSON.parse(str);
        } catch (e) {
            return null;
        }
    },
    generateId: function() {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    throttle: function(func, limit) {
        let inThrottle;
        return function executedFunction(...args) {
            if (!inThrottle) {
                func(...args);
                inThrottle = true;
                setTimeout(() => (inThrottle = false), limit);
            }
        };
    }
};
const Sidebar = {
    init: function() {
        const sidebar = document.getElementById('sidebar');
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (href && href !== '#' && href !== '') {
                    window.location.href = href;
                } else {
                    e.preventDefault();
                    const parent = this.parentElement;
                    navLinks.forEach(l => l.parentElement.classList.remove('active'));
                    parent.classList.add('active');
                }
            });
        });
    }
};
document.addEventListener('DOMContentLoaded', function() {
    Toast.init();
    Sidebar.init();
});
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
    toast.className = 'toast ' + type;
    toast.innerHTML = '<span>' + message + '</span>';
    const colors = { success: '#52c41a', error: '#ff4d4f', warning: '#faad14', info: '#1890ff' };
    toast.style.background = colors[type] || colors.info;
    toast.style.position = 'fixed';
    toast.style.top = '80px';
    toast.style.right = '24px';
    toast.style.padding = '12px 20px';
    toast.style.borderRadius = '4px';
    toast.style.color = '#fff';
    toast.style.fontSize = '14px';
    toast.style.zIndex = '10000';
    toast.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
    toast.style.animation = 'slideIn 0.3s ease';
    this.container.appendChild(toast);
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease';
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
  formatJson: function(obj, indent = 2) {
    return JSON.stringify(obj, null, indent);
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
    return function executedFunction() {
      const context = this;
      const args = arguments;
      const later = function() {
        timeout = null;
        func.apply(context, args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },
  highlightJson: function(obj) {
    return this.formatJson(obj)
      .replace(/"([^"]+)":/g, '<span class="json-key">"$1"</span>:')
      .replace(/: "([^"]+)"/g, ': <span class="json-string">"$1"</span>')
      .replace(/: (\d+)/g, ': <span class="json-number">$1</span>')
      .replace(/: (true|false)/g, ': <span class="json-boolean">$1</span>')
      .replace(/: null/g, ': <span class="json-null">null</span>');
  },
  copyToClipboard: async function(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    }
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
          return;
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

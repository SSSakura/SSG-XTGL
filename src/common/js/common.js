const Utils = {
  formatJson: function(obj, indent = 2) {
    return JSON.stringify(obj, null, indent);
  },
  
  parseJson: function(str) {
    try {
      return JSON.parse(str);
    } catch (e) {
      console.error('JSON parse error:', e);
      return null;
    }
  },
  
  isValidJson: function(str) {
    try {
      JSON.parse(str);
      return true;
    } catch {
      return false;
    }
  },
  
  highlightJson: function(json) {
    if (typeof json !== 'string') {
      json = this.formatJson(json);
    }
    return json
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"([^"]+)":/g, '<span class="json-key">"$1"</span>:')
      .replace(/"([^"]+)"/g, '<span class="json-string">"$1"</span>')
      .replace(/\b(\d+)\b/g, '<span class="json-number">$1</span>')
      .replace(/\b(true|false)\b/g, '<span class="json-boolean">$1</span>')
      .replace(/\b(null)\b/g, '<span class="json-null">$1</span>');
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
  },
  
  generateId: function() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },
  
  copyToClipboard: async function(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.left = '-999999px';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        return true;
      } catch (e) {
        return false;
      } finally {
        document.body.removeChild(textArea);
      }
    }
  },
  
  showToast: function(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      padding: 12px 20px;
      border-radius: 6px;
      color: #fff;
      font-size: 14px;
      z-index: 9999;
      opacity: 0;
      transform: translateX(100%);
      transition: all 0.3s ease;
    `;
    
    const colors = {
      success: '#52c41a',
      error: '#f5222d',
      warning: '#faad14',
      info: '#1890ff'
    };
    toast.style.backgroundColor = colors[type] || colors.info;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(0)';
    }, 10);
    
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, duration);
  }
};

const DOM = {
  on: function(element, event, handler) {
    if (element) {
      element.addEventListener(event, handler);
    }
  },
  
  off: function(element, event, handler) {
    if (element) {
      element.removeEventListener(event, handler);
    }
  },
  
  delegate: function(parent, selector, event, handler) {
    parent.addEventListener(event, function(e) {
      const target = e.target.closest(selector);
      if (target) {
        handler.call(target, e);
      }
    });
  },
  
  find: function(selector, context = document) {
    return context.querySelector(selector);
  },
  
  findAll: function(selector, context = document) {
    return Array.from(context.querySelectorAll(selector));
  },
  
  addClass: function(element, className) {
    if (element) {
      element.classList.add(className);
    }
  },
  
  removeClass: function(element, className) {
    if (element) {
      element.classList.remove(className);
    }
  },
  
  toggleClass: function(element, className) {
    if (element) {
      element.classList.toggle(className);
    }
  },
  
  hasClass: function(element, className) {
    return element ? element.classList.contains(className) : false;
  },
  
  setText: function(element, text) {
    if (element) {
      element.textContent = text;
    }
  },
  
  setHtml: function(element, html) {
    if (element) {
      element.innerHTML = html;
    }
  },
  
  getAttr: function(element, attr) {
    return element ? element.getAttribute(attr) : null;
  },
  
  setAttr: function(element, attr, value) {
    if (element) {
      element.setAttribute(attr, value);
    }
  },
  
  removeAttr: function(element, attr) {
    if (element) {
      element.removeAttribute(attr);
    }
  },
  
  show: function(element) {
    if (element) {
      element.style.display = '';
    }
  },
  
  hide: function(element) {
    if (element) {
      element.style.display = 'none';
    }
  },
  
  create: function(tagName, options = {}) {
    const element = document.createElement(tagName);
    if (options.className) {
      element.className = options.className;
    }
    if (options.textContent) {
      element.textContent = options.textContent;
    }
    if (options.innerHTML) {
      element.innerHTML = options.innerHTML;
    }
    if (options.attrs) {
      Object.keys(options.attrs).forEach(key => {
        element.setAttribute(key, options.attrs[key]);
      });
    }
    return element;
  }
};

const Sidebar = {
  init: function() {
    const menuItems = DOM.findAll('.sidebar-menu-item.has-children');
    menuItems.forEach(item => {
      const link = item.querySelector('a');
      DOM.on(link, 'click', function(e) {
        const href = this.getAttribute('href');
        if (href === 'javascript:void(0)' || href === '#') {
          e.preventDefault();
          DOM.toggleClass(item, 'expanded');
        }
      });
    });
    
    const subLinks = DOM.findAll('.sidebar-submenu a');
    subLinks.forEach(link => {
      DOM.on(link, 'click', function(e) {
        const href = this.getAttribute('href');
        if (href !== 'javascript:void(0)' && href !== '#') {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        subLinks.forEach(l => DOM.removeClass(l.parentElement, 'active'));
        DOM.addClass(this.parentElement, 'active');
      });
    });
  }
};

const Tree = {
  init: function() {
    DOM.delegate(document, '.tree-icon', 'click', function(e) {
      e.stopPropagation();
      const parent = this.parentElement;
      DOM.toggleClass(parent, 'expanded');
    });
    
    DOM.delegate(document, '.tree-node-item > a', 'click', function(e) {
      e.preventDefault();
      const items = DOM.findAll('.tree-node-item');
      items.forEach(item => DOM.removeClass(item, 'active'));
      DOM.addClass(this.parentElement, 'active');
    });
  },
  
  render: function(data, container) {
    const renderNode = function(node, level = 0) {
      const hasChildren = node.children && node.children.length > 0;
      const html = `
        <li class="tree-node-item${hasChildren ? '' : ' no-children'}${node.active ? ' active expanded' : ''}">
          <a href="javascript:void(0)">
            <span class="tree-icon"></span>
            <span class="tree-label">${node.label}</span>
            <span class="tree-actions">
              <span class="tree-action-btn" data-action="add" title="新增">+</span>
              <span class="tree-action-btn" data-action="edit" title="编辑">✎</span>
              <span class="tree-action-btn" data-action="delete" title="删除">×</span>
            </span>
          </a>
          ${hasChildren ? `<ul class="tree-node-children">${node.children.map(n => renderNode(n, level + 1)).join('')}</ul>` : ''}
        </li>
      `;
      return html;
    };
    
    DOM.setHtml(container, `<ul class="tree-node">${data.map(node => renderNode(node)).join('')}</ul>`);
    Tree.init();
  }
};

const JsonEditor = {
  init: function(selector) {
    const editors = DOM.findAll(selector);
    editors.forEach(editor => {
      const textarea = DOM.find('.json-editor-textarea', editor);
      const formatBtn = DOM.find('.json-editor-btn.format', editor);
      const compactBtn = DOM.find('.json-editor-btn.compact', editor);
      const validateBtn = DOM.find('.json-editor-btn.validate', editor);
      const copyBtn = DOM.find('.json-editor-btn.copy', editor);
      
      if (formatBtn) {
        DOM.on(formatBtn, 'click', function() {
          const value = textarea.value.trim();
          if (Utils.isValidJson(value)) {
            const parsed = Utils.parseJson(value);
            textarea.value = Utils.formatJson(parsed, 2);
            Utils.showToast('JSON已格式化', 'success');
          } else {
            Utils.showToast('无效的JSON格式', 'error');
          }
        });
      }
      
      if (compactBtn) {
        DOM.on(compactBtn, 'click', function() {
          const value = textarea.value.trim();
          if (Utils.isValidJson(value)) {
            const parsed = Utils.parseJson(value);
            textarea.value = Utils.formatJson(parsed, 0);
            Utils.showToast('JSON已压缩', 'success');
          } else {
            Utils.showToast('无效的JSON格式', 'error');
          }
        });
      }
      
      if (validateBtn) {
        DOM.on(validateBtn, 'click', function() {
          const value = textarea.value.trim();
          if (Utils.isValidJson(value)) {
            Utils.showToast('JSON格式有效', 'success');
          } else {
            Utils.showToast('JSON格式无效', 'error');
          }
        });
      }
      
      if (copyBtn) {
        DOM.on(copyBtn, 'click', async function() {
          const success = await Utils.copyToClipboard(textarea.value);
          if (success) {
            Utils.showToast('已复制到剪贴板', 'success');
          } else {
            Utils.showToast('复制失败', 'error');
          }
        });
      }
    });
  }
};

const Modal = {
  open: function(selector) {
    const overlay = DOM.find(selector);
    if (overlay) {
      DOM.addClass(overlay, 'visible');
      document.body.style.overflow = 'hidden';
    }
  },
  
  close: function(selector) {
    const overlay = DOM.find(selector);
    if (overlay) {
      DOM.removeClass(overlay, 'visible');
      document.body.style.overflow = '';
    }
  },
  
  init: function() {
    DOM.delegate(document, '.modal-close', 'click', function() {
      const overlay = this.closest('.modal-overlay');
      Modal.close(`#${overlay.id}`);
    });
    
    DOM.delegate(document, '.modal-overlay', 'click', function(e) {
      if (e.target === this) {
        Modal.close(`#${this.id}`);
      }
    });
  }
};

const Form = {
  validate: function(form) {
    const requiredFields = DOM.findAll('[required]', form);
    let isValid = true;
    
    requiredFields.forEach(field => {
      if (!field.value.trim()) {
        DOM.addClass(field, 'error');
        isValid = false;
      } else {
        DOM.removeClass(field, 'error');
      }
    });
    
    return isValid;
  },
  
  serialize: function(form) {
    const data = {};
    const fields = DOM.findAll('input, select, textarea', form);
    
    fields.forEach(field => {
      const name = DOM.getAttr(field, 'name');
      if (name) {
        let value = field.value;
        
        if (field.type === 'checkbox') {
          value = field.checked;
        } else if (field.type === 'radio') {
          if (field.checked) {
            data[name] = value;
          }
          return;
        } else if (field.dataset.type === 'json') {
          try {
            value = JSON.parse(value);
          } catch {
            value = null;
          }
        } else if (!isNaN(value) && value !== '') {
          value = parseFloat(value);
        }
        
        data[name] = value;
      }
    });
    
    return data;
  }
};

document.addEventListener('DOMContentLoaded', function() {
  Sidebar.init();
  Tree.init();
  JsonEditor.init('.json-editor');
  Modal.init();
  
  DOM.delegate(document, 'form', 'submit', function(e) {
    e.preventDefault();
    if (Form.validate(this)) {
      const data = Form.serialize(this);
      console.log('Form data:', data);
      Utils.showToast('提交成功', 'success');
    } else {
      Utils.showToast('请填写必填项', 'warning');
    }
  });
});

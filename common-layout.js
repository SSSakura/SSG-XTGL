// common-layout.js
class CommonLayout {
    constructor() {
        this.currentPage = window.location.pathname.split('/').pop() || 'index.html';
        this.init();
    }

    init() {
        this.renderHeader();
        this.renderSidebar();
        this.renderBreadcrumb();
        this.bindEvents();
        this.highlightCurrentMenu();
        this.updateTopNavHighlight();
        this.initPageTransition();
    }

    updateTopNavHighlight() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        const activeTopNav = MENU_CONFIG.topNav.find(item => item.active);
        if (activeTopNav) {
            document.querySelectorAll('.nav-item').forEach(item => {
                if (item.textContent.trim() === activeTopNav.name) {
                    item.classList.add('active');
                }
            });
        }
    }

    renderHeader() {
        const headerHTML = `
            <header class="header">
                <div class="logo-section">
                    <div class="logo">
                        <i class="${MENU_CONFIG.systemIcon}"></i>
                    </div>
                    <h1 class="system-title">${MENU_CONFIG.systemName}</h1>
                </div>
                
                <div class="header-right">
                    <div class="header-nav">
                        ${MENU_CONFIG.topNav.map(item => `
                            <a href="#" class="nav-item ${item.active ? 'active' : ''}">${item.name}</a>
                        `).join('')}
                    </div>
                    <div class="header-icon tooltip" data-tooltip="消息通知">
                        <i class="fas fa-bell"></i>
                    </div>
                    <div class="header-icon tooltip" data-tooltip="系统设置">
                        <i class="fas fa-cog"></i>
                    </div>
                    <div class="user-info">
                        <div class="user-avatar">管</div>
                        <span>管理员</span>
                        <i class="fas fa-chevron-down" style="font-size: 12px;"></i>
                    </div>
                </div>
            </header>
        `;
        
        document.body.insertAdjacentHTML('afterbegin', headerHTML);
    }

    renderSidebar() {
        // 渲染所有侧边栏菜单，让 highlightCurrentMenu 能找到当前页面的菜单项
        const sidebarHTML = `
            <aside class="sidebar">
                ${MENU_CONFIG.sidebarMenus.map(menu => `
                    <div class="menu-item" data-menu-id="${menu.id}">
                        <a href="#" class="menu-link" data-menu="${menu.id}">
                            <i class="${menu.icon} menu-icon"></i>
                            <span class="menu-text">${menu.title}</span>
                            <i class="fas fa-chevron-right menu-arrow"></i>
                        </a>
                        <div class="submenu">
                            ${menu.children.map(child => `
                                <a href="${child.url}" class="submenu-link" data-page="${child.name}">
                                    ${child.name}
                                </a>
                            `).join('')}
                        </div>
                    </div>
                `).join('')}
            </aside>
        `;
        
        document.body.insertAdjacentHTML('beforeend', sidebarHTML);
    }

renderBreadcrumb() {
    const currentPageName = this.getCurrentPageName();
    const parentMenu = this.getParentMenu();
    const topNavName = this.getTopNavName();

    // 构建面包屑路径
    let breadcrumbHTML = `
        <nav class="breadcrumb">
            <a href="#"><i class="fas fa-home"></i> 首页</a>
            <span class="separator">/</span>
    `;

    if (topNavName) {
        breadcrumbHTML += `<a href="#">${topNavName}</a><span class="separator">/</span>`;
    }

    // 添加父菜单（即 sidebarMenus 的 title）
    if (parentMenu && parentMenu.title) {
        breadcrumbHTML += `<a href="#">${parentMenu.title}</a><span class="separator">/</span>`;
    }

    // 添加当前页面名称（来自 children.name）
    if (currentPageName) {
        breadcrumbHTML += `<span class="current" id="current-page">${currentPageName}</span>`;
    }

    breadcrumbHTML += `
        </nav>
    `;

    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        const existingBreadcrumb = mainContent.querySelector('.breadcrumb');
        if (existingBreadcrumb) {
            existingBreadcrumb.remove();
        }
        mainContent.insertAdjacentHTML('afterbegin', breadcrumbHTML);
    }
}

    getTopNavName() {
        // 从 MENU_CONFIG 中获取当前激活的顶级导航名称
        const activeTopNav = MENU_CONFIG.topNav.find(item => item.active);
        return activeTopNav ? activeTopNav.name : '';
    }

    getActiveTopNavId() {
        // 从 MENU_CONFIG 中获取当前激活的顶级导航ID
        const activeTopNav = MENU_CONFIG.topNav.find(item => item.active);
        return activeTopNav ? activeTopNav.id : 'data-management';
    }

    getCurrentPageName() {
        // 优先从 MENU_CONFIG 中查找
        for (let menu of MENU_CONFIG.sidebarMenus) {
            for (let child of menu.children) {
                // 精确匹配或包含匹配
                if (child.url && (child.url === this.currentPage || this.currentPage.includes(child.url.replace('.html', '')))) {
                    return child.name;
                }
            }
        }
        
        // 如果没找到，返回文件名去掉后缀
        return this.currentPage.replace('.html', '') || '未知页面';
    }

    getParentMenu() {
        for (let menu of MENU_CONFIG.sidebarMenus) {
            const found = menu.children.find(child => 
                child.url && (child.url === this.currentPage || this.currentPage.includes(child.url.replace('.html', '')))
            );
            if (found) return menu;
        }
        return null;
    }

    highlightCurrentMenu() {
        // 移除所有激活状态
        document.querySelectorAll('.menu-link, .submenu-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('open');
        });

        const submenuLinks = document.querySelectorAll('.submenu-link');
        let found = false;

        // 获取当前页面文件名（不含路径）
        const currentPageName = this.currentPage.split('/').pop();

        submenuLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (!href || href === '') {
                return;
            }
            
            // 获取链接的文件名
            const hrefFileName = href.split('/').pop();
            
            // 匹配逻辑：精确匹配文件名
            if (hrefFileName === currentPageName) {
                link.classList.add('active');
                
                const parentMenuItem = link.closest('.menu-item');
                if (parentMenuItem) {
                    parentMenuItem.classList.add('open');
                    const parentLink = parentMenuItem.querySelector('.menu-link');
                    if (parentLink) {
                        parentLink.classList.add('active');
                    }
                    // 高亮对应的顶部导航
                    this.highlightTopNav(parentMenuItem);
                }
                
                found = true;
            }
        });
        
        // 根据当前激活的顶部导航显示/隐藏对应组的菜单
        this.showActiveNavMenus();

        // 如果没找到匹配的子菜单，尝试匹配父菜单
        if (!found) {
            const menuItems = document.querySelectorAll('.menu-item');
            menuItems.forEach(item => {
                const subLinks = item.querySelectorAll('.submenu-link');
                subLinks.forEach(subLink => {
                    const href = subLink.getAttribute('href');
                    if (href && href !== '') {
                        const hrefFileName = href.split('/').pop();
                        if (hrefFileName === currentPageName) {
                            item.classList.add('open');
                            const parentLink = item.querySelector('.menu-link');
                            if (parentLink) {
                                parentLink.classList.add('active');
                            }
                            this.highlightTopNav(item);
                            found = true;
                        }
                    }
                });
            });
        }

        // 如果还是没找到，默认选中第一个顶部导航
        if (!found) {
            const navItems = document.querySelectorAll('.nav-item');
            if (navItems.length > 0) {
                navItems[0].classList.add('active');
            }
        }
    }

    // 高亮对应的顶部导航
    highlightTopNav(menuItem) {
        if (!menuItem) return;
        
        const menuId = menuItem.getAttribute('data-menu-id');
        if (!menuId) return;
        
        // 查找对应的顶部导航
        const menuConfig = MENU_CONFIG.sidebarMenus.find(menu => menu.id === menuId);
        if (menuConfig && menuConfig.parentNav) {
            // 更新 MENU_CONFIG.topNav 中的 active 属性
            MENU_CONFIG.topNav.forEach(nav => {
                nav.active = (nav.id === menuConfig.parentNav);
            });
            
            // 更新 DOM 中的 active class
            document.querySelectorAll('.nav-item').forEach(item => {
                item.classList.remove('active');
            });
            
            // 根据parentNav找到对应的顶部导航
            const topNav = MENU_CONFIG.topNav.find(nav => nav.id === menuConfig.parentNav);
            if (topNav) {
                document.querySelectorAll('.nav-item').forEach(item => {
                    if (item.textContent.trim() === topNav.name) {
                        item.classList.add('active');
                    }
                });
            }
        }
    }

    showActiveNavMenus() {
        const activeNavId = this.getActiveTopNavId();
        document.querySelectorAll('.menu-item').forEach(menuItem => {
            const menuId = menuItem.getAttribute('data-menu-id');
            // 从配置中查找该菜单的 parentNav
            const menuConfig = MENU_CONFIG.sidebarMenus.find(menu => menu.id === menuId);
            if (menuConfig && menuConfig.parentNav === activeNavId) {
                menuItem.style.display = '';
            } else {
                menuItem.style.display = 'none';
            }
        });
    }

    bindEvents() {
        // 顶部导航点击事件
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const navName = item.textContent.trim();
                
                // 更新顶部导航激活状态
                document.querySelectorAll('.nav-item').forEach(nav => {
                    nav.classList.remove('active');
                });
                item.classList.add('active');
                
                // 更新MENU_CONFIG中的active状态
                MENU_CONFIG.topNav.forEach(nav => {
                    nav.active = nav.name === navName;
                });
                
                // 显示/隐藏对应组的侧边栏菜单
                this.showActiveNavMenus();
            });
        });

        this.bindSidebarMenuEvents();

        document.querySelectorAll('.header-icon').forEach(icon => {
            icon.addEventListener('click', function() {
                this.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    this.style.transform = '';
                }, 150);
            });
        });
    }

    bindSidebarMenuEvents() {
        document.querySelectorAll('.menu-link').forEach(link => {
            const menuItem = link.closest('.menu-item');
            const submenu = menuItem.querySelector('.submenu');
            
            if (submenu) {
                link.addEventListener('click', function(e) {
                    e.preventDefault();
                    document.querySelectorAll('.menu-item').forEach(item => {
                        if (item !== menuItem) item.classList.remove('open');
                    });
                    menuItem.classList.toggle('open');
                });
            }
        });

        // 子菜单链接点击事件
        document.querySelectorAll('.submenu-link').forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                const url = this.getAttribute('href');
                if (url && url !== '#') {
                    window.location.href = url;
                }
            });
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth <= 768) {
                this.addMobileMenuButton();
            }
        });

        if (window.innerWidth <= 768) {
            this.addMobileMenuButton();
        }

        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
                e.preventDefault();
                this.toggleSidebar();
            }
            
            if (e.key === 'Escape' && window.innerWidth <= 768) {
                const sidebar = document.querySelector('.sidebar');
                sidebar.classList.remove('open');
            }
        });
    }

    addMobileMenuButton() {
        if (document.querySelector('.mobile-menu-btn')) return;
        
        const header = document.querySelector('.header');
        const menuButton = document.createElement('div');
        menuButton.className = 'header-icon mobile-menu-btn';
        menuButton.innerHTML = '<i class="fas fa-bars"></i>';
        menuButton.onclick = () => this.toggleSidebar();
        menuButton.style.marginRight = '12px';
        
        const logoSection = header.querySelector('.logo-section');
        logoSection.insertBefore(menuButton, logoSection.firstChild);
    }

    toggleSidebar() {
        const sidebar = document.querySelector('.sidebar');
        sidebar.classList.toggle('open');
    }

    initPageTransition() {
        document.body.style.opacity = '0';
        document.body.style.transition = 'opacity 0.3s ease';
        
        setTimeout(() => {
            document.body.style.opacity = '1';
        }, 100);
    }

    showMessage(message, type = 'info', duration = 3000) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-times-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        
        messageDiv.innerHTML = `
            <i class="fas ${icons[type] || icons.info}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.style.animation = 'slideOut 0.3s ease forwards';
            setTimeout(() => messageDiv.remove(), 300);
        }, duration);
    }

    getMessageColor(type) {
        const colors = {
            success: '#27ae60',
            error: '#e74c3c',
            warning: '#f39c12',
            info: '#3498db'
        };
        return colors[type] || colors.info;
    }

    confirm(message, onConfirm, onCancel) {
        if (window.confirm(message)) {
            if (onConfirm) onConfirm();
        } else {
            if (onCancel) onCancel();
        }
    }

    showLoading(text = '加载中...') {
        const loadingDiv = document.createElement('div');
        loadingDiv.id = 'global-loading';
        loadingDiv.innerHTML = `
            <div class="loading-spinner">
                <div class="spinner"></div>
                <p>${text}</p>
            </div>
        `;
        
        loadingDiv.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 99999;
            color: white;
            flex-direction: column;
            gap: 16px;
        `;
        
        document.body.appendChild(loadingDiv);
    }

    hideLoading() {
        const loadingDiv = document.getElementById('global-loading');
        if (loadingDiv) {
            loadingDiv.remove();
        }
    }

    // ==================== 统一筛选栏方法 ====================
    renderFilterBar(options = {}) {
        const { 
            items = [], 
            onFilter, 
            containerId = 'filter-bar-container' 
        } = options;

        const container = document.getElementById(containerId);
        if (!container) return;

        let html = '<div class="filter-bar"><div class="filter-row">';
        
        items.forEach(item => {
            switch (item.type) {
                case 'select':
                    html += `
                        <div class="filter-item">
                            <label>${item.label}</label>
                            <select class="form-select" id="${item.id}">
                                ${item.options.map(opt => `<option value="${opt.value}"${opt.selected ? ' selected' : ''}>${opt.label}</option>`).join('')}
                            </select>
                        </div>
                    `;
                    break;
                case 'input':
                    html += `
                        <div class="filter-item">
                            <label>${item.label}</label>
                            <input type="text" class="form-input" id="${item.id}" placeholder="${item.placeholder || ''}">
                        </div>
                    `;
                    break;
                case 'groupCheckbox':
                    html += `
                        <div class="filter-item">
                            <label>${item.label}</label>
                            <div class="group-checkboxes" id="${item.id}">
                                ${item.options.map(opt => `
                                    <label class="checkbox-item${opt.selected ? ' active' : ''}" data-value="${opt.value}">
                                        <input type="checkbox" value="${opt.value}"${opt.selected ? ' checked' : ''}> ${opt.label}
                                    </label>
                                `).join('')}
                            </div>
                        </div>
                    `;
                    break;
                case 'button':
                    html += `
                        <div class="filter-item" style="margin-left: auto;">
                            <button class="btn btn-primary" id="${item.id}">${item.label}</button>
                        </div>
                    `;
                    break;
            }
        });

        html += '</div></div>';
        container.innerHTML = html;

        if (onFilter) {
            items.forEach(item => {
                const element = document.getElementById(item.id);
                if (element) {
                    if (item.type === 'groupCheckbox') {
                        element.querySelectorAll('.checkbox-item').forEach(checkbox => {
                            checkbox.addEventListener('click', () => {
                                checkbox.classList.toggle('active');
                                checkbox.querySelector('input').checked = !checkbox.querySelector('input').checked;
                                onFilter(this.getFilterValues(items));
                            });
                        });
                    } else {
                        element.addEventListener('change', () => {
                            onFilter(this.getFilterValues(items));
                        });
                    }
                }
            });
        }
    }

    getFilterValues(items) {
        const values = {};
        items.forEach(item => {
            const element = document.getElementById(item.id);
            if (element) {
                if (item.type === 'groupCheckbox') {
                    values[item.id] = Array.from(element.querySelectorAll('input:checked')).map(input => input.value);
                } else if (item.type === 'select' || item.type === 'input') {
                    values[item.id] = element.value;
                }
            }
        });
        return values;
    }

    // ==================== 统一分页方法 ====================
    renderPagination(options = {}) {
        const { 
            currentPage = 1, 
            totalPages = 1, 
            totalItems = 0,
            onPageChange,
            containerId = 'pagination-container'
        } = options;

        const container = document.getElementById(containerId);
        if (!container) return;

        let html = `
            <div class="pagination">
                <span class="pagination-info">共 ${totalItems} 条记录</span>
                <div class="pagination-buttons">
                    <button class="page-btn" id="pagination-prev" ${currentPage <= 1 ? 'disabled' : ''}>上一页</button>
        `;

        const maxVisible = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);
        
        if (endPage - startPage + 1 < maxVisible) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }

        if (startPage > 1) {
            html += `<button class="page-btn" data-page="1">1</button>`;
            if (startPage > 2) {
                html += `<span class="page-btn" style="border: none;">...</span>`;
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `<button class="page-btn${i === currentPage ? ' active' : ''}" data-page="${i}">${i}</button>`;
        }

        if (endPage < totalPages) {
            if (endPage < totalPages - 1) {
                html += `<span class="page-btn" style="border: none;">...</span>`;
            }
            html += `<button class="page-btn" data-page="${totalPages}">${totalPages}</button>`;
        }

        html += `
                    <button class="page-btn" id="pagination-next" ${currentPage >= totalPages ? 'disabled' : ''}>下一页</button>
                </div>
            </div>
        `;

        container.innerHTML = html;

        if (onPageChange) {
            container.querySelectorAll('.page-btn[data-page]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const page = parseInt(btn.dataset.page);
                    if (page !== currentPage) {
                        onPageChange(page);
                    }
                });
            });

            const prevBtn = document.getElementById('pagination-prev');
            const nextBtn = document.getElementById('pagination-next');
            
            if (prevBtn) {
                prevBtn.addEventListener('click', () => {
                    if (currentPage > 1) {
                        onPageChange(currentPage - 1);
                    }
                });
            }
            
            if (nextBtn) {
                nextBtn.addEventListener('click', () => {
                    if (currentPage < totalPages) {
                        onPageChange(currentPage + 1);
                    }
                });
            }
        }
    }

    // ==================== 统一弹窗方法 ====================
    showModal(options = {}) {
        const { 
            title = '', 
            content = '', 
            width = '600px',
            onConfirm, 
            onCancel,
            confirmText = '确定',
            cancelText = '取消',
            showCancel = true
        } = options;

        const modalHTML = `
            <div class="modal-overlay show" id="common-modal">
                <div class="modal-content" style="width: ${width};">
                    <div class="modal-header">
                        <h3 class="modal-title">${title}</h3>
                        <button class="modal-close" id="modal-close-btn">×</button>
                    </div>
                    <div class="modal-body">${content}</div>
                    <div class="modal-footer">
                        ${showCancel ? `<button class="btn btn-secondary" id="modal-cancel-btn">${cancelText}</button>` : ''}
                        <button class="btn btn-primary" id="modal-confirm-btn">${confirmText}</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);

        const overlay = document.getElementById('common-modal');
        const closeBtn = document.getElementById('modal-close-btn');
        const cancelBtn = document.getElementById('modal-cancel-btn');
        const confirmBtn = document.getElementById('modal-confirm-btn');

        const closeModal = () => {
            overlay.classList.remove('show');
            setTimeout(() => overlay.remove(), 300);
        };

        closeBtn?.addEventListener('click', closeModal);
        cancelBtn?.addEventListener('click', () => {
            if (onCancel) onCancel();
            closeModal();
        });
        confirmBtn?.addEventListener('click', () => {
            if (onConfirm) onConfirm();
            closeModal();
        });

        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeModal();
        });
    }

    // ==================== 通用部门树形选择器 ====================
    // 部门树形数据
    departmentTreeData = [
        {
            id: 'province-zj',
            name: '浙江省',
            type: 'province',
            children: [
                {
                    id: 'dept-zj-zfw',
                    name: '浙江省政法委',
                    type: 'dept',
                    children: [
                        {
                            id: 'dept-zj-zfw-dj',
                            name: '政法队伍建设处',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-zj-zfw-aj',
                            name: '平安建设协调处',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-zj-zfw-xs',
                            name: '信访工作处',
                            type: 'dept',
                            children: []
                        }
                    ]
                },
                {
                    id: 'dept-zj-sgb',
                    name: '浙江省社工部',
                    type: 'dept',
                    children: [
                        {
                            id: 'dept-zj-sgb-dj',
                            name: '新就业群体和新社会组织党建处',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-zj-sgb-xt',
                            name: '社会群体协调服务处',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-zj-sgb-bd',
                            name: '基层治理指导处',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-zj-sgb-sh',
                            name: '社区建设处',
                            type: 'dept',
                            children: []
                        }
                    ]
                },
                {
                    id: 'dept-zj-jtj',
                    name: '浙江省交通运输厅',
                    type: 'dept',
                    children: []
                },
                {
                    id: 'dept-zj-scjgj',
                    name: '浙江省市场监管局',
                    type: 'dept',
                    children: []
                },
                {
                    id: 'dept-zj-sbj',
                    name: '浙江省邮政管理局',
                    type: 'dept',
                    children: []
                },
                {
                    id: 'dept-zj-rsj',
                    name: '浙江省人力资源和社会保障厅',
                    type: 'dept',
                    children: []
                },
                {
                    id: 'dept-zj-sfj',
                    name: '浙江省司法厅',
                    type: 'dept',
                    children: []
                },
                {
                    id: 'dept-zj-ga',
                    name: '浙江省公安厅',
                    type: 'dept',
                    children: []
                },
                {
                    id: 'city-hz',
                    name: '杭州市',
                    type: 'city',
                    children: [
                        {
                            id: 'dept-hz-zfw',
                            name: '杭州市政法委',
                            type: 'dept',
                            children: [
                                {
                                    id: 'dept-hz-zfw-dj',
                                    name: '政法队伍建设科',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-hz-zfw-aj',
                                    name: '平安建设科',
                                    type: 'dept',
                                    children: []
                                }
                            ]
                        },
                        {
                            id: 'dept-hz-sgb',
                            name: '杭州市社工部',
                            type: 'dept',
                            children: [
                                {
                                    id: 'dept-hz-sgb-dj',
                                    name: '新就业群体党建科',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-hz-sgb-xt',
                                    name: '社会群体服务科',
                                    type: 'dept',
                                    children: []
                                }
                            ]
                        },
                        {
                            id: 'dept-hz-jtj',
                            name: '杭州市交通运输局',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-hz-scjgj',
                            name: '杭州市市场监管局',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-hz-cgj',
                            name: '杭州市城管局',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'district-yh',
                            name: '余杭区',
                            type: 'district',
                            children: [
                                {
                                    id: 'dept-yh-zfw',
                                    name: '余杭区政法委',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-yh-sgb',
                                    name: '余杭区社工部',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-yh-jtj',
                                    name: '余杭区交通局',
                                    type: 'dept',
                                    children: []
                                }
                            ]
                        },
                        {
                            id: 'district-xh',
                            name: '西湖区',
                            type: 'district',
                            children: [
                                {
                                    id: 'dept-xh-zfw',
                                    name: '西湖区政法委',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-xh-sgb',
                                    name: '西湖区社工部',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-xh-jtj',
                                    name: '西湖区交通局',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-xh-cgj',
                                    name: '西湖区城管局',
                                    type: 'dept',
                                    children: []
                                }
                            ]
                        },
                        {
                            id: 'district-sc',
                            name: '上城区',
                            type: 'district',
                            children: [
                                {
                                    id: 'dept-sc-zfw',
                                    name: '上城区政法委',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-sc-sgb',
                                    name: '上城区社工部',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-sc-jtj',
                                    name: '上城区交通局',
                                    type: 'dept',
                                    children: []
                                }
                            ]
                        },
                        {
                            id: 'district-jianggan',
                            name: '江干区',
                            type: 'district',
                            children: [
                                {
                                    id: 'dept-jg-zfw',
                                    name: '江干区政法委',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-jg-sgb',
                                    name: '江干区社工部',
                                    type: 'dept',
                                    children: []
                                }
                            ]
                        }
                    ]
                },
                {
                    id: 'city-nb',
                    name: '宁波市',
                    type: 'city',
                    children: [
                        {
                            id: 'dept-nb-zfw',
                            name: '宁波市政法委',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-nb-sgb',
                            name: '宁波市社工部',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-nb-jtj',
                            name: '宁波市交通运输局',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-nb-scjgj',
                            name: '宁波市市场监管局',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'district-bh',
                            name: '北仑区',
                            type: 'district',
                            children: [
                                {
                                    id: 'dept-bh-zfw',
                                    name: '北仑区政法委',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-bh-jtj',
                                    name: '北仑区交通局',
                                    type: 'dept',
                                    children: []
                                }
                            ]
                        },
                        {
                            id: 'district-haishu',
                            name: '海曙区',
                            type: 'district',
                            children: [
                                {
                                    id: 'dept-hs-zfw',
                                    name: '海曙区政法委',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-hs-sgb',
                                    name: '海曙区社工部',
                                    type: 'dept',
                                    children: []
                                }
                            ]
                        }
                    ]
                },
                {
                    id: 'city-wz',
                    name: '温州市',
                    type: 'city',
                    children: [
                        {
                            id: 'dept-wz-zfw',
                            name: '温州市政法委',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-wz-sgb',
                            name: '温州市社工部',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-wz-jtj',
                            name: '温州市交通运输局',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-wz-scjgj',
                            name: '温州市市场监管局',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'district-lucheng',
                            name: '鹿城区',
                            type: 'district',
                            children: [
                                {
                                    id: 'dept-lc-zfw',
                                    name: '鹿城区政法委',
                                    type: 'dept',
                                    children: []
                                },
                                {
                                    id: 'dept-lc-sgb',
                                    name: '鹿城区社工部',
                                    type: 'dept',
                                    children: []
                                }
                            ]
                        }
                    ]
                },
                {
                    id: 'city-jh',
                    name: '金华市',
                    type: 'city',
                    children: [
                        {
                            id: 'dept-jh-zfw',
                            name: '金华市政法委',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-jh-sgb',
                            name: '金华市社工部',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-jh-jtj',
                            name: '金华市交通运输局',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'district-jinhua',
                            name: '婺城区',
                            type: 'district',
                            children: [
                                {
                                    id: 'dept-wc-zfw',
                                    name: '婺城区政法委',
                                    type: 'dept',
                                    children: []
                                }
                            ]
                        }
                    ]
                },
                {
                    id: 'city-hz',
                    name: '湖州市',
                    type: 'city',
                    children: [
                        {
                            id: 'dept-huzhou-zfw',
                            name: '湖州市政法委',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-huzhou-sgb',
                            name: '湖州市社工部',
                            type: 'dept',
                            children: []
                        },
                        {
                            id: 'dept-huzhou-jtj',
                            name: '湖州市交通运输局',
                            type: 'dept',
                            children: []
                        }
                    ]
                }
            ]
        }
    ];

    // 渲染树形选择器
    renderDepartmentTree(options) {
        const {
            containerId,
            selectedIds = [],
            multiple = false,
            showCheckbox = false,
            showSearch = true,
            onlyDept = false,
            onChange,
            placeholder = '请选择部门'
        } = options;

        const container = document.getElementById(containerId);
        if (!container) return;

        // 构建HTML
        let html = `
            <div class="tree-select" id="tree-select-${containerId}">
                <div class="tree-select-trigger" id="trigger-${containerId}">
                    <span class="selected-text ${selectedIds.length === 0 ? 'placeholder' : ''}">
                        ${selectedIds.length === 0 ? placeholder : this.getSelectedNames(selectedIds).join(', ')}
                    </span>
                    <i class="fas fa-chevron-down arrow-icon"></i>
                </div>
        `;

        if (multiple) {
            html += `<div class="tree-select-tags" id="tags-${containerId}"></div>`;
        }

        html += `
                <div class="tree-select-panel" id="panel-${containerId}">
                    ${showSearch ? `
                    <div class="tree-search-container">
                        <input type="text" class="tree-search-input" id="search-${containerId}" placeholder="搜索部门...">
                    </div>
                    ` : ''}
                    <div class="tree-container" id="tree-${containerId}"></div>
                    <div class="tree-footer">
                        <button class="btn btn-secondary" id="clear-${containerId}">清空</button>
                        <button class="btn btn-primary" id="confirm-${containerId}">确定</button>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = html;

        // 渲染树形结构
        this.renderTreeNode(
            this.departmentTreeData,
            `tree-${containerId}`,
            selectedIds,
            multiple,
            showCheckbox || multiple,
            0,
            onlyDept
        );

        // 绑定事件
        this.bindTreeSelectEvents(containerId, selectedIds, multiple, onChange);
    }

    // 渲染树节点
    renderTreeNode(data, containerId, selectedIds, multiple, showCheckbox, level, onlyDept) {
        const container = document.getElementById(containerId);
        if (!container || !data || data.length === 0) return;

        // 按层级优先级排序：省级 > 省级部门 > 市级城市 > 市级部门 > 区县级 > 区县级部门
        const sortedData = [...data].sort((a, b) => {
            const priority = {
                'province': 0, // 省级最高
                'dept': 1,     // 部门次之
                'city': 2,     // 市级城市
                'district': 3  // 区县级
            };
            return (priority[a.type] || 99) - (priority[b.type] || 99);
        });

        let html = '';
        sortedData.forEach(node => {
            // 如果只显示部门，过滤掉地区节点，但保持层级结构
            if (onlyDept && node.type !== 'dept') {
                const childrenHtml = this.renderTreeNodeToString(node.children, selectedIds, multiple, showCheckbox, level + 1, onlyDept);
                if (childrenHtml) {
                    html += `
                        <div class="tree-node level-${level}" data-id="${node.id}" data-type="${node.type}">
                            <div class="tree-node-header">
                                <button class="tree-toggle" data-id="${node.id}">
                                    <i class="fas fa-chevron-right"></i>
                                </button>
                                <div class="tree-content">
                                    <span class="tree-type-icon ${node.type}">${this.getTypeIcon(node.type)}</span>
                                    <span class="tree-node-name">${node.name}</span>
                                </div>
                            </div>
                            <div class="tree-children" id="children-${node.id}">${childrenHtml}</div>
                        </div>
                    `;
                }
                return;
            }

            const hasChildren = node.children && node.children.length > 0;
            const isSelected = selectedIds.includes(node.id);
            const typeIcon = this.getTypeIcon(node.type);
            const typeClass = `tree-type-icon ${node.type}`;

            html += `
                <div class="tree-node level-${level}" data-id="${node.id}" data-type="${node.type}">
                    <div class="tree-node-header ${isSelected ? 'selected' : ''}">
                        <button class="tree-toggle ${hasChildren ? '' : 'hidden'}" data-id="${node.id}">
                            <i class="fas fa-chevron-right"></i>
                        </button>
                        <div class="tree-content">
                            <span class="${typeClass}">${typeIcon}</span>
                            <span class="tree-node-name">${node.name}</span>
                            ${showCheckbox ? `<input type="checkbox" class="tree-checkbox" ${isSelected ? 'checked' : ''} data-id="${node.id}">` : ''}
                        </div>
                    </div>
                    ${hasChildren ? `<div class="tree-children" id="children-${node.id}">${this.renderTreeNodeToString(node.children, selectedIds, multiple, showCheckbox, level + 1, onlyDept)}</div>` : ''}
                </div>
            `;
        });

        container.innerHTML += html;
    }

    // 渲染树节点为字符串
    renderTreeNodeToString(data, selectedIds, multiple, showCheckbox, level, onlyDept) {
        if (!data || data.length === 0) return '';

        // 按层级优先级排序：省级 > 省级部门 > 市级城市 > 市级部门 > 区县级 > 区县级部门
        const sortedData = [...data].sort((a, b) => {
            const priority = {
                'province': 0, // 省级最高
                'dept': 1,     // 部门次之
                'city': 2,     // 市级城市
                'district': 3  // 区县级
            };
            return (priority[a.type] || 99) - (priority[b.type] || 99);
        });

        let html = '';
        sortedData.forEach(node => {
            if (onlyDept && node.type !== 'dept') {
                html += this.renderTreeNodeToString(node.children, selectedIds, multiple, showCheckbox, level + 1, onlyDept);
                return;
            }

            const hasChildren = node.children && node.children.length > 0;
            const isSelected = selectedIds.includes(node.id);
            const typeIcon = this.getTypeIcon(node.type);
            const typeClass = `tree-type-icon ${node.type}`;

            html += `
                <div class="tree-node level-${level}" data-id="${node.id}" data-type="${node.type}">
                    <div class="tree-node-header ${isSelected ? 'selected' : ''}">
                        <button class="tree-toggle ${hasChildren ? '' : 'hidden'}" data-id="${node.id}">
                            <i class="fas fa-chevron-right"></i>
                        </button>
                        <div class="tree-content">
                            <span class="${typeClass}">${typeIcon}</span>
                            <span class="tree-node-name">${node.name}</span>
                            ${showCheckbox ? `<input type="checkbox" class="tree-checkbox" ${isSelected ? 'checked' : ''} data-id="${node.id}">` : ''}
                        </div>
                    </div>
                    ${hasChildren ? `<div class="tree-children" id="children-${node.id}">${this.renderTreeNodeToString(node.children, selectedIds, multiple, showCheckbox, level + 1, onlyDept)}</div>` : ''}
                </div>
            `;
        });

        return html;
    }

    // 获取类型图标
    getTypeIcon(type) {
        const icons = {
            province: '省',
            city: '市',
            district: '区',
            dept: '部'
        };
        return icons[type] || '○';
    }

    // 获取选中名称
    getSelectedNames(ids) {
        const names = [];
        ids.forEach(id => {
            const node = this.findNodeById(this.departmentTreeData, id);
            if (node) names.push(node.name);
        });
        return names;
    }

    // 根据ID查找节点
    findNodeById(data, id) {
        for (const node of data) {
            if (node.id === id) return node;
            if (node.children && node.children.length > 0) {
                const found = this.findNodeById(node.children, id);
                if (found) return found;
            }
        }
        return null;
    }

    // 绑定树形选择器事件
    bindTreeSelectEvents(containerId, selectedIds, multiple, onChange) {
        const trigger = document.getElementById(`trigger-${containerId}`);
        const panel = document.getElementById(`panel-${containerId}`);
        const search = document.getElementById(`search-${containerId}`);
        const clearBtn = document.getElementById(`clear-${containerId}`);
        const confirmBtn = document.getElementById(`confirm-${containerId}`);
        const tagsContainer = document.getElementById(`tags-${containerId}`);

        // 点击触发按钮
        trigger.addEventListener('click', () => {
            panel.classList.toggle('show');
            trigger.classList.toggle('open');
        });

        // 点击外部关闭
        document.addEventListener('click', (e) => {
            if (!e.target.closest(`#tree-select-${containerId}`)) {
                panel.classList.remove('show');
                trigger.classList.remove('open');
            }
        });

        // 搜索功能
        if (search) {
            search.addEventListener('input', (e) => {
                const keyword = e.target.value.toLowerCase();
                this.filterTreeNodes(`tree-${containerId}`, keyword);
            });
        }

        // 节点点击
        document.querySelectorAll(`#tree-${containerId} .tree-node-header`).forEach(header => {
            header.addEventListener('click', (e) => {
                const nodeId = header.closest('.tree-node').dataset.id;
                const checkbox = header.querySelector('.tree-checkbox');

                if (multiple) {
                    if (checkbox) {
                        checkbox.checked = !checkbox.checked;
                    }
                    header.classList.toggle('selected');
                } else {
                    // 单选模式
                    document.querySelectorAll(`#tree-${containerId} .tree-node-header`).forEach(h => {
                        h.classList.remove('selected');
                        const cb = h.querySelector('.tree-checkbox');
                        if (cb) cb.checked = false;
                    });
                    header.classList.add('selected');
                    if (checkbox) checkbox.checked = true;

                    // 单选模式下点击即确定
                    this.handleTreeConfirm(containerId, onChange);
                }
            });
        });

        // 切换子节点
        document.querySelectorAll(`#tree-${containerId} .tree-toggle`).forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                e.stopPropagation();
                const nodeId = toggle.dataset.id;
                const children = document.getElementById(`children-${nodeId}`);
                if (children) {
                    children.classList.toggle('hidden');
                    toggle.classList.toggle('expanded');
                }
            });
        });

        // 清空按钮
        clearBtn.addEventListener('click', () => {
            document.querySelectorAll(`#tree-${containerId} .tree-node-header`).forEach(header => {
                header.classList.remove('selected');
                const cb = header.querySelector('.tree-checkbox');
                if (cb) cb.checked = false;
            });
            document.querySelector(`#trigger-${containerId} .selected-text`).textContent = '请选择部门';
            document.querySelector(`#trigger-${containerId} .selected-text`).classList.add('placeholder');
            if (tagsContainer) tagsContainer.innerHTML = '';
            if (onChange) onChange([]);
            panel.classList.remove('show');
            trigger.classList.remove('open');
        });

        // 确定按钮
        confirmBtn.addEventListener('click', () => {
            this.handleTreeConfirm(containerId, onChange);
        });
    }

    // 处理确定
    handleTreeConfirm(containerId, onChange) {
        const selectedHeaders = document.querySelectorAll(`#tree-${containerId} .tree-node-header.selected`);
        const selectedIds = Array.from(selectedHeaders).map(h => h.closest('.tree-node').dataset.id);
        const trigger = document.getElementById(`trigger-${containerId}`);
        const panel = document.getElementById(`panel-${containerId}`);
        const tagsContainer = document.getElementById(`tags-${containerId}`);

        // 更新显示文本
        const selectedText = trigger.querySelector('.selected-text');
        if (selectedIds.length === 0) {
            selectedText.textContent = '请选择部门';
            selectedText.classList.add('placeholder');
        } else {
            const names = this.getSelectedNames(selectedIds);
            selectedText.textContent = names.join(', ');
            selectedText.classList.remove('placeholder');
        }

        // 更新标签（多选模式）
        if (tagsContainer) {
            let tagsHtml = '';
            selectedIds.forEach(id => {
                const node = this.findNodeById(this.departmentTreeData, id);
                if (node) {
                    tagsHtml += `
                        <span class="tree-select-tag">
                            ${node.name}
                            <span class="tree-select-tag-remove" data-id="${id}">×</span>
                        </span>
                    `;
                }
            });
            tagsContainer.innerHTML = tagsHtml;

            // 绑定标签删除事件
            tagsContainer.querySelectorAll('.tree-select-tag-remove').forEach(remove => {
                remove.addEventListener('click', (e) => {
                    const id = e.target.dataset.id;
                    const header = document.querySelector(`#tree-${containerId} .tree-node[data-id="${id}"] .tree-node-header`);
                    if (header) {
                        header.classList.remove('selected');
                        const cb = header.querySelector('.tree-checkbox');
                        if (cb) cb.checked = false;
                    }
                    e.target.parentElement.remove();
                    this.handleTreeConfirm(containerId, onChange);
                });
            });
        }

        // 调用回调
        if (onChange) onChange(selectedIds);

        // 关闭面板
        panel.classList.remove('show');
        trigger.classList.remove('open');
    }

    // 过滤树节点
    filterTreeNodes(treeId, keyword) {
        const nodes = document.querySelectorAll(`#${treeId} .tree-node`);
        nodes.forEach(node => {
            const name = node.querySelector('.tree-node-name').textContent.toLowerCase();
            const matches = name.includes(keyword);

            if (matches) {
                // 显示当前节点及其所有父节点
                node.style.display = '';
                let parent = node.parentElement;
                while (parent && !parent.classList.contains('tree-container')) {
                    if (parent.classList.contains('tree-children')) {
                        parent.style.display = '';
                        const toggle = parent.previousElementSibling;
                        if (toggle && toggle.classList.contains('tree-toggle')) {
                            toggle.classList.add('expanded');
                        }
                    }
                    parent = parent.parentElement;
                }
            } else {
                // 检查子节点是否匹配
                const children = node.querySelectorAll('.tree-node');
                let hasMatchingChild = false;
                children.forEach(child => {
                    if (child.style.display !== 'none') hasMatchingChild = true;
                });

                if (!hasMatchingChild) {
                    node.style.display = 'none';
                }
            }
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    window.commonLayout = new CommonLayout();
});
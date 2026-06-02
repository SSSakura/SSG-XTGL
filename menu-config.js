const MENU_CONFIG = {
    systemName: '新就业群体数智平台',
    systemIcon: 'fas fa-users-cog',
    
    topNav: [
        { name: '数据管理', id: 'data-management', active: true },
        { name: '业务配置', id: 'left-menu-config' }
    ],
    
    sidebarMenus: [
        // 数据管理下的菜单
        {
            id: 'data-management',
            parentNav: 'data-management',
            title: '基础数据管理',
            icon: 'fas fa-database',
            children: [
                { name: '货车司机信息管理', url: 'truck-driver-info.html' },
                { name: '网约车司机信息管理', url: 'ride-hailing-driver-info.html' },
                { name: '网约配送员信息管理', url: 'delivery-driver-info.html' },
                { name: '快递员信息管理', url: 'courier-info.html' }
            ]
        },
        {
            id: 'event-filter',
            parentNav: 'data-management',
            title: '事件智能筛选',
            icon: 'fas fa-filter',
            children: [
                { name: '智能筛选引擎', url: 'event-smart-screening-engine.html' },
                { name: '识别规则库', url: 'event-recognition-rules.html' },
                { name: '筛选结果管理', url: 'event-smart-screening-results.html' }
            ]
        },
        {
            id: 'tag-management',
            parentNav: 'data-management',
            title: '智能标签管理',
            icon: 'fas fa-tags',
            children: [
                { name: '事件标签管理', url: 'event-tag.html' },
                { name: '群体标签管理', url: 'group-tag.html' },
                { name: '标签运维管理', url: 'tag-operations.html' }
            ]
        },
        {
            id: 'portrait-management',
            parentNav: 'data-management',
            title: '群体画像管理',
            icon: 'fas fa-chart-pie',
            children: [
                { name: '画像模型管理', url: 'portrait-model-management.html' },
                { name: '群体特征分析', url: 'group-feature-analysis.html' },
                { name: '画像可视化', url: 'portrait-visualization-configuration.html' }
            ]
        },
        // 业务配置下的菜单
        {
            id: 'left-menu-config-service',
            parentNav: 'left-menu-config',
            title: '服务匹配配置',
            icon: 'fas fa-wrench',
            children: [
                { id: 'left-menu-config-service-catalog', name: '服务目录管理', url: 'config-service-catalog.html' },
                { id: 'left-menu-config-service-level', name: '分级规则配置', url: 'config-service-level.html' },
                { id: 'left-menu-config-service-resource', name: '资源匹配规则', url: 'config-service-resource.html' }
            ]
        },
        {
            id: 'left-menu-config-dispute',
            parentNav: 'left-menu-config',
            title: '纠纷事件配置',
            icon: 'fas fa-exclamation-circle',
            children: [
                { id: 'left-menu-config-dispute-category', name: '纠纷分类标准', url: 'config-dispute-category.html' },
                { id: 'left-menu-config-dispute-flow', name: '处置流程配置', url: 'config-dispute-flow.html' },
                { id: 'left-menu-config-dispute-dept', name: '部门责任明确', url: 'config-dispute-dept.html' }
            ]
        },
        {
            id: 'left-menu-config-risk',
            parentNav: 'left-menu-config',
            title: '风险协同配置',
            icon: 'fas fa-shield-alt',
            children: [
                { id: 'left-menu-config-risk-system', name: '风险体系配置', url: 'config-risk-system.html' },
                { id: 'left-menu-config-risk-warning', name: '预警规则配置', url: '' },
                { id: 'left-menu-config-risk-solve', name: '化解规则配置', url: '' }
            ]
        },
        {
            id: 'organization-management',
            parentNav: 'left-menu-config',
            title: '组织架构管理',
            icon: 'fas fa-sitemap',
            children: [
                { id: 'left-menu-organization-structure', name: '组织架构', url: 'organization-structure.html' }
            ]
        }
    ]
};
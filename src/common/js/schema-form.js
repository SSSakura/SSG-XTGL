const SchemaForm = {
    templates: [
        {
            id: 'template_hy',
            name: '行业协会商会',
            description: '行业协会商会统计指标模板',
            schema: {
                orgTotal: 6949,
                data: [
                    { name: '行业协会', value: 4373, unit: '家' },
                    { name: '商会', value: 2576, unit: '家' }
                ],
                partyTotal: 1248,
                partyPer: 30
            },
            nodeId: '1'
        }
    ],
    addTemplate: function(template) {
        this.templates.push(template);
        this.saveToStorage();
    },
    getTemplate: function(id) {
        return this.templates.find(t => t.id === id);
    },
    getTemplatesByNode: function(nodeId) {
        return this.templates.filter(t => t.nodeId === nodeId);
    },
    getAllTemplates: function() {
        return this.templates;
    },
    updateTemplate: function(id, updates) {
        const index = this.templates.findIndex(t => t.id === id);
        if (index !== -1) {
            this.templates[index] = { ...this.templates[index], ...updates };
            this.saveToStorage();
        }
    },
    deleteTemplate: function(id) {
        this.templates = this.templates.filter(t => t.id !== id);
        this.saveToStorage();
    },
    saveToStorage: function() {
        try {
            localStorage.setItem('schemaFormTemplates', JSON.stringify(this.templates));
        } catch (e) {
            console.warn('Failed to save templates to localStorage');
        }
    },
    loadFromStorage: function() {
        try {
            const saved = localStorage.getItem('schemaFormTemplates');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) {
                    this.templates = parsed;
                }
            }
        } catch (e) {
            console.warn('Failed to load templates from localStorage');
        }
    },
    generateForm: function(schema, container) {
        container.innerHTML = '';
        const form = document.createElement('form');
        form.className = 'schema-form';
        this.renderField(schema, form, '');
        container.appendChild(form);
    },
    renderField: function(value, parent, prefix) {
        if (typeof value === 'object' && value !== null) {
            if (Array.isArray(value)) {
                const arrayContainer = document.createElement('div');
                arrayContainer.className = 'array-container';
                const addBtn = document.createElement('button');
                addBtn.type = 'button';
                addBtn.className = 'btn btn-secondary array-add-btn';
                addBtn.textContent = '+ 添加';
                addBtn.addEventListener('click', () => this.addArrayItem(arrayContainer, value[0]));
                arrayContainer.appendChild(addBtn);
                value.forEach((item, index) => {
                    const itemContainer = document.createElement('div');
                    itemContainer.className = 'array-item';
                    itemContainer.dataset.index = index;
                    const removeBtn = document.createElement('button');
                    removeBtn.type = 'button';
                    removeBtn.className = 'btn btn-danger array-remove-btn';
                    removeBtn.textContent = '×';
                    removeBtn.addEventListener('click', () => itemContainer.remove());
                    itemContainer.appendChild(removeBtn);
                    this.renderField(item, itemContainer, `${prefix}[${index}]`);
                    arrayContainer.appendChild(itemContainer);
                });
                parent.appendChild(arrayContainer);
            } else {
                const group = document.createElement('div');
                group.className = 'form-group';
                Object.keys(value).forEach(key => {
                    const fieldName = prefix ? `${prefix}.${key}` : key;
                    const fieldValue = value[key];
                    if (typeof fieldValue === 'object' && fieldValue !== null) {
                        const fieldGroup = document.createElement('div');
                        fieldGroup.className = 'nested-group';
                        const label = document.createElement('label');
                        label.textContent = key;
                        fieldGroup.appendChild(label);
                        this.renderField(fieldValue, fieldGroup, fieldName);
                        group.appendChild(fieldGroup);
                    } else {
                        const fieldWrapper = document.createElement('div');
                        fieldWrapper.className = 'form-field';
                        const label = document.createElement('label');
                        label.textContent = key;
                        fieldWrapper.appendChild(label);
                        let input;
                        if (typeof fieldValue === 'number') {
                            input = document.createElement('input');
                            input.type = 'number';
                            input.value = fieldValue;
                        } else if (typeof fieldValue === 'boolean') {
                            input = document.createElement('input');
                            input.type = 'checkbox';
                            input.checked = fieldValue;
                        } else {
                            input = document.createElement('input');
                            input.type = 'text';
                            input.value = fieldValue;
                        }
                        input.className = 'form-control';
                        input.name = fieldName;
                        fieldWrapper.appendChild(input);
                        group.appendChild(fieldWrapper);
                    }
                });
                parent.appendChild(group);
            }
        }
    },
    addArrayItem: function(container, template) {
        const items = container.querySelectorAll('.array-item');
        const index = items.length;
        const itemContainer = document.createElement('div');
        itemContainer.className = 'array-item';
        itemContainer.dataset.index = index;
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn btn-danger array-remove-btn';
        removeBtn.textContent = '×';
        removeBtn.addEventListener('click', () => itemContainer.remove());
        itemContainer.appendChild(removeBtn);
        this.renderField(template, itemContainer, `[${index}]`);
        container.insertBefore(itemContainer, container.querySelector('.array-add-btn'));
    },
    collectFormData: function(form) {
        const data = {};
        const inputs = form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            const path = input.name;
            const value = this.parseInputValue(input);
            this.setPath(data, path, value);
        });
        return data;
    },
    parseInputValue: function(input) {
        if (input.type === 'number') {
            return parseFloat(input.value) || 0;
        }
        if (input.type === 'checkbox') {
            return input.checked;
        }
        return input.value;
    },
    setPath: function(obj, path, value) {
        const keys = path.split('.');
        let current = obj;
        for (let i = 0; i < keys.length; i++) {
            const key = keys[i].replace(/\[(\d+)\]/g, (_, idx) => `[${idx}]`);
            const match = key.match(/\[(\d+)\]/);
            if (match) {
                const arrKey = key.replace(/\[\d+\]/, '');
                if (!current[arrKey]) current[arrKey] = [];
                const idx = parseInt(match[1]);
                if (i === keys.length - 1) {
                    current[arrKey][idx] = value;
                } else {
                    if (!current[arrKey][idx]) current[arrKey][idx] = {};
                    current = current[arrKey][idx];
                }
            } else {
                if (i === keys.length - 1) {
                    current[key] = value;
                } else {
                    if (!current[key]) current[key] = {};
                    current = current[key];
                }
            }
        }
    },
    validateSchema: function(schema) {
        if (!schema || typeof schema !== 'object') {
            return { valid: false, message: 'Schema必须是对象' };
        }
        return { valid: true, message: '验证通过' };
    }
};
SchemaForm.loadFromStorage();
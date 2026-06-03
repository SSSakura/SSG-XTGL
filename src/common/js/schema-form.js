const SchemaForm = {
  templates: [
    {
      id: 'industry-association',
      name: '行业协会商会',
      description: '适用于行业协会、商会等社会组织数据统计',
      schema: {
        orgTotal: { type: 'number', label: '组织机构总数', required: true, placeholder: '请输入组织机构总数', defaultValue: 6949 },
        partyTotal: { type: 'number', label: '党组织数量', required: true, placeholder: '请输入党组织数量', defaultValue: 1248 },
        partyPer: { type: 'number', label: '党组织覆盖率(%)', required: true, placeholder: '请输入党组织覆盖率', min: 0, max: 100, defaultValue: 30 },
        data: { type: 'table', label: '数据明细', required: true, columns: ['名称', '数值', '单位'], defaultRows: [
          { name: '行业协会', value: 4373, unit: '家' },
          { name: '商会', value: 2576, unit: '家' }
        ]}
      },
      nodeId: 'industry-association'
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
      this.templates[index] = Object.assign({}, this.templates[index], updates);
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
  renderForm: function(schema, container) {
    let html = '';
    for (const [key, field] of Object.entries(schema)) {
      if (field.type === 'table') {
        html += this.renderTableField(key, field);
      } else {
        html += this.renderField(key, field);
      }
    }
    container.innerHTML = html;
  },
  renderField: function(key, field) {
    const required = field.required ? 'required' : '';
    const min = field.min !== undefined ? 'min="' + field.min + '"' : '';
    const max = field.max !== undefined ? 'max="' + field.max + '"' : '';
    const defaultValue = field.defaultValue !== undefined ? field.defaultValue : '';
    if (field.type === 'textarea') {
      return '<div class="form-item"><label class="form-item-label">' + (field.required ? '<span class="required">*</span>' : '') + field.label + '</label><textarea name="' + key + '" class="form-control form-textarea" ' + required + ' placeholder="' + (field.placeholder || '') + '">' + defaultValue + '</textarea></div>';
    } else if (field.type === 'number') {
      return '<div class="form-item"><label class="form-item-label">' + (field.required ? '<span class="required">*</span>' : '') + field.label + '</label><input type="number" name="' + key + '" class="form-control" ' + required + ' ' + min + ' ' + max + ' placeholder="' + (field.placeholder || '') + '" value="' + defaultValue + '"></div>';
    } else {
      return '<div class="form-item"><label class="form-item-label">' + (field.required ? '<span class="required">*</span>' : '') + field.label + '</label><input type="text" name="' + key + '" class="form-control" ' + required + ' placeholder="' + (field.placeholder || '') + '" value="' + defaultValue + '"></div>';
    }
  },
  renderTableField: function(key, field) {
    const defaultRows = field.defaultRows || [{ name: '', value: '', unit: '' }];
    let rowsHtml = '';
    defaultRows.forEach((row, index) => {
      rowsHtml += '<tr>' + field.columns.map((col, colIndex) => '<td><input type="' + (colIndex === 1 ? 'number' : 'text') + '" name="' + key + '[' + index + '][' + ['name', 'value', 'unit'][colIndex] + ']" class="form-control" placeholder="' + col + '" value="' + (row[['name', 'value', 'unit'][colIndex]] || '') + '" style="width:100%;"></td>').join('') + '<td><button type="button" class="btn btn-remove-row" onclick="removeTableRow(this)" ' + (defaultRows.length === 1 ? 'disabled' : '') + '>删除</button></td></tr>';
    });
    return '<div class="form-item"><label class="form-item-label">' + (field.required ? '<span class="required">*</span>' : '') + field.label + '</label><button type="button" class="btn btn-primary btn-add-row" onclick="addTableRow(\'' + key + '\')">新增数据项</button><div class="data-table-wrapper"><table class="data-table"><thead><tr>' + field.columns.map(col => '<th>' + col + '</th>').join('') + '<th>操作</th></tr></thead><tbody id="table-body-' + key + '">' + rowsHtml + '</tbody></table></div></div>';
  },
  generateJson: function(container, schema) {
    const result = {};
    for (const [key, field] of Object.entries(schema)) {
      if (field.type === 'table') {
        const rows = [];
        const tableBody = container.querySelector('#table-body-' + key);
        if (tableBody) {
          tableBody.querySelectorAll('tr').forEach(tr => {
            const row = {};
            tr.querySelectorAll('input').forEach((input, index) => {
              const colKey = ['name', 'value', 'unit'][index];
              row[colKey] = input.type === 'number' ? parseInt(input.value) || 0 : input.value;
            });
            rows.push(row);
          });
        }
        result[key] = rows;
      } else {
        const input = container.querySelector('[name="' + key + '"]');
        if (input) {
          result[key] = field.type === 'number' ? parseInt(input.value) || 0 : input.value;
        }
      }
    }
    return result;
  }
};

SchemaForm.loadFromStorage();

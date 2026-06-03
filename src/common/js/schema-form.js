const SchemaForm = {
  templates: [
    {
      id: 'population',
      name: '人口统计',
      description: '适用于常住人口、户籍人口等人口数据统计',
      schema: {
        total: { type: 'number', label: '总人口', required: true, placeholder: '请输入总人口数', defaultValue: 5850000 },
        male: { type: 'number', label: '男性人口', required: true, placeholder: '请输入男性人口数', defaultValue: 2980000 },
        female: { type: 'number', label: '女性人口', required: true, placeholder: '请输入女性人口数', defaultValue: 2870000 },
        urban: { type: 'number', label: '城镇人口', required: true, placeholder: '请输入城镇人口数', defaultValue: 3510000 },
        rural: { type: 'number', label: '农村人口', required: true, placeholder: '请输入农村人口数', defaultValue: 2340000 },
        growthRate: { type: 'number', label: '增长率(%)', required: false, placeholder: '请输入增长率', min: -10, max: 10, defaultValue: 0.5 }
      }
    },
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
      }
    }
  ],

  getTemplateById: function(id) {
    return this.templates.find(t => t.id === id);
  },

  getAllTemplates: function() {
    return this.templates;
  },

  addTemplate: function(template) {
    this.templates.push(template);
  },

  updateTemplate: function(id, template) {
    const index = this.templates.findIndex(t => t.id === id);
    if (index !== -1) {
      this.templates[index] = { ...this.templates[index], ...template };
    }
  },

  deleteTemplate: function(id) {
    const index = this.templates.findIndex(t => t.id === id);
    if (index !== -1) {
      this.templates.splice(index, 1);
    }
  },

  renderForm: function(schema, container) {
    const html = Object.keys(schema).map(fieldName => {
      const field = schema[fieldName];
      return this.renderField(fieldName, field);
    }).join('');
    container.innerHTML = html;
    this.initTableEvents(container);
  },

  renderField: function(fieldName, field) {
    const required = field.required ? '<span class="required">*</span>' : '';
    const optional = field.required ? '' : '<span class="optional">（选填）</span>';
    
    if (field.type === 'table') {
      return `
        <div class="form-item" data-field="${fieldName}">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
            <label class="form-item-label" style="margin-bottom: 0;">
              ${required}${field.label}${optional}
            </label>
            <button type="button" class="btn btn-sm btn-primary btn-add-row">
              + 新增行
            </button>
          </div>
          <div class="data-table-wrapper">
            <table class="data-table">
              <thead>
                <tr>
                  ${field.columns.map((col, idx) => `<th style="width: ${idx === field.columns.length - 1 ? '20%' : `${(80 / (field.columns.length))}%`};">${col}</th>`).join('')}
                  <th style="width: 10%;">操作</th>
                </tr>
              </thead>
              <tbody class="dynamic-table-body">
                ${field.defaultRows?.map((row, idx) => `
                  <tr data-index="${idx}">
                    <td><input type="text" class="form-control" name="${fieldName}[${idx}].name" value="${row.name || ''}" required placeholder="请输入${field.columns[0]}"></td>
                    <td><input type="number" class="form-control" name="${fieldName}[${idx}].value" value="${row.value || ''}" required placeholder="请输入${field.columns[1]}"></td>
                    <td><input type="text" class="form-control" name="${fieldName}[${idx}].unit" value="${row.unit || ''}" placeholder="请输入${field.columns[2]}"></td>
                    <td><button type="button" class="btn-delete-row" data-index="${idx}">删除</button></td>
                  </tr>
                `).join('') || `
                  <tr data-index="0">
                    <td><input type="text" class="form-control" name="${fieldName}[0].name" required placeholder="请输入${field.columns[0]}"></td>
                    <td><input type="number" class="form-control" name="${fieldName}[0].value" required placeholder="请输入${field.columns[1]}"></td>
                    <td><input type="text" class="form-control" name="${fieldName}[0].unit" placeholder="请输入${field.columns[2]}"></td>
                    <td><button type="button" class="btn-delete-row" data-index="0">删除</button></td>
                  </tr>
                `}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    if (field.type === 'textarea') {
      return `
        <div class="form-item" data-field="${fieldName}">
          <label class="form-item-label">
            ${required}${field.label}${optional}
          </label>
          <textarea name="${fieldName}" class="form-control form-textarea json-textarea" ${field.required ? 'required' : ''} placeholder="${field.placeholder || ''}">${field.defaultValue || ''}</textarea>
        </div>
      `;
    }

    if (field.type === 'select') {
      const options = field.options?.map(opt => `<option value="${opt.value}">${opt.label}</option>`).join('') || '';
      return `
        <div class="form-item" data-field="${fieldName}">
          <label class="form-item-label">
            ${required}${field.label}${optional}
          </label>
          <select name="${fieldName}" class="form-control form-select" ${field.required ? 'required' : ''}>
            ${options}
          </select>
        </div>
      `;
    }

    const minAttr = field.min !== undefined ? `min="${field.min}"` : '';
    const maxAttr = field.max !== undefined ? `max="${field.max}"` : '';

    return `
      <div class="form-item" data-field="${fieldName}">
        <label class="form-item-label">
          ${required}${field.label}${optional}
        </label>
        <input type="${field.type}" name="${fieldName}" class="form-control" ${field.required ? 'required' : ''} 
               placeholder="${field.placeholder || ''}" value="${field.defaultValue || ''}" ${minAttr} ${maxAttr}>
      </div>
    `;
  },

  initTableEvents: function(container) {
    const addButtons = container.querySelectorAll('.btn-add-row');
    addButtons.forEach(btn => {
      btn.removeEventListener('click', this.addRowHandler);
      btn.addEventListener('click', (e) => this.addRowHandler(e, container));
    });

    const deleteButtons = container.querySelectorAll('.btn-delete-row');
    deleteButtons.forEach(btn => {
      btn.removeEventListener('click', this.deleteRowHandler);
      btn.addEventListener('click', (e) => this.deleteRowHandler(e, container));
    });
  },

  addRowHandler: function(e, container) {
    const tableBody = e.target.closest('.form-item').querySelector('.dynamic-table-body');
    const rowCount = tableBody.querySelectorAll('tr').length;
    const columns = e.target.closest('.form-item').querySelectorAll('th');
    const fieldName = e.target.closest('.form-item').getAttribute('data-field');

    const colNames = Array.from(columns).slice(0, -1).map(th => th.textContent);

    const newRow = document.createElement('tr');
    newRow.setAttribute('data-index', rowCount);
    newRow.innerHTML = `
      <td><input type="text" class="form-control" name="${fieldName}[${rowCount}].name" required placeholder="请输入${colNames[0]}"></td>
      <td><input type="number" class="form-control" name="${fieldName}[${rowCount}].value" required placeholder="请输入${colNames[1]}"></td>
      <td><input type="text" class="form-control" name="${fieldName}[${rowCount}].unit" placeholder="请输入${colNames[2]}"></td>
      <td><button type="button" class="btn-delete-row" data-index="${rowCount}">删除</button></td>
    `;

    tableBody.appendChild(newRow);
    newRow.querySelector('.btn-delete-row').addEventListener('click', (evt) => this.deleteRowHandler(evt, container));

    Utils.showToast('已新增数据项', 'success');
  },

  deleteRowHandler: function(e, container) {
    const tableBody = e.target.closest('.dynamic-table-body');
    const rows = tableBody.querySelectorAll('tr');
    const index = parseInt(e.target.getAttribute('data-index'));

    if (rows.length <= 1) {
      Utils.showToast('至少需要保留一条数据', 'warning');
      return;
    }

    rows[index].remove();

    const fieldName = tableBody.closest('.form-item').getAttribute('data-field');

    const remainingRows = tableBody.querySelectorAll('tr');
    remainingRows.forEach((row, newIndex) => {
      row.setAttribute('data-index', newIndex);
      row.querySelectorAll('input').forEach(input => {
        const name = input.getAttribute('name');
        input.setAttribute('name', name.replace(/\[(\d+)\]/g, `[${newIndex}]`));
      });
      row.querySelector('.btn-delete-row').setAttribute('data-index', newIndex);
    });

    Utils.showToast('已删除数据项', 'info');
  },

  collectFormData: function(container, schema) {
    const data = {};

    Object.keys(schema).forEach(fieldName => {
      const field = schema[fieldName];

      if (field.type === 'table') {
        const tableBody = container.querySelector(`.form-item[data-field="${fieldName}"] .dynamic-table-body`);
        if (tableBody) {
          const rows = tableBody.querySelectorAll('tr');
          data[fieldName] = Array.from(rows).map((row, idx) => ({
            name: row.querySelector(`input[name="${fieldName}[${idx}].name"]`)?.value || '',
            value: parseInt(row.querySelector(`input[name="${fieldName}[${idx}].value"]`)?.value) || 0,
            unit: row.querySelector(`input[name="${fieldName}[${idx}].unit"]`)?.value || ''
          })).filter(item => item.name);
        }
      } else if (field.type === 'textarea') {
        const textarea = container.querySelector(`textarea[name="${fieldName}"]`);
        data[fieldName] = textarea?.value || '';
      } else if (field.type === 'number') {
        const input = container.querySelector(`input[name="${fieldName}"]`);
        data[fieldName] = parseFloat(input?.value) || 0;
      } else {
        const input = container.querySelector(`input[name="${fieldName}"], select[name="${fieldName}"]`);
        data[fieldName] = input?.value || '';
      }
    });

    return data;
  },

  generateJson: function(container, schema) {
    const formData = this.collectFormData(container, schema);
    const result = {};

    Object.keys(schema).forEach(fieldName => {
      const field = schema[fieldName];
      
      if (field.type === 'table') {
        result[fieldName] = formData[fieldName] || [];
      } else if (field.type === 'number') {
        result[fieldName] = parseFloat(formData[fieldName]) || 0;
      } else if (field.type === 'textarea') {
        try {
          result[fieldName] = JSON.parse(formData[fieldName] || '{}');
        } catch {
          result[fieldName] = formData[fieldName] || '';
        }
      } else {
        result[fieldName] = formData[fieldName];
      }
    });

    return result;
  }
};

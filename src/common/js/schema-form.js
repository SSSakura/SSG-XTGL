// JSON表单工具模块 - 用于解析JSON和生成表单
const SchemaForm = {
  highlightJson: function(obj) {
    const json = JSON.stringify(obj, null, 2);
    return json.replace(/"([^"]+)":/g, '<span class="json-key">"$1"</span>:')
               .replace(/: "([^"]+)"/g, ': <span class="json-string">"$1"</span>')
               .replace(/: (\d+)/g, ': <span class="json-number">$1</span>')
               .replace(/: (true|false)/g, ': <span class="json-boolean">$1</span>')
               .replace(/: null/g, ': <span class="json-null">null</span>');
  },
  formatJson: function(obj, indent = 2) {
    return JSON.stringify(obj, null, indent);
  }
};

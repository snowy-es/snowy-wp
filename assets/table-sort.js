(function () {
  function read(row, index, type) {
    var cell = row.cells[index];
    if (type === 'text') return cell.textContent.trim();
    return cell.dataset.value === '' ? null : Number(cell.dataset.value);
  }

  function sort(table, index, type, direction) {
    var body = table.tBodies[0];
    var rows = Array.prototype.slice.call(body.rows);
    rows.sort(function (a, b) {
      var x = read(a, index, type);
      var y = read(b, index, type);
      if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1;
      var order = type === 'text' ? x.localeCompare(y, 'es') : x - y;
      return direction === 'ascending' ? order : -order;
    });
    rows.forEach(function (row) { body.appendChild(row); });
  }

  document.querySelectorAll('table[data-snowy-sortable]').forEach(function (table) {
    var headers = Array.prototype.slice.call(table.tHead.rows[0].cells);
    headers.forEach(function (header, index) {
      var type = header.dataset.sort;
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'snowy-wp-sort';
      button.textContent = header.textContent.trim();
      header.textContent = '';
      header.appendChild(button);
      if (index === 0) header.setAttribute('aria-sort', 'ascending');
      button.addEventListener('click', function () {
        var first = type === 'text' ? 'ascending' : 'descending';
        var second = first === 'ascending' ? 'descending' : 'ascending';
        var direction = header.getAttribute('aria-sort') === first ? second : first;
        headers.forEach(function (other) { other.removeAttribute('aria-sort'); });
        header.setAttribute('aria-sort', direction);
        sort(table, index, type, direction);
      });
    });
  });
})();

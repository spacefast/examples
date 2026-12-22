// A small working model of Ledger's query API, for the live query on the
// overview page. It runs in two places: at build time to render the first
// result, and inside the sandboxed worker that runs the reader's code.
export function createDb(collections) {
  class Query {
    constructor(rows, sorts = []) {
      this.rows = rows;
      this.sorts = sorts;
    }
    where(fn) {
      return new Query(this.all().filter(fn), this.sorts);
    }
    // Chained sorts break ties, as in db.tasks.sort('priority').sort('title').
    sort(by, dir = 'asc') {
      const sign = dir === 'desc' ? -1 : 1;
      const compare =
        typeof by === 'function'
          ? by
          : (a, b) => (a[by] === b[by] ? 0 : a[by] < b[by] ? -sign : sign);
      return new Query(this.rows, [...this.sorts, compare]);
    }
    limit(n) {
      return new Query(this.all().slice(0, n));
    }
    offset(n) {
      return new Query(this.all().slice(n));
    }
    all() {
      return [...this.rows].sort((a, b) => {
        for (const compare of this.sorts) {
          const order = compare(a, b);
          if (order) return order;
        }
        return 0;
      });
    }
    get(id) {
      return this.rows.find((row) => row.id === id);
    }
    live() {
      return this;
    }
    subscribe(fn) {
      fn(this.all());
      return () => {};
    }
  }
  return Object.fromEntries(Object.entries(collections).map(([name, rows]) => [name, new Query(rows)]));
}

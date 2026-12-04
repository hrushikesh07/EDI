import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TableColumn {
  key:     string;
  label:   string;
  width?:  string;
  mono?:   boolean;
  type?:   'text' | 'badge' | 'date' | 'number';
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="table-wrapper">
      <table class="data-table">
        <colgroup>
          @for (col of columns; track col.key) {
            <col [style.width]="col.width || 'auto'" />
          }
        </colgroup>
        <thead>
          <tr>
            @for (col of columns; track col.key) {
              <th (click)="onSort(col.key)" [class.sortable]="sortable"
                  [class.sort-asc]="sortKey === col.key && sortDir === 'asc'"
                  [class.sort-desc]="sortKey === col.key && sortDir === 'desc'">
                {{ col.label }}
                @if (sortable && sortKey === col.key) {
                  <span class="sort-arrow">{{ sortDir === 'asc' ? '↑' : '↓' }}</span>
                }
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @if (loading) {
            <tr>
              <td [attr.colspan]="columns.length" class="loading-cell">
                <div class="loading-rows">
                  @for (r of [1,2,3,4,5]; track r) {
                    <div class="skeleton-row"></div>
                  }
                </div>
              </td>
            </tr>
          } @else if (!rows.length) {
            <tr>
              <td [attr.colspan]="columns.length" class="empty-cell">
                No records found
              </td>
            </tr>
          } @else {
            @for (row of rows; track row[rowKey]) {
              <tr (click)="rowClick.emit(row)"
                  [class.clickable]="rowClick.observed"
                  [class.selected]="selectedRow?.[rowKey] === row[rowKey]">
                @for (col of columns; track col.key) {
                  <td [class.mono-cell]="col.mono">
                    {{ row[col.key] ?? '—' }}
                  </td>
                }
              </tr>
            }
          }
        </tbody>
      </table>

      @if (showPagination && totalPages > 1) {
        <div class="pagination">
          <span class="page-info">{{ (currentPage - 1) * pageSize + 1 }}–{{ Math.min(currentPage * pageSize, totalItems) }} of {{ totalItems }}</span>
          <div class="page-btns">
            <button class="page-btn" [disabled]="currentPage === 1" (click)="pageChange.emit(currentPage - 1)">←</button>
            @for (p of pageNumbers; track p) {
              <button class="page-btn" [class.active]="p === currentPage" (click)="pageChange.emit(p)">{{ p }}</button>
            }
            <button class="page-btn" [disabled]="currentPage === totalPages" (click)="pageChange.emit(currentPage + 1)">→</button>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .table-wrapper { overflow:hidden; }

    th { cursor:default; user-select:none; }
    th.sortable { cursor:pointer; }
    th.sortable:hover { color:rgba(255,255,255,.7); }
    .sort-arrow { margin-left:4px; color:#4F8EF7; }

    tr.clickable { cursor:pointer; }
    tr.selected td { background:rgba(79,142,247,.06)!important; }

    .mono-cell { font-family:var(--font-mono,monospace); font-size:11px; }

    .loading-cell { padding:0; border:none; }
    .loading-rows { display:flex; flex-direction:column; gap:1px; }
    .skeleton-row {
      height:44px; background:linear-gradient(90deg,rgba(255,255,255,.03) 25%,rgba(255,255,255,.06) 50%,rgba(255,255,255,.03) 75%);
      background-size:200% 100%; animation:shimmer 1.5s infinite;
    }
    @keyframes shimmer { to { background-position:-200% 0; } }

    .empty-cell { text-align:center; padding:48px; color:rgba(255,255,255,.35); font-size:13px; }

    .pagination {
      display:flex; justify-content:space-between; align-items:center;
      padding:12px 16px; border-top:.5px solid rgba(255,255,255,.07);
    }
    .page-info { font-size:12px; color:rgba(255,255,255,.4); }
    .page-btns { display:flex; gap:4px; }
    .page-btn {
      width:28px; height:28px; border-radius:6px; font-size:12px;
      background:transparent; border:.5px solid rgba(255,255,255,.1);
      color:rgba(255,255,255,.55); cursor:pointer; font-family:var(--font-sans,sans-serif);
    }
    .page-btn:hover:not(:disabled) { background:rgba(255,255,255,.06); color:#fff; }
    .page-btn.active { background:#4F8EF7; border-color:#4F8EF7; color:#fff; }
    .page-btn:disabled { opacity:.3; cursor:default; }
  `]
})
export class DataTableComponent {
  @Input() columns:     TableColumn[] = [];
  @Input() rows:        any[]         = [];
  @Input() rowKey:      string        = 'id';
  @Input() loading:     boolean       = false;
  @Input() sortable:    boolean       = false;
  @Input() selectedRow: any           = null;
  @Input() showPagination: boolean    = false;
  @Input() currentPage: number        = 1;
  @Input() pageSize:    number        = 20;
  @Input() totalItems:  number        = 0;

  @Output() rowClick   = new EventEmitter<any>();
  @Output() sortChange = new EventEmitter<{ key: string; dir: 'asc' | 'desc' }>();
  @Output() pageChange = new EventEmitter<number>();

  sortKey: string = '';
  sortDir: 'asc' | 'desc' = 'asc';

  Math = Math;

  get totalPages(): number { return Math.ceil(this.totalItems / this.pageSize); }

  get pageNumbers(): number[] {
    const pages: number[] = [];
    const start = Math.max(1, this.currentPage - 2);
    const end   = Math.min(this.totalPages, start + 4);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }

  onSort(key: string) {
    if (!this.sortable) return;
    if (this.sortKey === key) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    else { this.sortKey = key; this.sortDir = 'asc'; }
    this.sortChange.emit({ key: this.sortKey, dir: this.sortDir });
  }
}
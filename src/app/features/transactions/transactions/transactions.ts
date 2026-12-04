import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Transaction, TransactionStatus } from '@shared/models';
import { ApiService } from '@core/services/api';
 
@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './transactions.html',
  styleUrl: './transactions.scss',
})
export class TransactionsComponent implements OnInit {
  private api = inject(ApiService);
  transactions = signal<Transaction[]>([]);
  activeStatus = signal('all');
 
  statusTabs = [
    { label: 'All',        value: 'all'       },
    { label: 'Success',    value: 'success'   },
    { label: 'Errors',     value: 'error'     },
    { label: 'Processing', value: 'processing'},
  ];
 
  ngOnInit() { this.loadTransactions(); }
 
  loadTransactions() {
    const status = this.activeStatus() === 'all' ? undefined : this.activeStatus();
    this.api.getTransactions(1, 20, status).subscribe(r => this.transactions.set(r.items));
  }
}
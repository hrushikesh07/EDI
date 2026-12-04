import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Document, ProcessingStatus } from '@shared/models';
import { ApiService } from '@core/services/api';
 
@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './documents.html',
  styleUrl: './documents.scss',
})
export class DocumentsComponent implements OnInit {
  private api = inject(ApiService);
 
  documents   = signal<Document[]>([]);
  selectedDoc = signal<Document | null>(null);
 
  formats = ['PDF', 'CSV', 'XLSX', 'XML', 'Email (.eml)', 'EDIFACT', 'X12'];
 
  ngOnInit() { this.api.getDocuments().subscribe(d => this.documents.set(d)); }
 
  selectDoc(doc: Document) { this.selectedDoc.set(doc); }
 
  triggerUpload() { document.querySelector<HTMLInputElement>('input[type=file]')?.click(); }
 
  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.api.uploadDocument(file, 'default').subscribe(d => {
      this.documents.update(list => [d, ...list]);
    });
  }
 
  onDrop(event: DragEvent) {
    event.preventDefault();
    const file = event.dataTransfer?.files[0];
    if (file) this.api.uploadDocument(file, 'default').subscribe(d => {
      this.documents.update(list => [d, ...list]);
    });
  }
 
  statusBadge(s: ProcessingStatus): Record<string, boolean> {
    return {
      'badge-success': s === 'complete',
      'badge-info':    s === 'extracting' || s === 'ocr' || s === 'translating',
      'badge-warning': s === 'uploaded',
      'badge-danger':  s === 'error',
    };
  }
}
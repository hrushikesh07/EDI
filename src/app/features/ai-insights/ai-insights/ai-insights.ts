import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '@core/services/api';
import { Insight, SupplierRisk } from '@shared/models';
 
@Component({
  selector: 'app-ai-insights',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ai-insights.html',
  styleUrl: './ai-insights.scss',
})
export class AiInsightsComponent implements OnInit {
  private api = inject(ApiService);
 
  insights      = signal<Insight[]>([]);
  supplierRisks = signal<SupplierRisk[]>([]);
 
  insightCards = [
    { type: 'Stockout Risk',  color: 'amber', value: 'SKU-4421',  desc: 'Projected shortage in 19 days. Demand 34% above forecast.', action: 'Create PO'     },
    { type: 'Supplier Risk',  color: 'red',   value: '3 suppliers',desc: 'Late shipment rate >12% for NovaParts, SteelCo, Pacific.', action: 'View details'  },
    { type: 'Demand Spike',   color: 'blue',  value: '+38%',       desc: 'Holiday season spike forecast Dec 1–20. Based on 3yr PO.', action: 'See forecast'  },
    { type: 'Cost Saved',     color: 'green', value: '$184K',      desc: 'AI error recovery prevented $184K in rejected invoices.', action: 'View breakdown' },
  ];
 
  xLabels = [
    { x: 0,   text: 'Sep'  },
    { x: 150, text: 'Oct'  },
    { x: 300, text: 'Nov'  },
    { x: 450, text: 'Dec'  },
    { x: 600, text: 'Jan'  },
  ];
 
  ngOnInit() {
    this.api.getInsights().subscribe(i => this.insights.set(i));
    this.api.getSupplierRisks().subscribe(r => this.supplierRisks.set(r));
  }
}
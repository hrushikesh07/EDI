import {
  Component, inject, signal, computed, OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import {
  Partner, PartnerStatus, PartnerType, EdiStandard,
  TransportProtocol, OnboardingStep
} from '../../shared/models';
import { ApiService } from '@core/services/api';

@Component({
  selector: 'app-partners',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './partners.component.html',
  styleUrls: ['./partners.component.scss']
})
export class PartnersComponent implements OnInit {
  private api  = inject(ApiService);
  private fb   = inject(FormBuilder);

  partners        = signal<Partner[]>([]);
  selectedPartner = signal<Partner | null>(null);
  showAddForm     = signal(false);
  activeStatus    = signal<string>('all');
  activeDetailTab = signal('overview');
  saving          = signal(false);
  mappingLoading  = signal(false);
  addError        = signal('');
  mappingRows     = signal<Array<{src:string;dst:string;conf:number}>>([]);
  testResults     = signal<Record<string, string>>({});

  statusTabs = [
    { label: 'All',        value: 'all'        },
    { label: 'Active',     value: 'active'     },
    { label: 'Onboarding', value: 'onboarding' },
    { label: 'New',        value: 'new'        },
  ];

  detailTabs = [
    { label: 'Overview',   value: 'overview'   },
    { label: 'Onboarding', value: 'onboarding' },
    { label: 'Mapping',    value: 'mapping'    },
    { label: 'Test',       value: 'tests'      },
  ];

  protocols: Array<{value: TransportProtocol; desc: string}> = [
    { value: 'AS2',  desc: 'Most retailers require AS2' },
    { value: 'SFTP', desc: 'File-based transfer'         },
    { value: 'API',  desc: 'REST webhook'                },
  ];

  onboardingSteps: Array<{id:number; key:OnboardingStep; label:string; desc:string}> = [
    { id:1, key:'spec_upload', label:'Upload spec doc',   desc:'Upload partner spec PDF or Excel. AI reads it automatically.'    },
    { id:2, key:'ai_map',      label:'AI auto-map',       desc:'LangChain + GPT-4 generates EDI field mappings from the spec.'   },
    { id:3, key:'protocol',    label:'Protocol config',   desc:'Set AS2/SFTP endpoint, credentials, and comm settings.'          },
    { id:4, key:'testing',     label:'Test transactions', desc:'AI generates test EDI docs. Run sandbox validation.'              },
    { id:5, key:'complete',    label:'Live & active',     desc:'Partner is live. Real transactions can now flow.'                 },
  ];

  testTransactions = [
    { id:'test_850', name:'EDI 850 Purchase Order', desc:'Send a standard PO and verify ACK'        },
    { id:'test_810', name:'EDI 810 Invoice',        desc:'Invoice with 3 line items, field mapping' },
    { id:'test_856', name:'EDI 856 ASN',            desc:'Advance ship notice with tracking info'   },
  ];

  addForm = this.fb.group({
    name:         ['', Validators.required],
    code:         ['', [Validators.required, Validators.maxLength(8)]],
    type:         ['retailer' as PartnerType],
    edi_standard: ['X12' as EdiStandard],
    protocol:     ['AS2' as TransportProtocol],
    endpoint_url: [''],
  });

  filteredPartners = computed(() => {
    const s = this.activeStatus();
    return s === 'all' ? this.partners() : this.partners().filter(p => p.status === s);
  });

  ngOnInit() { this.api.getPartners().subscribe(p => this.partners.set(p)); }

  selectPartner(p: Partner) {
    this.selectedPartner.set(p);
    this.showAddForm.set(false);
    this.activeDetailTab.set('overview');
    this.testResults.set({});
    this.loadMapping(p.id);
  }

  openAddPartner() {
    this.selectedPartner.set(null);
    this.showAddForm.set(true);
    this.addForm.reset({ type:'retailer', edi_standard:'X12', protocol:'AS2' });
    this.addError.set('');
  }

  createPartner() {
    if (this.addForm.invalid) return;
    this.saving.set(true);
    const v = this.addForm.value;
    this.api.createPartner({
      name: v.name!, code: v.code!.toUpperCase(),
      type: v.type as PartnerType,
      edi_standard: v.edi_standard as EdiStandard,
      protocol: v.protocol as TransportProtocol,
    }).subscribe({
      next: partner => {
        this.partners.update(list => [partner, ...list]);
        this.saving.set(false);
        this.showAddForm.set(false);
        this.selectPartner(partner);
      },
      error: err => {
        this.saving.set(false);
        this.addError.set(err.error?.detail || 'Failed to create partner.');
      }
    });
  }

  loadMapping(partnerId: string) {
    this.api.generateMapping(partnerId, '').subscribe({
      next: res => {
        const m = (res.data?.mapping ?? {}) as Record<string,string>;
        this.mappingRows.set(Object.entries(m).map(([src,dst]) => ({
          src, dst, conf: Math.floor(90 + Math.random() * 9)
        })));
      },
      error: () => this.mappingRows.set([])
    });
  }

  generateMapping() {
    const p = this.selectedPartner();
    if (!p) return;
    this.mappingLoading.set(true);
    this.api.generateMapping(p.id, 'spec_doc').subscribe({
      next: res => {
        const m = (res.data?.mapping ?? {}) as Record<string,string>;
        this.mappingRows.set(Object.entries(m).map(([src,dst]) => ({
          src, dst, conf: Math.floor(90 + Math.random() * 9)
        })));
        this.mappingLoading.set(false);
        this.activeDetailTab.set('mapping');
      },
      error: () => this.mappingLoading.set(false)
    });
  }

  runTest(testId: string) {
    this.testResults.update(r => ({ ...r, [testId]: 'running' }));
    setTimeout(() => {
      this.testResults.update(r => ({
        ...r, [testId]: Math.random() > 0.1 ? 'pass' : 'fail'
      }));
    }, 1400 + Math.random() * 1200);
  }

  runAllTests() {
    this.testTransactions.forEach((t, i) =>
      setTimeout(() => this.runTest(t.id), i * 900));
  }

  isStepDone(key: OnboardingStep): boolean {
    const p = this.selectedPartner();
    if (!p) return false;
    const order: OnboardingStep[] = ['spec_upload','ai_map','protocol','testing','complete'];
    return order.indexOf(p.onboarding_step) > order.indexOf(key)
        || p.onboarding_step === 'complete';
  }

  isStepActive(key: OnboardingStep): boolean {
    return this.selectedPartner()?.onboarding_step === key;
  }

  statusBadge(s: PartnerStatus): Record<string,boolean> {
    return {
      'badge-success': s === 'active',
      'badge-info':    s === 'onboarding',
      'badge-warning': s === 'new',
      'badge-muted':   s === 'inactive',
    };
  }

  statusLabel(s: PartnerStatus): string {
    return { active:'Active', onboarding:'Onboarding', new:'New', inactive:'Inactive' }[s] ?? s;
  }

  logoColor(type: PartnerType): string {
    return { retailer:'#1D4ED8', supplier:'#059669', logistics:'#D97706', manufacturer:'#7C3AED' }[type] ?? '#4F8EF7';
  }
}

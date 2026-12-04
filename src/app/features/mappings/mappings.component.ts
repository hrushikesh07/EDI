import {
  Component, inject, signal, computed, OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';

// ── Mapping rule model ────────────────────────────────────────
export interface MappingRule {
  id:          string;
  source_type: 'edi' | 'xml' | 'json';
  source_path: string;   // e.g.  BIG02  or  /Invoice/InvoiceNumber
  target_type: 'edi' | 'xml' | 'json';
  target_path: string;
  transform:   TransformType;
  sample:      string;
  required:    boolean;
  edi_segment?: string;
}

export type TransformType = 'direct' | 'date_format' | 'number_format' | 'lookup' | 'concat' | 'split';
export type DocStandard   = 'X12_850' | 'X12_810' | 'X12_856' | 'EDIFACT_ORDERS' | 'EDIFACT_INVOIC';

// ── Sample data for demo ──────────────────────────────────────
const SAMPLE_EDI_850 = `ISA*00*          *00*          *ZZ*SENDER         *ZZ*WALMART        *251020*1422*^*00401*000000001*0*P*>~
GS*PO*SENDER*WALMART*20251020*1422*1*X*004010~
ST*850*0001~
BEG*00*SA*PO-WMT-2025-88201**20251020~
DTM*002*20251025~
N1*BY*Walmart Inc.*92*WMT-BUYER-001~
N1*ST*Store #4821*92*STORE-4821~
PO1*1*100*EA*42.00*PE*VP*WGT-X100~
PID*F****Widget Pro X100~
PO4*100*EA~
PO1*2*50*EA*70.00*PE*VP*BKT-ASM~
PID*F****Bracket Assembly~
PO4*50*EA~
CTT*2~
SE*14*0001~
GE*1*1~
IEA*1*000000001~`;

const SAMPLE_XML_850 = `<?xml version="1.0" encoding="UTF-8"?>
<PurchaseOrder xmlns="http://ediflow.ai/schema/850">
  <Header>
    <PONumber>PO-WMT-2025-88201</PONumber>
    <PODate>2025-10-20</PODate>
    <ShipDate>2025-10-25</ShipDate>
    <BuyerID>WMT-BUYER-001</BuyerID>
  </Header>
  <Buyer>
    <Name>Walmart Inc.</Name>
    <ID>WMT-BUYER-001</ID>
    <StoreNumber>4821</StoreNumber>
  </Buyer>
  <LineItems>
    <Item sequence="1">
      <SKU>WGT-X100</SKU>
      <Description>Widget Pro X100</Description>
      <Quantity>100</Quantity>
      <UOM>EA</UOM>
      <UnitPrice>42.00</UnitPrice>
    </Item>
    <Item sequence="2">
      <SKU>BKT-ASM</SKU>
      <Description>Bracket Assembly</Description>
      <Quantity>50</Quantity>
      <UOM>EA</UOM>
      <UnitPrice>70.00</UnitPrice>
    </Item>
  </LineItems>
  <Summary>
    <TotalLines>2</TotalLines>
  </Summary>
</PurchaseOrder>`;

const SAMPLE_JSON = `{
  "po_number": "PO-WMT-2025-88201",
  "po_date": "2025-10-20",
  "ship_date": "2025-10-25",
  "buyer_id": "WMT-BUYER-001",
  "buyer_name": "Walmart Inc.",
  "store_number": "4821",
  "line_items": [
    {
      "sequence": 1,
      "sku": "WGT-X100",
      "description": "Widget Pro X100",
      "quantity": 100,
      "uom": "EA",
      "unit_price": 42.00
    },
    {
      "sequence": 2,
      "sku": "BKT-ASM",
      "description": "Bracket Assembly",
      "quantity": 50,
      "uom": "EA",
      "unit_price": 70.00
    }
  ],
  "total_lines": 2
}`;

const DEFAULT_RULES: MappingRule[] = [
  { id:'r1',  source_type:'edi', source_path:'BEG02',     target_type:'xml', target_path:'/PurchaseOrder/Header/PONumber',     transform:'direct',      sample:'PO-WMT-2025-88201', required:true,  edi_segment:'BEG'  },
  { id:'r2',  source_type:'edi', source_path:'BEG05',     target_type:'xml', target_path:'/PurchaseOrder/Header/PODate',        transform:'date_format', sample:'20251020 → 2025-10-20', required:true, edi_segment:'BEG'  },
  { id:'r3',  source_type:'edi', source_path:'DTM*002',   target_type:'xml', target_path:'/PurchaseOrder/Header/ShipDate',      transform:'date_format', sample:'20251025 → 2025-10-25', required:false,edi_segment:'DTM'  },
  { id:'r4',  source_type:'edi', source_path:'N1*BY+02',  target_type:'xml', target_path:'/PurchaseOrder/Buyer/ID',             transform:'direct',      sample:'WMT-BUYER-001', required:true, edi_segment:'N1'   },
  { id:'r5',  source_type:'edi', source_path:'N1*BY+01',  target_type:'xml', target_path:'/PurchaseOrder/Buyer/Name',           transform:'direct',      sample:'Walmart Inc.', required:true,  edi_segment:'N1'   },
  { id:'r6',  source_type:'edi', source_path:'PO1+01',    target_type:'xml', target_path:'/PurchaseOrder/LineItems/Item/@sequence',transform:'direct',  sample:'1', required:true,             edi_segment:'PO1'  },
  { id:'r7',  source_type:'edi', source_path:'PO1*VP+02', target_type:'xml', target_path:'/PurchaseOrder/LineItems/Item/SKU',   transform:'direct',      sample:'WGT-X100', required:true,       edi_segment:'PO1'  },
  { id:'r8',  source_type:'edi', source_path:'PID+04',    target_type:'xml', target_path:'/PurchaseOrder/LineItems/Item/Description', transform:'direct',sample:'Widget Pro X100',required:false,edi_segment:'PID'  },
  { id:'r9',  source_type:'edi', source_path:'PO1+02',    target_type:'xml', target_path:'/PurchaseOrder/LineItems/Item/Quantity',    transform:'number_format',sample:'100',required:true, edi_segment:'PO1'  },
  { id:'r10', source_type:'edi', source_path:'PO1+03',    target_type:'xml', target_path:'/PurchaseOrder/LineItems/Item/UOM',         transform:'direct',sample:'EA',required:true,        edi_segment:'PO1'  },
  { id:'r11', source_type:'edi', source_path:'PO1+04',    target_type:'xml', target_path:'/PurchaseOrder/LineItems/Item/UnitPrice',   transform:'number_format',sample:'42.00',required:true,edi_segment:'PO1' },
  { id:'r12', source_type:'edi', source_path:'CTT01',     target_type:'xml', target_path:'/PurchaseOrder/Summary/TotalLines',  transform:'number_format', sample:'2', required:true, edi_segment:'CTT'  },
];

@Component({
  selector: 'app-mappings',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './mappings.component.html',
  styleUrls: ['./mappings.component.scss']
})
export class MappingsComponent implements OnInit {
  private fb = inject(FormBuilder);

  // ── State ──────────────────────────────────────────────────
  activeDocType   = signal<DocStandard>('X12_850');
  activeView      = signal<'split' | 'rules' | 'preview'>('split');
  translateMode   = signal<'edi_to_xml' | 'xml_to_edi' | 'edi_to_json'>('edi_to_xml');
  mappingRules    = signal<MappingRule[]>(DEFAULT_RULES);
  selectedRule    = signal<MappingRule | null>(null);
  translating     = signal(false);
  translateResult = signal('');
  showAddRule     = signal(false);
  searchTerm      = signal('');
  activeSegment   = signal('');

  // ── Source / target content ────────────────────────────────
  sourceContent   = signal(SAMPLE_EDI_850);
  targetContent   = signal(SAMPLE_XML_850);

  docTypes: Array<{value: DocStandard; label: string; standard: string}> = [
    { value:'X12_850',        label:'Purchase Order',   standard:'X12'     },
    { value:'X12_810',        label:'Invoice',          standard:'X12'     },
    { value:'X12_856',        label:'ASN',              standard:'X12'     },
    { value:'EDIFACT_ORDERS', label:'ORDERS',           standard:'EDIFACT' },
    { value:'EDIFACT_INVOIC', label:'INVOIC',           standard:'EDIFACT' },
  ];

  translateModes:{value:'edi_to_xml' | 'xml_to_edi' | 'edi_to_json', label: string, srcLabel: any, dstLabel:any}[] = [
    { value: 'edi_to_xml',  label: 'EDI → XML',  srcLabel: 'EDI Input',  dstLabel: 'XML Output'  },
    { value: 'xml_to_edi',  label: 'XML → EDI',  srcLabel: 'XML Input',  dstLabel: 'EDI Output'  },
    { value: 'edi_to_json', label: 'EDI → JSON', srcLabel: 'EDI Input',  dstLabel: 'JSON Output' },
  ];

  transformTypes: Array<{value: TransformType; label: string; desc: string}> = [
    { value:'direct',        label:'Direct copy',    desc:'Copy value as-is'             },
    { value:'date_format',   label:'Date format',    desc:'Convert YYYYMMDD ↔ YYYY-MM-DD'},
    { value:'number_format', label:'Number format',  desc:'Parse / format numeric values' },
    { value:'lookup',        label:'Lookup table',   desc:'Map code to description'       },
    { value:'concat',        label:'Concatenate',    desc:'Combine multiple fields'       },
    { value:'split',         label:'Split field',    desc:'Split one field into multiple' },
  ];

  ediSegments = [
    'ISA','GS','ST','BEG','DTM','N1','N2','N3','N4','PER',
    'PO1','PID','PO4','MEA','PKG','TD5','TD3','CTT','SE','GE','IEA'
  ];

  newRuleForm = this.fb.group({
    source_path: [''],
    target_path: [''],
    transform:   ['direct'],
    edi_segment: [''],
    required:    [false],
    sample:      [''],
  });

  filteredRules = computed(() => {
    const q = this.searchTerm().toLowerCase();
    return q
      ? this.mappingRules().filter(r =>
          r.source_path.toLowerCase().includes(q) ||
          r.target_path.toLowerCase().includes(q) ||
          r.edi_segment?.toLowerCase().includes(q))
      : this.mappingRules();
  });

  activeMode = computed(() =>
    this.translateModes.find(m => m.value === this.translateMode()) ?? this.translateModes[0]
  );

  ngOnInit() {
    // Load initial translate preview
    this.runTranslation();
  }

  selectDocType(dt: DocStandard) {
    this.activeDocType.set(dt);
    this.translateResult.set('');
  }

  selectMode(mode: 'edi_to_xml' | 'xml_to_edi' | 'edi_to_json') {
    this.translateMode.set(mode);
    if (mode === 'edi_to_xml' || mode === 'edi_to_json') {
      this.sourceContent.set(SAMPLE_EDI_850);
    } else {
      this.sourceContent.set(SAMPLE_XML_850);
    }
    this.translateResult.set('');
  }

  runTranslation() {
    this.translating.set(true);
    setTimeout(() => {
      const mode = this.translateMode();
      let result = '';
      if (mode === 'edi_to_xml')  result = SAMPLE_XML_850;
      if (mode === 'xml_to_edi')  result = SAMPLE_EDI_850;
      if (mode === 'edi_to_json') result = SAMPLE_JSON;
      this.translateResult.set(result);
      this.targetContent.set(result);
      this.translating.set(false);
    }, 900);
  }

  selectRule(rule: MappingRule) {
    this.selectedRule.set(this.selectedRule()?.id === rule.id ? null : rule);
    this.activeSegment.set(rule.edi_segment ?? '');
  }

  deleteRule(id: string, event: Event) {
    event.stopPropagation();
    this.mappingRules.update(list => list.filter(r => r.id !== id));
    if (this.selectedRule()?.id === id) this.selectedRule.set(null);
  }

  addRule() {
    const v = this.newRuleForm.value;
    const newRule: MappingRule = {
      id:          'r' + Date.now(),
      source_type: this.translateMode() === 'xml_to_edi' ? 'xml' : 'edi',
      source_path: v.source_path ?? '',
      target_type: this.translateMode() === 'xml_to_edi' ? 'edi' : 'xml',
      target_path: v.target_path ?? '',
      transform:   (v.transform ?? 'direct') as TransformType,
      edi_segment: v.edi_segment ?? '',
      required:    v.required ?? false,
      sample:      v.sample ?? '',
    };
    this.mappingRules.update(list => [...list, newRule]);
    this.showAddRule.set(false);
    this.newRuleForm.reset({ transform: 'direct', required: false });
  }

  exportMapping() {
    const json = JSON.stringify({
      doc_type:  this.activeDocType(),
      direction: this.translateMode(),
      version:   '1.0',
      rules:     this.mappingRules(),
    }, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `ediflow_mapping_${this.activeDocType()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  highlightedSource = computed(() => {
    const seg = this.activeSegment();
    const src = this.sourceContent();
    if (!seg) return src;
    // Highlight the segment lines that contain the selected segment ID
    return src.split('\n').map(line =>
      line.startsWith(seg) ? `>>> ${line}` : line
    ).join('\n');
  });

  transformLabel(t: TransformType): string {
    return this.transformTypes.find(x => x.value === t)?.label ?? t;
  }


  isSegmentId(line: string): boolean {
    // Highlight the first element (segment ID) of each EDI line
    const seg = line.split('*')[0];
    return this.ediSegments.includes(seg);
  }
  transformColor(t: TransformType): string {
    const map: Record<TransformType, string> = {
      direct:        'var(--text-muted)',
      date_format:   'var(--blue)',
      number_format: 'var(--amber)',
      lookup:        'var(--purple)',
      concat:        'var(--green)',
      split:         'var(--red)',
    };
    return map[t];
  }
}

import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, Input, OnChanges, OnInit, signal, SimpleChanges, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { DateFilterSortComponent } from '../../../../../../components/fields/date-filter/date-filter.component';
import { NumberFilterComponent } from '../../../../../../components/fields/number-filter/number-filter.component';
import { SearchFilterSortComponent } from '../../../../../../components/fields/search-filter-sort/search-filter-sort.component';
import { UuidSearchFilterSortComponent } from '../../../../../../components/fields/uuid-search-filter-sort/uuid-search-filter-sort.component';
import { InvoicesService } from '../../../../components/invoices/invoices.service';
import { ProductsService } from '../../../../components/products/products.service';
import { CarsService } from './cars.service';
import { columns, oldTotalInfoColumn, totalInfoColumn, viewDataColumns } from './config';
import { FormatingDataService } from '../../../../../../services/formating-data.service';
import * as XLSX from 'xlsx';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-cars',
  providers: [],
  imports: [CommonModule, TableModule,
    SearchFilterSortComponent,
    DateFilterSortComponent,
    NumberFilterComponent,
    UuidSearchFilterSortComponent,
    FormsModule,
    MultiSelectModule
  ],
  templateUrl: './cars.component.html',
  styleUrl: './cars.component.scss'
})
export class CarsComponent implements OnInit {
  endpoint: string = 'api/Director/AnalyticsTransport';
  columns: any = columns;
  totalInfoColumn = totalInfoColumn;
  oldTotalInfoColumn = oldTotalInfoColumn;
  viewDataColumns: any = viewDataColumns;
  oldTotalInfo = signal<any>(null);

  reportMenuVisible = false;
  reportLoading = false;
  reportError = '';
  previewVisible = false;
  previewFileName = '';
  previewSheets: { name: string; rows: any[][] }[] = [];
  activePreviewSheet = 0;
  generatedFiles: { xlsx?: { fileName: string; downloadUrl: string }; pdf?: { fileName: string; downloadUrl: string } } = {};

  readonly reportOptions = [
    { key: 'print', label: 'Полная статистика', access: 'admin' },
    { key: 'val', label: 'Детализация валовой суммы', access: 'director' },
    { key: 'garage', label: 'Детализация гаража', access: 'director2' },
    { key: 'OfficeSalary', label: 'Зарплата офиса', access: 'director' },
    { key: 'DriverSalary', label: 'Зарплата водителей', access: 'director' }
  ] as const;

  @Input() actions: { label: string, action: string }[] = [];
  @Input() productService!: any;
  @Input() selectedComponent: string = '';

  constructor(private invoicesService: InvoicesService,
    public productsServ: CarsService,
    public formatingDataService: FormatingDataService,
    private cdr: ChangeDetectorRef
  ) { }

  // Функция для проверки видимости группы
  isGroupVisible(group: any): boolean {
    return group.visible && group.columns.some((col: any) => this.isColumnVisible(col));
  }

  // Функция для проверки видимости колонки
  isColumnVisible(col: any): boolean {
    return col.visible;
  }

  selectedProduct: any;
  selectedColumns: string[] = [];
  @ViewChild('tableContainer') tableContainer!: ElementRef<HTMLElement>;


  scrollToTop() {
    if (this.tableContainer && this.tableContainer.nativeElement) {
      this.tableContainer.nativeElement.scrollTop = 0;
    }
  }


  loadProducts(reset = false) {
    if (reset) {
      this.productsServ.currentPage = 0;
      this.productsServ.currentPage = 0
      this.selectedProduct = [];
    }

    if (this.productsServ.loading) return;

    this.productsServ.loading = true;

    this.productsServ.getProductsByCounterparty(
      this.productsServ.currentPage,
      this.productsServ.pageSize
    ).subscribe(
      (response: any) => {
        const mapInvoice = (invoice: any) => {
          const transformed = {
            ...invoice,
            expenseSum: invoice.expenseSum?.toString().replace('.', ','),
            incomeSum: invoice.incomeSum?.toString().replace('.', ',')
          };

          return transformed;
        };

        let newInvoices = [];
        if (response.documentMetadata && response.documentMetadata.data) {
          newInvoices = response.documentMetadata.data.map(mapInvoice);
        } else if (response.data) {
          newInvoices = response.data.map(mapInvoice);
        } ``

        if (response.totalInfoTaxInclude && response.totalInfoTaxInclude?.totalPagesCount) {
          this.productsServ.totalRecords = response.totalInfoTaxInclude?.totalPagesCount * this.productsServ.pageSize;
        }


        this.oldTotalInfo.set(response.totalInfo || {});
        this.invoicesService.oldTotalInfo = response.totalInfo;

        if (reset || this.productsServ.currentPage === 0) {
          this.productsServ.products = newInvoices;
        } else {
          this.productsServ.products = [...this.productsServ.products, ...newInvoices];
        }
        this.productsServ.totalInfo = response.totalInfoTaxInclude;
        this.invoicesService.totalInfo = response.totalInfoTaxInclude;
        this
        this.productsServ.totalPages = response.totalPages;
        this.productsServ.currentPage++;
        this.productsServ.loading = false;
      },
      (error: any) => {
        this.productsServ.loading = false;
      }
    );
  }
  testOldData: any;

  onScroll(event: any) {
    const element = event.target;
    const atBottom = element.scrollHeight - element.scrollTop <= element.clientHeight + 50;

    if (atBottom && this.productsServ.totalPages && this.productsServ.currentPage < this.productsServ.totalPages) {
      this.loadProducts();
    }
  }


  /** Полный отчёт показываем только пользователю Арам с административной ролью. */
  get canPrintFullReport(): boolean {
    try {
      const token = localStorage.getItem('YXV0aFRva2Vu');
      if (!token) return false;
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      const identity = [payload.name, payload.unique_name, payload.preferred_username, payload.username, payload.email]
        .filter(Boolean).join(' ').toLowerCase();
      const roles = payload.role ?? payload.roles ?? payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
      const roleText = (Array.isArray(roles) ? roles.join(' ') : String(roles ?? '')).toLowerCase();
      return identity.includes('арам') || identity.includes('aram') ? (!roleText || roleText.includes('admin') || roleText.includes('director')) : false;
    } catch {
      return false;
    }
  }

  get visibleReportOptions() {
    return this.reportOptions.filter(option => option.key !== 'print' || this.canPrintFullReport);
  }

  toggleReportMenu(): void {
    this.reportMenuVisible = !this.reportMenuVisible;
    this.reportError = '';
  }

  generateReport(report: typeof this.reportOptions[number]['key']): void {
    if (this.reportLoading) return;
    this.reportLoading = true;
    this.reportError = '';
    const query: any = JSON.parse(JSON.stringify(this.productsServ.queryData || {}));
    query.filters = query.filters || [];
    query.sorts = query.sorts || [];
    query.page = 0;
    query.pageSize = this.productsServ.pageSize || 30;

    // Для зарплат и гаража период берётся по дате документа счёта.
    const periodFilter = query.filters.find((filter: any) => filter.field === 'docInvoice.dateTime');
    if (!periodFilter) {
      const dateFilter = query.filters.find((filter: any) => filter.field === 'dateTime');
      if (dateFilter) query.filters.push({ ...dateFilter, field: 'docInvoice.dateTime', type: 9 });
    }

    this.productsServ.generateTransportReport(report, query)
      .subscribe({
        next: (response: any) => {
          this.reportMenuVisible = false;
          this.reportLoading = false;
          if (report === 'print') {
            this.generatedFiles = { xlsx: response?.xlsx, pdf: response?.pdf };
            if (!response?.xlsx?.downloadUrl) { this.reportError = 'Сервер не вернул ссылку на Excel-файл.'; return; }
            this.openExcelPreview(response.xlsx);
          } else {
            const file = response?.file || response;
            if (!file?.downloadUrl) { this.reportError = response?.message || 'Сервер не вернул ссылку на файл.'; return; }
            this.generatedFiles = { xlsx: file };
            this.openExcelPreview(file);
          }
        },
        error: error => {
          this.reportLoading = false;
          console.error('Ошибка формирования отчёта:', error);
          this.reportError = error?.error?.message || 'Не удалось сформировать отчёт. Проверьте права доступа и попробуйте ещё раз.';
        }
      });
  }

  private openExcelPreview(file: { fileName: string; downloadUrl: string }): void {
    this.reportLoading = true;
    this.productsServ.downloadReportFile(file.downloadUrl)
      .pipe(finalize(() => this.reportLoading = false))
      .subscribe({
        next: blob => {
          blob.arrayBuffer().then(buffer => {
            const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
            this.previewSheets = workbook.SheetNames.map(name => ({
              name,
              rows: XLSX.utils.sheet_to_json(workbook.Sheets[name], { header: 1, raw: false, defval: '' }) as any[][]
            }));
            this.activePreviewSheet = 0;
            this.previewFileName = file.fileName;
            this.previewVisible = true;
          }).catch(error => {
            console.error('Ошибка чтения Excel:', error);
            this.reportError = 'Не удалось прочитать Excel-файл для предпросмотра.';
          });
        },
        error: error => {
          console.error('Ошибка загрузки Excel:', error);
          this.reportError = 'Не удалось загрузить Excel для предпросмотра.';
        }
      });
  }

  downloadReport(file?: { fileName: string; downloadUrl: string }): void {
    const target = file || this.generatedFiles.xlsx;
    if (!target?.downloadUrl) return;
    this.productsServ.downloadReportFile(target.downloadUrl).subscribe({
      next: blob => {
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = target.fileName || 'report.xlsx';
        link.click();
        URL.revokeObjectURL(objectUrl);
      },
      error: error => {
        console.error('Ошибка скачивания отчёта:', error);
        this.reportError = 'Не удалось скачать файл.';
      }
    });
  }

  downloadPdf(): void {
    const file = this.generatedFiles.pdf;
    if (!file?.downloadUrl) return;
    this.productsServ.downloadReportFile(file.downloadUrl).subscribe({
      next: blob => {
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = file.fileName || 'report.pdf';
        link.click();
        URL.revokeObjectURL(objectUrl);
      },
      error: error => {
        console.error('Ошибка скачивания PDF:', error);
        this.reportError = 'Не удалось скачать PDF.';
      }
    });
  }

  ngOnInit() {
    this.productsServ.endpoint = this.endpoint;
    this.productsServ.products = [];
    this.productsServ.period$.subscribe(period => {
      this.loadProducts(true);
    });

    if (!this.productsServ.queryData.filters) {
      this.productsServ.queryData.filters = [];
    }

    this.productsServ.defaultFilters.forEach(filter => {
      const exists = this.productsServ.queryData.filters?.some(f =>
        f.field === filter.field
      );
      if (!exists) {
        if (!this.productsServ.queryData.filters) {
          this.productsServ.queryData.filters = [];
        }
        this.productsServ.queryData.filters.push(filter);
      }
    });

    // Если период ещё не выбран, устанавливаем текущий календарный месяц.
    const hasDocumentPeriod = this.productsServ.queryData.filters.some(filter => filter.field === 'dateTime' && filter.values?.length === 2);
    const hasInvoicePeriod = this.productsServ.queryData.filters.some(filter => filter.field === 'docInvoice.dateTime' && filter.values?.length === 2);
    const hasPeriod = hasDocumentPeriod && hasInvoicePeriod;
    if (!hasPeriod) {
      const now = new Date();
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      const toIsoDate = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      this.productsServ.setPeriod(toIsoDate(start), toIsoDate(end));
    }

    // this.loadProducts()
    this.selectedColumns = this.columns.map((col: any) => col.field);
    this.updateColumnVisibility();

  }

  updateColumnVisibility() {
    this.columns.forEach((col: any) => {
      col.visible = this.selectedColumns.includes(col.field);
    });
  }


  getTotalValue(columnIndex: number): string | null {
    if (!this.invoicesService.totalInfo) return null;

    const column = this.totalInfoColumn.find((col: any) => col.columnNum === columnIndex);
    const value = column ? this.invoicesService.totalInfo?.[column.value] ?? 0 : null;

    if (value === null) return null;

    if (typeof value === 'number') {
      return value.toFixed(2).replace('.', ',');
    }

    const numericValue = parseFloat(value);
    if (!isNaN(numericValue)) {
      return numericValue.toFixed(2).replace('.', ',');
    }

    return value;
  }


  get hasOldTotalInfo(): boolean {
    const info = this.oldTotalInfo();
    console.log('hasOldTotalInfo:', info);

    return !!info && typeof info === 'object' && Object.keys(info).length > 0;
  }


  getOldTotalValue(columnIndex: number): string | null {

    if (!this.invoicesService.oldTotalInfo) return null;

    const column = this.oldTotalInfoColumn.find((col: any) => col.columnNum === columnIndex);
    const value = column ? this.invoicesService.oldTotalInfo?.[column.value] ?? 0 : null;

    if (value === null) return null;

    if (typeof value === 'number') {
      return value.toFixed(2).replace('.', ',');
    }

    const numericValue = parseFloat(value);
    if (!isNaN(numericValue)) {
      return numericValue.toFixed(2).replace('.', ',');
    }

    return value;
  }

  statuses = [
    { label: 'Черновик', value: 0, id: 0 },
    { label: 'Проверка Механик', value: 1, id: 1 },
    { label: 'Проверка Директор', value: 2, id: 2 },
    { label: 'Отклонено Механик', value: 3, id: 3 },
    { label: 'Отклонено Директор', value: 4, id: 4 },
    { label: 'Подписано', value: 5, id: 5 },
    { label: 'Удалено', value: 6, id: 6 },
    { label: 'Проведено', value: 7, id: 7 }
  ];
  getStatusClass(value: number): string {
    switch (value) {
      case 0: return 'status-not-checked';
      case 1:
      case 2: return 'status-sent-for-check';
      case 3:
      case 4: return 'status-rejected';
      case 5: return 'status-approved';
      case 6: return 'status-deleted';
      case 7: return 'status-completed';
      default: return '';
    }
  }


  getStatusLabel(value: number): string {
    return this.statuses.find(status => status.value === value)?.label || 'Неизвестный статус';
  }



  onActionClick(actionName: string, product: any) {
    if (this.productService && typeof this.productService[actionName] === 'function') {
      this.productService[actionName](product);
    } else {
      console.error(`Method ${actionName} does not exist on ProductsService`);
    }
  }

  formatisNumber(value: any): string {
    const numericValue = typeof value === 'string'
      ? parseFloat(value.replace(',', '.'))
      : Number(value);

    if (isNaN(numericValue)) return '0';

    if (Number.isInteger(numericValue)) {
      return numericValue.toString();
    } else {
      const formatted = numericValue.toFixed(2);
      return formatted.endsWith('.00')
        ? formatted.replace('.00', '')
        : formatted.replace('.', ',');
    }
  }


  isEditInvoice: boolean = false;
  selectInvoiceId: string = '';

  onRowDblClick(event: MouseEvent, product: any, field: string) {

    if (field == 'docInvoice') {
      console.log('field', field)
      this.isEditInvoice = false;
      this.selectInvoiceId = product.docInvoiceId;
    }
  }

  dropdownVisible: { [key: string]: boolean } = {};

  toggleDropdown(productId: string) {
    Object.keys(this.dropdownVisible).forEach(id => {
      if (id !== productId) this.dropdownVisible[id] = false;
    });

    this.dropdownVisible[productId] = !this.dropdownVisible[productId];
  }

}

import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { JwtService } from '../../../../../services/jwt.service';
import { DirectorService } from '../director.service';
import { FormsModule } from '@angular/forms';

export interface Period {
  startDate: Date;
  endDate: Date;
  type: 'year' | 'quarter' | 'month';
  year: number;
  quarter?: number;
  month?: number;
}

@Component({
  selector: 'app-menu',
  imports: [CommonModule, FormsModule],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.scss'
})
export class MenuComponent implements OnInit {

  @Output() selectTab = new EventEmitter<any>();
  selectedName: string = '';
  items: any[] = [
    { code: '349143', name: 'Машины', access: '', managerDocType: 0, navigate: ['cars'] },
    // { code: '349143', name: 'Битум', access: '', managerDocType: 0, navigate: ['bitumen'] },
    // { code: '810632', name: 'Ячейки', access: '', managerDocType: 2, navigate: ['cells'] },
  ];

  private readonly savedPeriodStorageKey = 'directorAnalyticsSavedPeriod';
  private readonly periodSettingsStorageKey = 'directorAnalyticsSettings';
  showPeriodSettings = false;
  savePeriodsEnabled = true;
  savedPeriodDisplayMode: 'popup' | 'inline' = 'popup';
  showRestorePeriodModal = false;
  savedPeriodLabel = '';
  private savedPeriodToRestore?: {
    type: 'year' | 'quarter' | 'month';
    year: number;
    quarter?: number;
    month?: number;
  };

  constructor(private jwtService: JwtService, private directorService: DirectorService) {
    // По умолчанию выбран текущий календарный месяц.
    const now = new Date();
    this.selectedYear = now.getFullYear();
    this.selectedMonth = now.getMonth() + 1;
  }

  decodedRole: any[] = [];
  isVisible = true;

  toggleVisibility() {
    this.directorService.setSomeVariable(!this.isVisible);
  }


  ngOnInit(): void {
    this.generateYears();
    this.loadPeriodSettings();
    this.restoreSavedPeriodOrUseCurrentMonth();
    this.directorService.someVariable$.subscribe((value: any) => {
      this.isVisible = value
    })

    const decodedToken = this.jwtService.getDecodedToken();

    if (decodedToken && decodedToken.role) {
      if (Array.isArray(decodedToken.role)) {
        this.decodedRole = decodedToken.role;
      } else {
        console.error('Ошибка: role не массив!', decodedToken.role);
      }
    } else {
      console.error('Ошибка: Токен не содержит role!', decodedToken);
    }

  }

  hasAccess(access: string): boolean {
    return !access || this.decodedRole.includes(access);
  }

  select(item: any): void {
    this.selectedName = item.name;
    this.selectTab.emit(item);
  }

  @Output() periodChanged = new EventEmitter<Period>();

  // Доступные годы (например, последние 10 лет)
  years: number[] = [];

  // Данные для месяцев
  months = [
    { value: 1, label: 'Январь' },
    { value: 2, label: 'Февраль' },
    { value: 3, label: 'Март' },
    { value: 4, label: 'Апрель' },
    { value: 5, label: 'Май' },
    { value: 6, label: 'Июнь' },
    { value: 7, label: 'Июль' },
    { value: 8, label: 'Август' },
    { value: 9, label: 'Сентябрь' },
    { value: 10, label: 'Октябрь' },
    { value: 11, label: 'Ноябрь' },
    { value: 12, label: 'Декабрь' }
  ];

  // Данные для кварталов
  quarters = [
    { value: 1, label: '1 квартал (Янв-Мар)' },
    { value: 2, label: '2 квартал (Апр-Июн)' },
    { value: 3, label: '3 квартал (Июл-Сен)' },
    { value: 4, label: '4 квартал (Окт-Дек)' }
  ];

  // Текущие значения
  selectedYear: number;
  selectedPeriodType: 'year' | 'quarter' | 'month' = 'month';
  selectedQuarter?: number;
  selectedMonth?: number;

  // Текущий период
  currentPeriod?: Period;


  // Генерация списка лет (текущий год и 9 предыдущих)
  generateYears() {
    const currentYear = new Date().getFullYear();
    for (let i = 0; i < 10; i++) {
      this.years.push(currentYear - i);
    }
  }

  // Обработчики изменений
  onYearChange() {
    this.updatePeriod();
  }

  onPeriodTypeChange() {
    // Сбрасываем значения при смене типа периода
    if (this.selectedPeriodType !== 'quarter') {
      this.selectedQuarter = undefined;
    }
    if (this.selectedPeriodType !== 'month') {
      this.selectedMonth = undefined;
    }
    this.updatePeriod();
  }

  onQuarterChange() {
    this.updatePeriod();
  }

  onMonthChange() {
    this.updatePeriod();
  }

  /**
   * При повторном открытии аналитики предлагаем восстановить последний выбранный период.
   * Если пользователь отказывается, сохранённый период удаляется и используется текущий месяц.
   */
  /**
   * Если сохранённый период существует, показываем собственное модальное окно.
   * До выбора пользователя не применяем период, чтобы не запускать загрузку дважды.
   */
  private loadPeriodSettings(): void {
    try {
      const raw = localStorage.getItem(this.periodSettingsStorageKey);
      const settings = raw ? JSON.parse(raw) : {};
      this.savePeriodsEnabled = settings.savePeriodsEnabled !== false;
      this.savedPeriodDisplayMode = settings.savedPeriodDisplayMode === 'inline' ? 'inline' : 'popup';
    } catch (error) {
      console.warn('Не удалось прочитать настройки периода:', error);
      this.savePeriodsEnabled = true;
      this.savedPeriodDisplayMode = 'popup';
    }
  }

  private readSavedPeriod(): { type: 'year' | 'quarter' | 'month'; year: number; quarter?: number; month?: number } | null {
    const raw = localStorage.getItem(this.savedPeriodStorageKey);
    if (!raw) return null;

    try {
      const value = JSON.parse(raw);
      // Значения из HTML select могут сохраняться строками — приводим их к числам.
      const year = Number(value.year);
      const quarter = value.quarter == null ? undefined : Number(value.quarter);
      const month = value.month == null ? undefined : Number(value.month);
      const type = value.type;

      if (!['year', 'quarter', 'month'].includes(type) || !Number.isInteger(year) || year < 1) {
        throw new Error('Некорректный тип или год сохранённого периода');
      }
      if (type === 'quarter' && (!Number.isInteger(quarter) || quarter! < 1 || quarter! > 4)) {
        throw new Error('Некорректный квартал');
      }
      if (type === 'month' && (!Number.isInteger(month) || month! < 1 || month! > 12)) {
        throw new Error('Некорректный месяц');
      }

      return { type, year, quarter, month };
    } catch (error) {
      console.warn('Сохранённый период повреждён, удаляем его:', error);
      localStorage.removeItem(this.savedPeriodStorageKey);
      return null;
    }
  }

  private persistPeriodSettings(): void {
    localStorage.setItem(this.periodSettingsStorageKey, JSON.stringify({
      savePeriodsEnabled: this.savePeriodsEnabled,
      savedPeriodDisplayMode: this.savedPeriodDisplayMode
    }));
  }

  togglePeriodSettings(): void {
    this.showPeriodSettings = !this.showPeriodSettings;
  }

  onSavePeriodsToggle(enabled: boolean): void {
    this.savePeriodsEnabled = enabled;
    this.persistPeriodSettings();

    if (!enabled) {
      localStorage.removeItem(this.savedPeriodStorageKey);
      this.savedPeriodToRestore = undefined;
      this.showRestorePeriodModal = false;
    } else if (this.currentPeriod && !this.isCurrentCalendarMonth(this.currentPeriod)) {
      this.saveCurrentPeriod();
    }
  }

  onSavedPeriodDisplayModeChange(mode: 'popup' | 'inline'): void {
    this.savedPeriodDisplayMode = mode;
    this.persistPeriodSettings();

    if (mode === 'inline' && this.savePeriodsEnabled) {
      const saved = this.readSavedPeriod();
      if (saved && !this.isCurrentCalendarMonth(saved)) {
        this.applyPeriod(saved);
      } else {
        this.applyCurrentMonth();
      }
    }
  }

  private isCurrentCalendarMonth(period: { type: 'year' | 'quarter' | 'month'; year: number; quarter?: number; month?: number }): boolean {
    const now = new Date();
    return period.type === 'month' &&
      period.year === now.getFullYear() &&
      period.month === now.getMonth() + 1;
  }

  private restoreSavedPeriodOrUseCurrentMonth(): void {
    if (!this.savePeriodsEnabled) {
      localStorage.removeItem(this.savedPeriodStorageKey);
      this.applyCurrentMonth();
      return;
    }

    const saved = this.readSavedPeriod();
    if (!saved || this.isCurrentCalendarMonth(saved)) {
      this.applyCurrentMonth();
      return;
    }

    if (this.savedPeriodDisplayMode === 'inline') {
      // Автоматический режим: применяем сохранённые значения сразу при входе.
      this.applyPeriod(saved);
      return;
    }

    this.savedPeriodToRestore = saved;
    this.savedPeriodLabel = this.formatSavedPeriod(saved);
    this.showRestorePeriodModal = true;
  }

  private applyPeriod(period: { type: 'year' | 'quarter' | 'month'; year: number; quarter?: number; month?: number }): void {
    this.selectedPeriodType = period.type;
    this.selectedYear = period.year;
    this.selectedQuarter = period.quarter;
    this.selectedMonth = period.month;
    this.savedPeriodToRestore = undefined;
    this.showRestorePeriodModal = false;
    this.updatePeriod();
  }

  /** Восстановить период, сохранённый при предыдущем посещении. */
  restoreSavedPeriod(): void {
    const saved = this.savedPeriodToRestore;
    if (saved) this.applyPeriod(saved);
    else this.resetToCurrentMonth();
  }

  /** Удалить сохранение и перейти на текущий календарный месяц. */
  resetToCurrentMonth(): void {
    localStorage.removeItem(this.savedPeriodStorageKey);
    this.savedPeriodToRestore = undefined;
    this.showRestorePeriodModal = false;
    this.applyCurrentMonth();
  }

  private applyCurrentMonth(): void {
    const now = new Date();
    this.selectedPeriodType = 'month';
    this.selectedYear = now.getFullYear();
    this.selectedMonth = now.getMonth() + 1;
    this.selectedQuarter = undefined;
    this.updatePeriod();
  }

  private formatSavedPeriod(period: { type: 'year' | 'quarter' | 'month'; year: number; quarter?: number; month?: number }): string {
    if (period.type === 'year') return `год ${period.year}`;
    if (period.type === 'quarter') return `${period.quarter} квартал ${period.year}`;
    const monthName = this.months.find(month => month.value === period.month)?.label;
    return `${monthName || period.month} ${period.year}`;
  }

  private saveCurrentPeriod(): void {
    if (!this.savePeriodsEnabled || !this.currentPeriod) return;
    if (this.isCurrentCalendarMonth(this.currentPeriod)) {
      localStorage.removeItem(this.savedPeriodStorageKey);
      return;
    }
    localStorage.setItem(this.savedPeriodStorageKey, JSON.stringify({
      type: this.currentPeriod.type,
      year: this.currentPeriod.year,
      quarter: this.currentPeriod.quarter,
      month: this.currentPeriod.month
    }));
  }

  // Обновление периода на основе выбранных значений
  updatePeriod() {
    let startDate: Date;
    let endDate: Date;

    switch (this.selectedPeriodType) {
      case 'year':
        // Весь год
        startDate = new Date(this.selectedYear, 0, 1);
        endDate = new Date(this.selectedYear, 11, 31, 23, 59, 59, 999);
        break;

      case 'quarter':
        if (!this.selectedQuarter) {
          this.selectedQuarter = 1;
        }
        // Определяем квартал
        const quarterStartMonth = (this.selectedQuarter - 1) * 3;
        startDate = new Date(this.selectedYear, quarterStartMonth, 1);

        // Конец квартала - последний день последнего месяца квартала
        const quarterEndMonth = quarterStartMonth + 2;
        endDate = new Date(this.selectedYear, quarterEndMonth + 1, 0, 23, 59, 59, 999);
        break;

      case 'month':
        if (!this.selectedMonth) {
          this.selectedMonth = 1;
        }
        // Конкретный месяц
        startDate = new Date(this.selectedYear, this.selectedMonth - 1, 1);
        endDate = new Date(this.selectedYear, this.selectedMonth, 0, 23, 59, 59, 999);
        break;

      default:
        return;
    }

    // Создаем объект периода
    this.currentPeriod = {
      startDate,
      endDate,
      type: this.selectedPeriodType,
      year: this.selectedYear,
      quarter: this.selectedQuarter,
      month: this.selectedMonth
    };

    // Сохраняем только если пользователь включил эту настройку.
    if (this.savePeriodsEnabled) {
      this.saveCurrentPeriod();
    }

    // Эмитируем событие
    this.periodChanged.emit(this.currentPeriod);
  }

  // Вспомогательные методы для отображения
  getPeriodTypeLabel(): string {
    switch (this.selectedPeriodType) {
      case 'year': return 'Год';
      case 'quarter': return 'Квартал';
      case 'month': return 'Месяц';
      default: return '';
    }
  }

  getPeriodDisplayString(): string {
    if (!this.currentPeriod) return '';

    switch (this.currentPeriod.type) {
      case 'year':
        return `Год ${this.currentPeriod.year}`;

      case 'quarter':
        const quarterLabel = this.quarters.find(q => q.value === this.currentPeriod?.quarter)?.label;
        return `${quarterLabel} ${this.currentPeriod.year}`;

      case 'month':
        const monthLabel = this.months.find(m => m.value === this.currentPeriod?.month)?.label;
        return `${monthLabel} ${this.currentPeriod.year}`;

      default:
        return '';
    }
  }

  // Метод для получения текущего периода (может быть использован родительским компонентом)
  getPeriod(): Period | undefined {
    return this.currentPeriod;
  }

}

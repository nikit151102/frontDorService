import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReferenceBookComponent } from './reference-book/reference-book.component';
import { GeneralDocsComponent } from './month-tax-ratio/general-docs.component';

@Component({
  selector: 'app-reference',
  imports: [CommonModule, ReferenceBookComponent, GeneralDocsComponent],
  templateUrl: './reference.component.html',
  styleUrl: './reference.component.scss'
})
export class ReferenceComponent {

  selectReference: any;

  references: { id: string; label: string; command: () => void }[] = [
    { id: '030521', label: 'Пользователи', command: () => this.executeReference('030521') },
    { id: '2301356345', label: 'Должности', command: () => this.executeReference('2301356345') },
    { id: '495142', label: 'Назначение товара', command: () => this.executeReference('495142') },
    { id: '924684', label: 'Категории назначений товаров', command: () => this.executeReference('924684') },
    { id: '915825', label: 'Единицы измерения', command: () => this.executeReference('915825') },
    // { id: '925812', label: 'Склады', command: () => this.executeReference('925812') },
    // { id: '103825', label: 'Грузы', command: () => this.executeReference('103825') },
    // { id: '174208', label: 'Карьеры', command: () => this.executeReference('174208') },
    // { id: '592034', label: 'Хранилище', command: () => this.executeReference('592034') },
    { id: '193452', label: 'Водиители', command: () => this.executeReference('193452') },
    { id: '193232', label: 'Сотрудники', command: () => this.executeReference('193232') },
  ];

  selectedId!: string;

  constructor(private activatedRoute: ActivatedRoute,
    private router: Router) { }

  select(id: string) {
    this.selectedId = id;
    this.selectReference = id;
  }

  executeReference(type: string) {
    this.select(type)
  }

  ngOnInit(): void {
    this.select('030521');

  }
}

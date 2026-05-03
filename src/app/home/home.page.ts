import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonCheckbox,
  IonLabel,
  IonFab,
  IonFabButton,
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  AlertController,
  ActionSheetController,
} from '@ionic/angular/standalone';
import { TaskService } from '../services/task.service';
import { Task, Category } from '../models/todo.model';
import { BehaviorSubject, firstValueFrom, Observable } from 'rxjs';
import { ConfigService } from '../services/config.service';
import { addIcons } from 'ionicons';
import { trash, add, pencil } from 'ionicons/icons';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonCheckbox,
    IonLabel,
    IonFab,
    IonFabButton,
    IonIcon,
    IonSegment,
    IonSegmentButton,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    CommonModule,
    FormsModule,
  ],
})
export class HomePage implements OnInit {
  tasks$: Observable<Task[]>;
  categories$: Observable<Category[]>;
  showCategories: boolean = true;
  private selectedCategory = new BehaviorSubject<string | null>(null);

  constructor(
    private configService: ConfigService,
    private taskService: TaskService,
    private alertCtrl: AlertController,
    private actionSheetCtrl: ActionSheetController,
  ) {
    this.configService.showCategories$.subscribe((val) => {
      this.showCategories = val;
    });

    this.tasks$ = this.taskService.getFilteredTasks(
      this.selectedCategory.value,
    );
    this.categories$ = this.taskService.getCategories();

    addIcons({ trash, add, pencil });
  }

  ngOnInit() {}

  trackByFn(index: number, item: Task) {
    return item.id;
  }

  async presentAlertPrompt() {
    const alert = await this.alertCtrl.create({
      header: 'Nueva Tarea',
      inputs: [
        { name: 'title', type: 'text', placeholder: '¿Qué hay que hacer?' },
        {
          name: 'categoryName',
          type: 'text',
          placeholder: 'Categoría (opcional)',
        },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (data) => {
            this.taskService.addCategory(data.categoryName, 'danger');
            this.taskService.addTask(data.title, data.categoryName);
          },
        },
      ],
    });
    await alert.present();
  }

  async presentCategorySheet() {
    const categories = await firstValueFrom(this.taskService.getCategories());
    const buttons = categories.map((cat) => ({
      text: cat.name,
      icon: 'checkmark-circle-outline',
      handler: () => {
        this.editCategory(cat);
      },
    }));

    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Seleccionar Categoría',
      subHeader: 'Opciones de organización',
      buttons: [
        ...buttons,
        {
          text: 'Cancelar',
          role: 'cancel',
          icon: 'close',
        },
      ],
    });

    await actionSheet.present();
  }

  filterByCategory(event: any) {
    const val = event.detail.value;
    const categoryId = val === 'all' ? null : val;
    this.tasks$ = this.taskService.getFilteredTasks(categoryId);
  }

  removeTask(id: string) {
    this.taskService.deleteTask(id);
  }

  toggleComplete(task: Task) {
    this.taskService.updateTask(task);
  }

  getCategoryName(categoryId: string): string {
    return this.taskService.getCategoryName(categoryId);
  }

  async editCategory(category: Category) {
    const alert = await this.alertCtrl.create({
      header: 'Editar Categoria',
      inputs: [
        {
          name: 'title',
          type: 'text',
          value: category.name,
          placeholder: 'Nombre de la categoria',
        },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Actualizar',
          handler: (data) => {
            if (data.title) {
              const updatedCategory = { ...category, name: data.title };
              this.taskService.updateCategory(updatedCategory);
            }
          },
        },
      ],
    });
    await alert.present();
  }

  async editTask(task: Task) {
    const alert = await this.alertCtrl.create({
      header: 'Editar Tarea',
      inputs: [
        {
          name: 'title',
          type: 'text',
          value: task.title,
          placeholder: 'Nombre de la tarea',
        },
        {
          name: 'categoryName',
          type: 'text',
          value: this.getCategoryName(task.categoryId || ''),
          placeholder: 'Categoría (opcional)',
        },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Actualizar',
          handler: (data) => {
            if (data.title) {
              const lastCategory = task.categoryId;
              const updatedTask = { ...task, title: data.title };
              this.taskService.addCategory(data.categoryName, 'danger');
              this.taskService.updateTask(updatedTask, data.categoryName);
              this.taskService.validateAndRemoveCategory(lastCategory || '');
            }
          },
        },
      ],
    });
    await alert.present();
  }
}

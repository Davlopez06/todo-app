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
} from '@ionic/angular/standalone';
import { TaskService } from '../services/task.service';
import { Task, Category } from '../models/todo.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { ConfigService } from '../services/config.service';
import { addIcons } from 'ionicons';
import { trash, add } from 'ionicons/icons';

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
  ) {
    // this.configService.showCategories$.subscribe((val) => {
    //   this.showCategories = val;
    // });

    this.tasks$ = this.taskService.getFilteredTasks(
      this.selectedCategory.value,
    );
    this.categories$ = this.taskService.getCategories();

    this.categories$.subscribe((categories) => {
      if (categories && categories.length > 0) {
        this.showCategories = true;
      }
    });

    addIcons({ trash, add });
    console.log(this.showCategories, this.categories$,this.tasks$);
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
}

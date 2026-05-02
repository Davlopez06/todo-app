import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Para *ngIf y *ngFor
import { FormsModule } from '@angular/forms'; // Para [(ngModel)]
import { IonicModule, AlertController } from '@ionic/angular'; // <--- ESTO ARREGLA LOS ERRORES DEL HTML
import { TaskService } from '../services/task.service';
import { Task, Category } from '../models/todo.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { ConfigService } from '../services/config.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule],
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
    this.configService.showCategories$.subscribe((val) => {
      this.showCategories = val;
    });

    this.tasks$ = this.taskService.getFilteredTasks(
      this.selectedCategory.value,
    );
    this.categories$ = this.taskService.getCategories();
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
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (data) => this.taskService.addTask(data.title),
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

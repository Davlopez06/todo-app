import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Task, Category } from '../models/todo.model';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private _storage: Storage | null = null;

  private _tasks = new BehaviorSubject<Task[]>([]);
  private _categories = new BehaviorSubject<Category[]>([]);

  constructor(private storage: Storage) {
    this.init();
  }

  async init() {
    const storage = await this.storage.create();
    this._storage = storage;
    this.loadData();

    if (this._categories.value.length === 0) {
      await this.addCategory('Trabajo', 'danger');
      await this.addCategory('Personal', 'success');
    }
  }

  private async loadData() {
    const savedTasks = (await this._storage?.get('tasks')) || [];
    const savedCategories = (await this._storage?.get('categories')) || [];
    this._tasks.next(savedTasks);
    this._categories.next(savedCategories);
  }

  async addTask(title: string, categoryId?: string) {
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      completed: false,
      categoryId,
      createdAt: new Date(),
    };

    const currentTasks = [...this._tasks.value, newTask];
    this._tasks.next(currentTasks);
    await this._storage?.set('tasks', currentTasks);
  }

  async deleteTask(id: string) {
    const filteredTasks = this._tasks.value.filter((t) => t.id !== id);
    this._tasks.next(filteredTasks);
    await this._storage?.set('tasks', filteredTasks);
  }

  getFilteredTasks(categoryId: string | null): Observable<Task[]> {
    return this._tasks.asObservable().pipe(
      map((tasks) => {
        if (!categoryId) return tasks;
        return tasks.filter((t) => t.categoryId === categoryId);
      }),
    );
  }

  getCategories(): Observable<Category[]> {
    return this._categories.asObservable();
  }

  async addCategory(name: string, color: string) {
    const newCat: Category = {
      id: Date.now().toString(),
      name,
      color,
    };
    const currentCats = [...this._categories.value, newCat];
    this._categories.next(currentCats);
    await this._storage?.set('categories', currentCats);
  }

  async updateTask(updatedTask: Task) {
    const tasks = this._tasks.value.map((t) =>
      t.id === updatedTask.id ? updatedTask : t,
    );

    this._tasks.next(tasks);

    await this._storage?.set('tasks', tasks);
  }

  getCategoryName(id: string): string {
    const categories = this._categories.value;
    const category = categories.find((c) => c.id === id);
    return category ? category.name : 'Sin categoría';
  }
}

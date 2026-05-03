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
  }

  private async loadData() {
    const savedTasks = (await this._storage?.get('tasks')) || [];
    const savedCategories = (await this._storage?.get('categories')) || [];
    this._tasks.next(savedTasks);
    this._categories.next(savedCategories);
  }

  async addTask(title: string, categoryName?: string) {
    const currentCats = this._categories.value;

    const normalizedNewName = categoryName?.trim().toLowerCase();

    const exists = currentCats.find(
      (cat) => cat.name.trim().toLowerCase() === normalizedNewName,
    );

    const categoryId = exists?.id || undefined;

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

  async deleteTask(taskId: string) {
    const currentTasks = this._tasks.value;
    const taskToDelete = currentTasks.find((t) => t.id === taskId);

    if (!taskToDelete) return;

    const categoryIdToCheck = taskToDelete.categoryId;

    const updatedTasks = currentTasks.filter((t) => t.id !== taskId);
    this._tasks.next(updatedTasks);
    await this._storage?.set('tasks', updatedTasks);

    if (categoryIdToCheck) {
      const isCategoryStillUsed = updatedTasks.some(
        (t) => t.categoryId === categoryIdToCheck,
      );

      if (!isCategoryStillUsed) {
        await this.removeCategory(categoryIdToCheck);
      }
    }
  }

  private async removeCategory(categoryId: string) {
    const currentCats = this._categories.value;
    const updatedCats = currentCats.filter((c) => c.id !== categoryId);

    this._categories.next(updatedCats);
    await this._storage?.set('categories', updatedCats);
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
    if (!name) return;

    const currentCats = this._categories.value;

    const normalizedNewName = name.trim().toLowerCase();

    const exists = currentCats.some(
      (cat) => cat.name.trim().toLowerCase() === normalizedNewName,
    );

    if (exists) {
      return;
    }

    const newCat: Category = {
      id: Date.now().toString(),
      name: name.trim(),
      color,
    };

    const updatedCats = [...currentCats, newCat];

    this._categories.next(updatedCats);
    await this._storage?.set('categories', updatedCats);
  }

  async updateTask(updatedTask: Task, categoryName?: string) {
    const currentCats = this._categories.value;

    const normalizedNewName = categoryName?.trim().toLowerCase();

    const exists = currentCats.find(
      (cat) => cat.name.trim().toLowerCase() === normalizedNewName,
    );

    const categoryId = exists?.id || undefined;

    const tasks = this._tasks.value.map((t) =>
      t.id === updatedTask.id
        ? {
            ...updatedTask,
            categoryId: categoryId ? categoryId : updatedTask.categoryId,
          }
        : t,
    );

    this._tasks.next(tasks);

    await this._storage?.set('tasks', tasks);
  }

  getCategoryName(id: string): string {
    const categories = this._categories.value;
    const category = categories.find((c) => c.id === id);
    return category ? category.name : 'Sin categoría';
  }

  async validateAndRemoveCategory(categoryId: string) {
    const isNotEmpty = this._tasks.value.some(
      (task) => task.categoryId === categoryId,
    );

    if (isNotEmpty) return;

    const currentCats = this._categories.value;
    const updatedCats = currentCats.filter((c) => c.id !== categoryId);

    this._categories.next(updatedCats);
    await this._storage?.set('categories', updatedCats);
  }

  async updateCategory(updatedCategory: Category) {
    const categories = this._categories.value.map((t) =>
      t.id === updatedCategory.id ? updatedCategory : t,
    );

    this._categories.next(categories);

    await this._storage?.set('categories', categories);
  }
}

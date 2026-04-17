import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ApiService } from '../api.service';
import { CommentModel } from '../models/comment.model';

type SortOrder = 'desc' | 'asc';

@Component({
  selector: 'app-comentarios',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './comentarios.component.html',
  styleUrl: './comentarios.component.css'
})
export class ComentariosComponent implements OnInit, OnDestroy {
  allComments: CommentModel[] = [];
  filteredComments: CommentModel[] = [];
  isLoading = false;
  isSaving = false;
  successMessage = '';
  errorMessage = '';

  searchTerm = '';
  sortOrder: SortOrder = 'desc';
  currentPage = 1;
  pageSize = 8;
  private successMessageTimeout: ReturnType<typeof setTimeout> | null = null;

  readonly form;

  constructor(
    private readonly apiService: ApiService,
    private readonly formBuilder: FormBuilder
  ) {
    this.form = this.formBuilder.nonNullable.group({
      name: ['', [Validators.required, Validators.maxLength(80)]],
      comment: ['', [Validators.required, Validators.maxLength(500)]]
    });
  }

  ngOnInit(): void {
    this.form.valueChanges.subscribe(() => {
      if (this.errorMessage === 'Completa el nombre y el comentario.') {
        this.errorMessage = '';
      }
    });
    this.loadComments();
  }

  ngOnDestroy(): void {
    if (this.successMessageTimeout) {
      clearTimeout(this.successMessageTimeout);
    }
  }

  get commentsCount(): number {
    return this.filteredComments.length;
  }

  get totalComments(): number {
    return this.allComments.length;
  }

  get canSubmit(): boolean {
    return !this.isSaving && this.form.valid;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredComments.length / this.pageSize));
  }

  get paginatedComments(): CommentModel[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredComments.slice(start, start + this.pageSize);
  }

  get pageStart(): number {
    if (!this.filteredComments.length) {
      return 0;
    }
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get pageEnd(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredComments.length);
  }

  get canGoPrev(): boolean {
    return this.currentPage > 1;
  }

  get canGoNext(): boolean {
    return this.currentPage < this.totalPages;
  }

  loadComments(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.apiService.getComments().subscribe({
      next: (comments) => {
        this.allComments = comments.map((comment, index) => {
          const timestamp = this.buildTimestamp(comment, index);

          return {
            ...comment,
            timestamp,
            createdAt: this.formatDateTime(timestamp)
          };
        });
        this.applyFiltersAndSort();
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'No se pudieron cargar los comentarios.';
        this.isLoading = false;
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm = value.toLowerCase();
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  onSortChange(value: string): void {
    this.sortOrder = value as SortOrder;
    this.currentPage = 1;
    this.applyFiltersAndSort();
  }

  private formatDateTime(timestamp: number): string {
    return new Date(timestamp).toLocaleString('es-MX', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  private showTemporarySuccessMessage(message: string): void {
    this.successMessage = message;

    if (this.successMessageTimeout) {
      clearTimeout(this.successMessageTimeout);
    }

    this.successMessageTimeout = setTimeout(() => {
      this.successMessage = '';
      this.successMessageTimeout = null;
    }, 3000);
  }

  private buildTimestamp(comment: CommentModel, index: number): number {
    if (comment.createdAt) {
      const parsed = new Date(comment.createdAt).getTime();
      if (!Number.isNaN(parsed)) {
        return parsed;
      }
    }

    const now = Date.now();
    const daysAgo = index % 45;
    const hoursAgo = index % 24;
    return now - daysAgo * 24 * 60 * 60 * 1000 - hoursAgo * 60 * 60 * 1000;
  }

  private applyFiltersAndSort(): void {
    let filtered = [...this.allComments];

    if (this.searchTerm) {
      filtered = filtered.filter((comment) =>
        comment.name.toLowerCase().includes(this.searchTerm) ||
        comment.body.toLowerCase().includes(this.searchTerm)
      );
    }

    filtered.sort((a, b) => {
      const timestampA = a.timestamp ?? 0;
      const timestampB = b.timestamp ?? 0;
      return this.sortOrder === 'desc'
        ? timestampB - timestampA
        : timestampA - timestampB;
    });

    this.filteredComments = filtered;
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }
  }

  goToPrevPage(): void {
    if (this.canGoPrev) {
      this.currentPage -= 1;
    }
  }

  goToNextPage(): void {
    if (this.canGoNext) {
      this.currentPage += 1;
    }
  }

  submitComment(): void {
    if (this.isSaving) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorMessage = 'Completa el nombre y el comentario.';
      this.successMessage = '';
      return;
    }

    const { name: rawName, comment: rawComment } = this.form.getRawValue();
    const name = rawName.trim();
    const comment = rawComment.trim();

    if (!name || !comment) {
      this.form.markAllAsTouched();
      this.errorMessage = 'Completa el nombre y el comentario.';
      this.successMessage = '';
      return;
    }

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.apiService.createComment({ name, comment }).subscribe({
      next: (createdComment) => {
        const now = Date.now();
        const simulatedComment: CommentModel = {
          ...createdComment,
          id: createdComment.id ?? now,
          name,
          body: comment,
          timestamp: now,
          createdAt: this.formatDateTime(now)
        };

        this.allComments = [simulatedComment, ...this.allComments];
        this.applyFiltersAndSort();
        this.showTemporarySuccessMessage('Comentario registrado correctamente.');
        this.form.reset({
          name: '',
          comment: ''
        });
        this.form.markAsPristine();
        this.form.markAsUntouched();
        this.isSaving = false;
      },
      error: () => {
        this.errorMessage = 'No se pudo registrar el comentario.';
        this.isSaving = false;
      }
    });
  }
}


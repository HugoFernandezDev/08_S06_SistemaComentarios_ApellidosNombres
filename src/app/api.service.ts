import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CommentModel, CreateCommentPayload } from './models/comment.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly apiUrl = 'https://jsonplaceholder.typicode.com/comments';

  constructor(private readonly http: HttpClient) {}

  getComments(): Observable<CommentModel[]> {
    return this.http.get<CommentModel[]>(this.apiUrl);
  }

  createComment(payload: CreateCommentPayload): Observable<CommentModel> {
    return this.http.post<CommentModel>(this.apiUrl, {
      name: payload.name,
      body: payload.comment,
      email: 'usuario@demo.local'
    });
  }
}

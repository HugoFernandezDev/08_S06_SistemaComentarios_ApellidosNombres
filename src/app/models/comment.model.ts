export interface CommentModel {
  id: number;
  name: string;
  body: string;
  email?: string;
  createdAt?: string;
  timestamp?: number;
}

export interface CreateCommentPayload {
  name: string;
  comment: string;
}

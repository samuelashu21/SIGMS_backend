
export type DocumentCategory =
  | 'STUDENT'
  | 'ADMISSION'
  | 'TEACHER'
  | 'REPORT';

export type DocumentAction =
  | 'VIEW'
  | 'UPLOAD'
  | 'UPDATE'
  | 'ARCHIVE'
  | 'DELETE'
  | 'DOWNLOAD';

export interface DocumentAccessContext {
  schoolId: string;
  userId: string;
  role: string;
  category: DocumentCategory;
  action: DocumentAction;
  resourceId?: string;
}

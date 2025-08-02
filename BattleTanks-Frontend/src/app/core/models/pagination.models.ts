export interface PaginatedResponse<T> {
    items: T[];
    currenPage: number;
    pageSize: number;
    totalPages: number;
    totalCount: number;
}

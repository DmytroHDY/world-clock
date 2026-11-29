export type CityCategory = "europe" | "america" | "asia" | "oceania";

export interface City {
    id: string;
    name: string;
    country: string;
    timezone: string;
    category: CityCategory;
    description: string;
}

export type CityInput = Omit<City, "id">;

export type CitySortField = "name" | "country" | "timezone";

export type SortOrder = "asc" | "desc";

export interface CityListQuery {
    page: number;
    limit: number;
    search: string;
    category: CityCategory | "all";
    sort: CitySortField;
    order: SortOrder;
}

export interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface PaginatedResponse<T> {
    data: T[];
    pagination: Pagination;
}

export interface FieldError {
    field: string;
    message: string;
}

export interface ApiErrorResponse {
    error: {
        code: string;
        message: string;
        details: FieldError[];
    };
}

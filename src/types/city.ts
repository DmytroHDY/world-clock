export type CityCategory = "europe" | "america" | "asia" | "oceania";

export interface City {
    id: string;
    name: string;
    country: string;
    timezone: string;
    category: CityCategory;
    description: string;
}

export type CategoryDirectory = Record<CityCategory, string>;

export const categoryNames: CategoryDirectory = {
    europe: "Європа",
    america: "Америка",
    asia: "Азія",
    oceania: "Океанія",
};

export type RegionFilter = CityCategory | "all";

export type Theme = "light" | "dark";

export type LoadingState<T> =
    | { status: "loading" }
    | { status: "success"; data: T }
    | { status: "error"; message: string };

export type CityFormData = Omit<City, "id">;

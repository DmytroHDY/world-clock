import { categoryNames, type RegionFilter } from "../types/city";
import { isCityCategory } from "../utils/validation";

interface CityFiltersProps {
    search: string;
    region: RegionFilter;
    onSearchChange: (value: string) => void;
    onRegionChange: (value: RegionFilter) => void;
}

export default function CityFilters({
    search,
    region,
    onSearchChange,
    onRegionChange,
}: CityFiltersProps) {
    return (
        <div className="cities-controls">
            <div className="cities-search">
                <label htmlFor="city-search">Пошук міста</label>

                <input
                    id="city-search"
                    type="search"
                    value={search}
                    placeholder="Назва, країна або часовий пояс..."
                    autoComplete="off"
                    onChange={(event) => {
                        onSearchChange(event.target.value);
                    }}
                />
            </div>

            <div className="cities-filter">
                <label htmlFor="continent-filter">Регіон</label>

                <select
                    id="continent-filter"
                    value={region}
                    onChange={(event) => {
                        const value = event.target.value;

                        onRegionChange(isCityCategory(value) ? value : "all");
                    }}
                >
                    <option value="all">Усі регіони</option>

                    {Object.entries(categoryNames).map(([key, name]) => (
                        <option key={key} value={key}>
                            {name}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}

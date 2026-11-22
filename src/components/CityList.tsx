import type { City } from "../types/city";
import CityCard from "./CityCard";

interface CityListProps {
    cities: City[];
    now: Date;
    onSelect: (city: City) => void;
}

export default function CityList({ cities, now, onSelect }: CityListProps) {
    if (cities.length === 0) {
        return <p>Міст за заданими критеріями не знайдено.</p>;
    }

    return (
        <div className="city-grid">
            {cities.map((city) => (
                <CityCard key={city.id} city={city} now={now} onSelect={onSelect} />
            ))}
        </div>
    );
}

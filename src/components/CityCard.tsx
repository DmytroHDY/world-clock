import { categoryNames, type City } from "../types/city";
import { formatTime } from "../hooks/useClock";

interface CityCardProps {
    city: City;
    now: Date;
    onSelect: (city: City) => void;
}

export default function CityCard({ city, now, onSelect }: CityCardProps) {
    return (
        <button className="city-card" type="button" onClick={() => onSelect(city)}>
            <span className="city-card__name">{city.name}</span>

            <span className="city-card__country">{city.country}</span>

            <span className="city-card__continent">{categoryNames[city.category]}</span>

            <span className="city-card__time-label">Місцевий час</span>

            <time className="city-card__time" dateTime={now.toISOString()}>
                {formatTime(now, city.timezone)}
            </time>
        </button>
    );
}

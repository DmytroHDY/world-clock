import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";

import { categoryNames, type City } from "../types/city";
import { formatTime, formatDate } from "../hooks/useClock";

interface CityModalProps {
    city: City;
    now: Date;
    onClose: () => void;
}

export default function CityModal({ city, now, onClose }: CityModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) {
            return;
        }

        dialog.showModal();

        return () => {
            if (dialog.open) {
                dialog.close();
            }
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className="city-dialog"
            aria-labelledby="city-dialog-title"
            aria-describedby="city-dialog-description"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div className="city-dialog__header">
                <div>
                    <p className="city-dialog__eyebrow">{city.country}</p>

                    <h2 id="city-dialog-title">{city.name}</h2>
                </div>

                <button
                    className="city-dialog__close"
                    type="button"
                    aria-label="Закрити інформацію про місто"
                    onClick={onClose}
                >
                    &times;
                </button>
            </div>

            <p className="city-dialog__continent">{categoryNames[city.category]}</p>

            <div className="city-dialog__time">
                <span className="city-dialog__time-label">Місцевий час</span>

                <time dateTime={now.toISOString()}>{formatTime(now, city.timezone)}</time>

                <span>{formatDate(now, city.timezone)}</span>
            </div>

            <p className="city-dialog__timezone">
                Часовий пояс: <code>{city.timezone}</code>
            </p>

            <p id="city-dialog-description">{city.description}</p>

            <Link className="primary-button" to={`/cities/${city.id}`} onClick={onClose}>
                Детальніше про місто
            </Link>
        </dialog>
    );
}

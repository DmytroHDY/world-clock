import { useEffect, useState } from "react";

export function useClock(): Date {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        const timer = window.setInterval(() => {
            setNow(new Date());
        }, 1000);

        return () => {
            window.clearInterval(timer);
        };
    }, []);

    return now;
}

export function formatTime(now: Date, timezone: string): string {
    return new Intl.DateTimeFormat("uk-UA", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    }).format(now);
}

export function formatDate(now: Date, timezone: string): string {
    return new Intl.DateTimeFormat("uk-UA", {
        timeZone: timezone,
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(now);
}

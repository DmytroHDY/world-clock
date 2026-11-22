import { formatTime, formatDate } from "../hooks/useClock";

interface ClockProps {
    timezone: string;
    now: Date;
}

export default function Clock({ timezone, now }: ClockProps) {
    return (
        <>
            <div className="clock" aria-label="Поточний час">
                <time dateTime={now.toISOString()}>{formatTime(now, timezone)}</time>
            </div>

            <p className="date">{formatDate(now, timezone)}</p>
        </>
    );
}

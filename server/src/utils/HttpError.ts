import type { FieldError } from "../types/city.js";

export class HttpError extends Error {
    constructor(
        public readonly status: number,
        public readonly code: string,
        message: string,
        public readonly details: FieldError[] = [],
    ) {
        super(message);

        this.name = "HttpError";
    }
}

import app from "./app.js";

import { config } from "./config/env.js";

app.listen(config.port, "0.0.0.0", () => {
    console.log(`World Clock API is running on port ${config.port}`);

    console.log(`http://localhost:${config.port}/api/v1/cities`);
});

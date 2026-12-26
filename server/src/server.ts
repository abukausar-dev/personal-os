import { env } from "./config/env.js";
import app from "./app.js";
import { connectDB } from "./config/db.js";


export async function startServer(): Promise<void> {
    await connectDB();

    app.listen(env.PORT, () => {
        console.log(`Server is running on http://localhost: ${env.PORT}`);
    })
}

startServer();
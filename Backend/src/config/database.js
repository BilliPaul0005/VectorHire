const mongoose = require("mongoose")



async function connectToDB() {

    try {
        const databaseUrl = process.env.DATABASE_URL || process.env.MONGO_URI

        if (!databaseUrl) {
            throw new Error("Missing DATABASE_URL in environment variables")
        }

        if (!databaseUrl.startsWith("mongodb://") && !databaseUrl.startsWith("mongodb+srv://")) {
            throw new Error("Invalid DATABASE_URL. This backend uses MongoDB with Mongoose, so DATABASE_URL must start with mongodb:// or mongodb+srv://")
        }

        await mongoose.connect(databaseUrl)

        console.log("Connected to Database")
    }
    catch (err) {
        console.log(err)
    }
}

module.exports = connectToDB
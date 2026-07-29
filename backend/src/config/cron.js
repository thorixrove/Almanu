import cron from "cron"
import e from "express"
import https from "https"

const job = new cron.CronJob("*/14 * * * *", function () {
    https
    .get(process.env.API_URL, (res) => {
        if (res.statusCode === 200) console.log("GET request berhasil dikirim")
            else console.log("GET request gagal", res.statusCode)
    })
    .on("error", (e) => console.error("Error ketika mengirim request", e))
})

export default job
import express from 'express';
import Redis from 'ioredis';

const app = express();
app.use(express.json());
const redis = new Redis("redis://localhost:6379"  || process.env.REDIS_URL);

const  Queue_key="queue:email";

app.post("/email",async (req, res) => {
    const job={
        to:req.body.to,
        subject:req.body.subject,
        body:req.body.body,
        created_at: new Date().toISOString()
    };
    await redis.lpush(Queue_key, JSON.stringify(job));
    res.json({ message: "Email job added to the queue successfully." });
});

app.get("/email/process-one", async (req, res) => {
    const rawJob=await redis.rpop(Queue_key);
    if(!rawJob){
        return res.json({ message: "No email jobs in the queue." });
    }
    const job=JSON.parse(rawJob);
    res.json({ job });
});

app.listen(3000, () => {
    console.log("Server is running on port http://localhost:3000");
});
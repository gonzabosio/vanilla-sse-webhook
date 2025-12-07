import express from 'express'
import cors from 'cors'

const app = express()
const port = 3001
app.use(cors({
    origin: 'http://localhost:5173'
}))
app.use(express.json())

// in-memory clients (in production real pub/sub)
const clients = new Map() // key: user_id, value: array of response objects

// register SSE connection
app.get("/sse/:user_id", (req, res) => {
    const userId = req.params.user_id

    // Set SSE headers
    res.setHeader("Content-Type", "text/event-stream")
    res.setHeader("Cache-Control", "no-cache")
    res.setHeader("Connection", "keep-alive")

    // initial message
    res.write(`event: connected\n`)
    res.write(`data: "connected to SSE"\n\n`)

    // store client
    if (!clients.has(userId)) clients.set(userId, [])
    clients.get(userId).push(res)
    console.log(`SSE connected: user ${userId}`)

    // remove client on close
    req.on("close", () => {
        console.log(`SSE closed for user ${userId}`)
        clients.set(userId, clients.get(userId).filter((conn) => conn !== res))
    })
})

// send event to a specific user
app.post("/notify/:user_id", (req, res) => {
    const userId = req.params.user_id
    const { message } = req.body

    // user clients = user tabs/devices/conns
    const userClients = clients.get(userId)
    if (!userClients || userClients.length === 0) {
        return res.status(404).json({ error: "No SSE clients for this user" })
    }
    for (const client of userClients) {
        client.write(`event: message\n`)
        client.write(`data: ${JSON.stringify({ message })}\n\n`)
    }
    console.log(`Sent SSE to user ${userId}: ${message}`)
    res.json({ success: true })
})

app.listen(port, () => {
    console.log('server listening on port:', port)
})
import express from 'express';
import cors from 'cors';

const app = express()
app.use(express.json())
app.use(cors())

const coders = [{
    id: 1,
    name: 'Erick',
    email: 'erick@riwi.io',
}]

app.get('/coders', (request, response)=>{
    try {
        response.status(200).json({
            ok: true,
            data: coders
        })
    } catch (error) {
        
    }
})

export default app;
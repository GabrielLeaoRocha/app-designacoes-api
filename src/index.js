import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
	res.send('Server is running 🚀');
});

const PORT = process.env.PORT || 3333;
app.listen(PORT, () => console.log(`Server running at port ${PORT}`));

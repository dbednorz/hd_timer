// server.ts, in the project root
import connect from 'connect';
import sirv from 'sirv';
import { addRoutes } from './src/db/plugin.ts';

const app = connect();
addRoutes(app); // /api/... -> your existing code
app.use(sirv('dist')); // everything else -> the built app
app.listen(3000, 'localhost', () => {
  console.log('HD Timer: http://localhost:3000');
});

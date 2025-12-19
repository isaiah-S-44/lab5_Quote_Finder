import 'dotenv/config'; // Load environment variables first
import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

app.set('view engine', 'ejs');
app.use(express.static('public'));

//for Express to get values using POST method
app.use(express.urlencoded({extended:true}));

//setting up database connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10,
    waitForConnections: true
});

//routes
app.get('/', async (req, res) => {
  // authors
  let sqlAuthors = `SELECT authorId, firstName, lastName
                    FROM q_authors
                    ORDER BY lastName`;
  const [authors] = await pool.query(sqlAuthors);

  // categories
  let sqlCategories = `SELECT DISTINCT category
                       FROM q_quotes
                       ORDER BY category`;
  const [categories] = await pool.query(sqlCategories);

  res.render("index", { authors, categories });
});



app.get('/searchByKeyword', async (req, res) => {
    let userKeyword = req.query.keyword;
    // console.log("User keyword:", userKeyword);
    let sql = `SELECT quote, authorId, firstName, lastName
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE quote LIKE ?`;
    let sqlParams = [`%${userKeyword}%`];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", {"quotes": rows});
});

app.get('/searchByAuthor', async (req, res) => {
    let userAuthorId = req.query.authorId;
    let sql = `SELECT authorId, firstName, lastName, quote
                FROM q_quotes
                NATURAL JOIN q_authors
                WHERE authorId = ?`;
    let sqlParams = [userAuthorId];
    const [rows] = await pool.query(sql, sqlParams);
    res.render("results", {"quotes": rows});
});

app.get('/searchByCategory', async (req, res) => {
  let userCategory = req.query.category;

  let sql = `SELECT quote, authorId, firstName, lastName, category, likes
             FROM q_quotes
             NATURAL JOIN q_authors
             WHERE category = ?`;

  const [rows] = await pool.query(sql, [userCategory]);
  res.render("results", { quotes: rows });
});

app.get('/searchByLikes', async (req, res) => {
  let min = Number.parseInt(req.query.minLikes, 10);
  let max = Number.parseInt(req.query.maxLikes, 10);

  // defaults if blank or not a number
  if (Number.isNaN(min)) min = 0;
  if (Number.isNaN(max)) max = 2147483647; // big number fallback

  // if user swaps them accidentally
  if (min > max) [min, max] = [max, min];

  let sql = `SELECT quote, authorId, firstName, lastName, category, likes
             FROM q_quotes
             NATURAL JOIN q_authors
             WHERE likes BETWEEN ? AND ?
             ORDER BY likes DESC`;

  const [rows] = await pool.query(sql, [min, max]);
  res.render("results", { quotes: rows });
});

app.get('/api/author/:id', async (req, res) => {
    let authorId = req.params.id;
    let sql = `SELECT *
               FROM q_authors
               WHERE authorId = ?`;
    const [rows] = await pool.query(sql, [authorId]);
    res.send(rows);
});

app.get("/dbTest", async(req, res) => {
   try {
        let sql = "SELECT * FROM q_authors";
        const [rows] = await pool.query(sql);
        res.send(rows);
    } catch (err) {
        console.error("Database error:", err);
        res.status(500).send("Database error");
    }
});//dbTest

app.listen(3000, ()=>{
    console.log("Express server running")
})
const express = require('express');
const fs = require('fs');
const fetch = require('node-fetch'); 
const app = express();

app.use(express.json()); 

// 1. 
app.get('/error', (req, res) => {
  try {
    throw new Error('Тестовое исключение');
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Internal Server Error');
  }
});

// 2.
app.post('/parse-json', (req, res) => {
  try {
    const data = JSON.parse(JSON.stringify(req.body)); 
    res.json({ message: 'JSON успешно разобран', data });
  } catch (err) {
    res.status(400).send('Неверный JSON: ' + err.message);
  }
});

// 3.
app.get('/user', (req, res) => {
  try {
    const name = req.query.name;
    if (!name || name.trim() === '') {
      throw new Error('Имя обязательно');
    }
    res.send(`Привет, ${name}`);
  } catch (err) {
    res.status(400).send(err.message);
  }
});

// 4.
app.get('/fetch', async (req, res) => {
  try {
    const response = await fetch('https://jsonplaceholder.typicode.com/posts/1');
    if (!response.ok) throw new Error('Ошибка сети или ответа');
    const data = await response.json();
    res.json(data);
  } catch (err) {
    res.status(503).send('Сервис недоступен: ' + err.message);
  }
});

// 5.
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Что-то пошло не так!');
});

// 6.
app.post('/error-log', (req, res) => {
  try {
    throw new Error('Пример ошибки для логирования');
  } catch (err) {
    const logMessage = `[${new Date().toISOString()}] Сообщение ошибки: ${err.message}\n`;
    fs.appendFile('errors.log', logMessage, (fsErr) => {
      if (fsErr) console.error('Ошибка при записи файла', fsErr);
    });
    res.status(500).send('Ошибка записана в лог');
  }
});

// 7.
app.get('/divide', (req, res) => {
  try {
    const a = Number(req.query.a);
    const b = Number(req.query.b);
    if (b === 0) throw new Error('Деление на ноль');
    res.send(`Результат: ${a / b}`);
  } catch (err) {
    if (err.message === 'Деление на ноль') {
      res.status(400).send(err.message);
    } else {
      res.status(500).send('Ошибка сервера');
    }
  }
});

// 8.
app.get('/data', (req, res, next) => {
  try {
    throw new Error('Ошибка в /data');
  } catch (err) {
    next(err); 
  }
});

// 9.
app.get('/read-file', (req, res) => {
  try {
    const data = fs.readFileSync('data.txt', 'utf-8');
    res.send(data);
  } catch (err) {
    if (err.code === 'ENOENT') {
      res.status(404).send('Файл не найден');
    } else {
      res.status(500).send('Ошибка чтения файла');
    }
  }
});

// 10.
app.post('/process', (req, res) => {
  try {
    const data = req.body;
    if (!data.email) throw new Error('Поле email обязательно');
    fs.writeFileSync('output.json', JSON.stringify(data));
    res.send('Данные сохранены');
  } catch (err) {
    console.error(err);
    res.status(422).send('Ошибка обработки данных: ' + err.message);
  }
});
app.listen(3000, () => console.log('Сервер запущен на порту 3000'));
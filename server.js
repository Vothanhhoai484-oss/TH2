const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

const DATA_FILE = path.join(__dirname, 'data', 'courses.json');

app.use(cors());
app.use(express.json());

function readCourses() {
    try {
        return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch (error) {
        return [];
    }
}

function saveCourses(courses) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(courses, null, 2), 'utf8');
}

function validateCourse(data) {
    return (
        data &&
        typeof data.name === 'string' &&
        data.name.trim() !== '' &&
        typeof data.teacher === 'string' &&
        data.teacher.trim() !== '' &&
        typeof data.duration === 'string' &&
        data.duration.trim() !== '' &&
        data.price !== '' &&
        data.price !== undefined &&
        Number.isFinite(Number(data.price)) &&
        Number(data.price) >= 0
    );
}

app.get('/', (req, res) => {
    res.json({ message: 'HE THONG QUAN LY KHOA HOC DANG HOAT DONG' });
});

// Lấy danh sách và tìm kiếm khóa học
app.get('/api/courses', (req, res) => {
    const courses = readCourses();
    const keyword = String(req.query.search || '').toLowerCase().trim();

    const result = courses.filter(course =>
        course.name.toLowerCase().includes(keyword) ||
        course.teacher.toLowerCase().includes(keyword)
    );

    res.json(result);
});

// Lấy chi tiết một khóa học
app.get('/api/courses/:id', (req, res) => {
    const courses = readCourses();
    const course = courses.find(item => item.id === Number(req.params.id));

    if (!course) {
        return res.status(404).json({ message: 'Khong tim thay khoa hoc' });
    }

    res.json(course);
});

// Thêm khóa học
app.post('/api/courses', (req, res) => {
    if (!validateCourse(req.body)) {
        return res.status(400).json({ message: 'Thong tin khoa hoc khong hop le' });
    }

    const courses = readCourses();

    const newCourse = {
        id: Date.now(),
        name: req.body.name.trim(),
        teacher: req.body.teacher.trim(),
        duration: req.body.duration.trim(),
        price: Number(req.body.price)
    };

    courses.push(newCourse);
    saveCourses(courses);

    res.status(201).json({
        message: 'Them khoa hoc thanh cong',
        course: newCourse
    });
});

// Cập nhật khóa học
app.put('/api/courses/:id', (req, res) => {
    if (!validateCourse(req.body)) {
        return res.status(400).json({ message: 'Thong tin cap nhat khong hop le' });
    }

    const courses = readCourses();
    const index = courses.findIndex(
        item => item.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({ message: 'Khong tim thay khoa hoc' });
    }

    courses[index] = {
        id: courses[index].id,
        name: req.body.name.trim(),
        teacher: req.body.teacher.trim(),
        duration: req.body.duration.trim(),
        price: Number(req.body.price)
    };

    saveCourses(courses);

    res.json({
        message: 'Cap nhat thanh cong',
        course: courses[index]
    });
});

// Xóa khóa học
app.delete('/api/courses/:id', (req, res) => {
    const courses = readCourses();
    const index = courses.findIndex(
        item => item.id === Number(req.params.id)
    );

    if (index === -1) {
        return res.status(404).json({ message: 'Khong tim thay khoa hoc' });
    }

    const deletedCourse = courses.splice(index, 1)[0];
    saveCourses(courses);

    res.json({
        message: 'Xoa khoa hoc thanh cong',
        course: deletedCourse
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log('======================================');
    console.log(' QUAN LY KHOA HOC - REST API');
    console.log('======================================');
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`API: http://localhost:${PORT}/api/courses`);
});
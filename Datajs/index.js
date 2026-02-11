// 全局数据存储
let students = [];
let classRooms = [];
let courses = [];

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // 并行加载所有数据
        const [studentsData, classRoomsData, coursesData] = await Promise.all([
            loadAllStudents(),
            loadAllClassRooms(),
            loadAllCourses()
        ]);
        
        // 初始化页面功能
        initPage();
        
        // 显示学生列表
        renderStudentList();
        
        // 初始化班级查询功能
        initClassQuery();
        
        // 渲染班级列表
        renderClassList();
        
        // 初始化课程查询功能
        initCourseQuery();
        
        // 渲染课程列表
        renderCourseList();
    } catch (error) {
        console.error('页面初始化失败:', error);
        showError('获取数据失败，请刷新页面重试');
    }
});

// 获取所有学生数据
async function loadAllStudents() {
    try {
        students = await window.API.Student.getAllStudents();
        console.log('获取到的学生数据:', students);
        
        // 计算每个学生的总平均分
        students.forEach(student => {
            updateStudentTotalGrade(student);
        });
        
        return students;
    } catch (error) {
        console.error('获取学生数据失败:', error);
        throw error;
    }
}

// 初始化页面功能
function initPage() {
    // 初始化侧边栏菜单
    initSidebar();
    
    // 初始化学生查询功能
    initStudentQuery();
    
    // 初始化返回按钮
    initBackButtons();
}

// 初始化侧边栏菜单
function initSidebar() {
    const menuItems = document.querySelectorAll('.menu-item');
    const viewContainers = document.querySelectorAll('.view-container');
    
    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            // 移除所有菜单的active类
            menuItems.forEach(menu => menu.classList.remove('active'));
            
            // 添加当前菜单的active类
            item.classList.add('active');
            
            // 获取要显示的视图ID
            const viewId = item.dataset.view + '-view';
            
            // 隐藏所有视图
            viewContainers.forEach(view => view.style.display = 'none');
            
            // 显示选中的视图
            const targetView = document.getElementById(viewId);
            if (targetView) {
                targetView.style.display = 'block';
            }
        });
    });
}

// 初始化学生查询功能
function initStudentQuery() {
    // 搜索按钮事件
    const searchBtn = document.getElementById('search-student-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', renderStudentList);
    }
    
    // 搜索框回车事件
    const searchInput = document.getElementById('student-search');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                renderStudentList();
            }
        });
    }
    
    // 排序选择事件
    const sortSelect = document.getElementById('student-sort');
    if (sortSelect) {
        sortSelect.addEventListener('change', renderStudentList);
    }
}

// 初始化返回按钮
function initBackButtons() {
    // 返回学生列表按钮
    const backToListBtn = document.getElementById('back-to-list-btn');
    if (backToListBtn) {
        backToListBtn.addEventListener('click', () => {
            document.getElementById('student-list-view').style.display = 'block';
            document.getElementById('student-detail-view').style.display = 'none';
        });
    }
}

// 渲染学生列表
function renderStudentList() {
    // 添加错误检查，确保在正确的页面上才执行此函数
    const studentTable = document.getElementById('student-list-table');
    if (!studentTable) {
        // 如果学生列表表格不存在，说明当前不是学生列表页面，直接返回
        return;
    }
    
    const searchInput = document.getElementById('student-search');
    const sortSelect = document.getElementById('student-sort');
    const tbody = studentTable.querySelector('tbody');
    
    // 如果tbody不存在，直接返回
    if (!tbody) {
        console.error('学生列表表格tbody元素不存在');
        return;
    }
    
    // 获取搜索关键词
    const searchKeyword = searchInput ? searchInput.value.trim().toLowerCase() : '';
    
    // 获取排序方式
    const sortValue = sortSelect ? sortSelect.value : 'id-asc';
    
    // 过滤学生
    let filteredStudents = [...students];
    if (searchKeyword) {
        filteredStudents = filteredStudents.filter(student => 
            student.studentId.toString().includes(searchKeyword) || 
            student.studentName.toLowerCase().includes(searchKeyword)
        );
    }
    
    // 排序学生
    filteredStudents.sort((a, b) => {
        switch (sortValue) {
            case 'id-asc':
                return a.studentId - b.studentId;
            case 'id-desc':
                return b.studentId - a.studentId;
            case 'score-asc':
                return (a.totalGrade || 0) - (b.totalGrade || 0);
            case 'score-desc':
                return (b.totalGrade || 0) - (a.totalGrade || 0);
            default:
                return 0;
        }
    });
    
    // 渲染表格内容
    tbody.innerHTML = '';
    
    if (filteredStudents.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">没有找到匹配的学生</td></tr>';
        return;
    }
    
    filteredStudents.forEach(student => {
        const row = document.createElement('tr');
        
        // 获取学生所在班级
        const className ='class-01';
        
        // 获取课程数量
        const courseCount = student.courseList && student.courseList.length || 0;
        
        row.innerHTML = `
            <td>${student.studentId}</td>
            <td>${student.studentName}</td>
            <td>${className}</td>
            <td>${(student.totalGrade || 0).toFixed(2)}</td>
            <td>${courseCount}</td>
            <td>
                <button class="action-btn" onclick="showStudentDetail(${student.studentId})">
                    <i class="fas fa-eye"></i> 查看详情
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// 显示学生详细信息
function showStudentDetail(studentId) {
    const student = students.find(s => s.studentId === studentId);
    if (!student) {
        showError('未找到该学生信息');
        return;
    }
    
    // 检查学生详情页面的DOM元素是否存在
    const studentIdElement = document.getElementById('student-id');
    if (!studentIdElement) {
        console.error('学生详情页面DOM元素不存在');
        return;
    }
    
    // 显示学生基本信息
    studentIdElement.textContent = student.studentId;
    document.getElementById('student-name').textContent = student.studentName;
    document.getElementById('student-class').textContent = 'class-01';
    document.getElementById('student-avg-score').textContent = (student.totalGrade || 0).toFixed(2);
    document.getElementById('student-course-count').textContent = student.courseList && student.courseList.length || 0;
    
    // 渲染学生成绩详情
    renderStudentScoreDetail(student);
    
    // 切换视图
    document.getElementById('student-list-view').style.display = 'none';
    document.getElementById('student-detail-view').style.display = 'block';
}

// 渲染学生成绩详情
function renderStudentScoreDetail(student) {
    const scoreTable = document.getElementById('student-score-table');
    if (!scoreTable) {
        console.error('学生成绩详情表格不存在');
        return;
    }
    
    const tbody = scoreTable.querySelector('tbody');
    if (!tbody) {
        console.error('学生成绩详情表格tbody不存在');
        return;
    }
    
    // 清空表格
    tbody.innerHTML = '';
    
    if (!student.courseList || student.courseList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">该学生暂无课程成绩</td></tr>';
        return;
    }
    
    // 遍历学生的每门课程
    student.courseList.forEach(course => {
        // 获取该课程对应的班级信息
        const classRoom = student.classRoomList.find(c => c.courseId === course.courseId);
        
        // 获取该课程对应的成绩信息
        const score = student.courseScore && student.courseScore[course.courseId];
        
        // 计算综合成绩
        let totalScore = 0;
        if (score) {
            // 由于删除了实验成绩，调整权重：平时20% + 期中30% + 期末50%
            totalScore = (score.regularGrade * 0.2 + score.midtermGrade * 0.3 + score.finalGrade * 0.5);
        }
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${course.courseName}</td>
            <td>${classRoom ? classRoom.classRoomName : '未知班级'}</td>
            <td>${score ? score.regularGrade : '-'}</td>
            <td>${score ? score.midtermGrade : '-'}</td>
            <td>${score ? score.finalGrade : '-'}</td>
            <td>${totalScore ? totalScore.toFixed(2) : '-'}</td>
            <td>
                <button class="action-btn" onclick="editScore(${student.studentId}, ${course.courseId})">
                    <i class="fas fa-edit"></i> 编辑
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// 编辑成绩
function editScore(studentId, courseId) {
    const student = students.find(s => s.studentId === studentId);
    if (!student) {
        showError('未找到该学生信息');
        return;
    }
    
    const course = student.courseList.find(c => c.courseId === courseId);
    if (!course) {
        showError('未找到该课程信息');
        return;
    }
    
    // 检查成绩编辑模态框是否存在
    const scoreEditModal = document.getElementById('score-edit-modal');
    if (!scoreEditModal) {
        console.error('成绩编辑模态框不存在');
        return;
    }
    
    // 获取当前成绩
    const currentScore = student.courseScore && student.courseScore[courseId] || { regularGrade: 0, midtermGrade: 0, finalGrade: 0 };
    
    // 填充模态框数据
    document.getElementById('edit-score-id').value = `${studentId}-${courseId}`;
    document.getElementById('edit-student-name').textContent = student.studentName;
    document.getElementById('edit-course-name').textContent = course.courseName;
    document.getElementById('edit-usual-score').value = currentScore.regularGrade || '';
    document.getElementById('edit-midterm-score').value = currentScore.midtermGrade || '';
    document.getElementById('edit-final-score').value = currentScore.finalGrade || '';
    
    // 计算并显示综合成绩
    calculateTotalScore();
    
    // 打开模态框
    scoreEditModal.style.display = 'block';
    
    // 初始化事件监听
    initModalEvents();
}

// 计算综合成绩
function calculateTotalScore() {
    // 检查成绩输入框是否存在
    const usualScoreInput = document.getElementById('edit-usual-score');
    if (!usualScoreInput) {
        console.error('成绩输入框不存在');
        return;
    }
    
    const usualScore = parseFloat(usualScoreInput.value) || 0;
    const midtermScore = parseFloat(document.getElementById('edit-midterm-score').value) || 0;
    const finalScore = parseFloat(document.getElementById('edit-final-score').value) || 0;
    
    // 由于删除了实验成绩，调整权重：平时20% + 期中30% + 期末50%
    const totalScore = usualScore * 0.2 + midtermScore * 0.3 + finalScore * 0.5;
    
    const totalScoreElement = document.getElementById('edit-total-score');
    if (totalScoreElement) {
        totalScoreElement.textContent = totalScore.toFixed(2);
    }
}

// 初始化模态框事件
function initModalEvents() {
    // 检查模态框是否存在
    const modal = document.getElementById('score-edit-modal');
    if (!modal) {
        console.error('成绩编辑模态框不存在');
        return;
    }
    
    // 关闭模态框事件
    const closeBtn = document.querySelector('.close-modal');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }
    
    // 点击模态框外部关闭
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // 保存按钮事件
    const saveBtn = document.getElementById('save-score-btn');
    if (saveBtn) {
        saveBtn.removeEventListener('click', saveScore); // 移除旧事件
        saveBtn.addEventListener('click', saveScore); // 添加新事件
    }
    
    // 取消按钮事件
    const cancelBtn = document.getElementById('cancel-edit-btn');
    if (cancelBtn) {
        cancelBtn.removeEventListener('click', closeModal); // 移除旧事件
        cancelBtn.addEventListener('click', closeModal); // 添加新事件
    }
    
    // 成绩输入框实时计算综合成绩
    const scoreInputs = ['edit-usual-score', 'edit-midterm-score', 'edit-final-score'];
    scoreInputs.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.removeEventListener('input', calculateTotalScore); // 移除旧事件
            input.addEventListener('input', calculateTotalScore); // 添加新事件
        }
    });
}

// 关闭模态框
function closeModal() {
    const modal = document.getElementById('score-edit-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// 保存成绩
function saveScore() {
    // 检查成绩编辑模态框的DOM元素是否存在
    const scoreIdElement = document.getElementById('edit-score-id');
    if (!scoreIdElement) {
        console.error('成绩编辑模态框DOM元素不存在');
        return;
    }
    
    // 获取编辑信息
    const scoreId = scoreIdElement.value;
    const [studentId, courseId] = scoreId.split('-').map(Number);
    
    const usualScore = parseFloat(document.getElementById('edit-usual-score').value);
    const midtermScore = parseFloat(document.getElementById('edit-midterm-score').value);
    const finalScore = parseFloat(document.getElementById('edit-final-score').value);
    
    // 验证输入
    if (isNaN(usualScore) || isNaN(midtermScore) || isNaN(finalScore)) {
        showError('请输入有效的成绩');
        return;
    }
    
    // 构造请求数据
    const scoreData = {
        studentId: studentId,
        courseId: courseId,
        regularGrade: usualScore,
        midtermGrade: midtermScore,
        finalGrade: finalScore
    };
    
    // 向后端发送请求
    sendScoreUpdateRequest(scoreData)
        .then(data => {
            // 关闭模态框
            closeModal();
            
            // 先更新本地缓存的学生成绩数据
            const updatedStudent = students.find(s => s.studentId === studentId);
            if (updatedStudent) {
                // 更新学生的课程成绩
                if (!updatedStudent.courseScore) {
                    updatedStudent.courseScore = {};
                }
                updatedStudent.courseScore[courseId] = scoreData;
                
                // 更新学生总平均分
                updateStudentTotalGrade(updatedStudent);
            }
            
            // 显示成功信息
            showSuccess('成绩保存成功');
            
            // 重新加载所有数据以确保数据一致性
            Promise.all([
                loadAllStudents(),
                loadAllClassRooms(),
                loadAllCourses()  // 新增：重新加载课程数据
            ])
            .then(() => {
                // 更新学生列表和详情（如果当前在学生详情页面）
                const studentNameElement = document.getElementById('student-name');
                if (studentNameElement && updatedStudent) {
                    renderStudentList();
                    renderStudentScoreDetail(updatedStudent);
                }
                
                // 检查是否在查看班级详情
                const currentClassId = parseInt(localStorage.getItem('currentClassId'));
                if (currentClassId) {
                    // 更新班级列表和详情
                    renderClassList();
                    showClassDetail(currentClassId);
                }
                
                // 检查是否在查看课程详情
                const courseCodeElement = document.getElementById('course-code');
                if (courseCodeElement) {
                    const currentCourseId = parseInt(courseCodeElement.textContent);
                    if (currentCourseId) {
                        // 更新课程列表和详情
                        renderCourseList();
                        showCourseDetail(currentCourseId);
                    }
                }
            })
            .catch(error => {
                console.error('重新加载数据失败:', error);
                showError('成绩保存成功，但重新加载数据失败，请手动刷新页面');
            });
        })
        .catch(error => {
            console.error('保存成绩失败:', error);
            showError('保存成绩失败，请稍后重试');
        });
}

// 向后端发送成绩更新请求
async function sendScoreUpdateRequest(scoreData) {
    // 使用统一的API模块发送请求
    try {
        return await window.API.Student.changeGrade(scoreData);
    } catch (error) {
        console.error('成绩更新API调用失败:', error);
        throw error;
    }
}

// 更新学生总平均分
function updateStudentTotalGrade(student) {
    if (!student.courseList || student.courseList.length === 0) {
        student.totalGrade = 0;
        return;
    }
    
    let totalSum = 0;
    let validCourses = 0;
    
    student.courseList.forEach(course => {
        const score = student.courseScore && student.courseScore[course.courseId];
        if (score) {
            // 计算单门课程综合成绩
            const courseTotal = score.regularGrade * 0.2 + score.midtermGrade * 0.3 + score.finalGrade * 0.5;
            totalSum += courseTotal;
            validCourses++;
        }
    });
    
    student.totalGrade = validCourses > 0 ? totalSum / validCourses : 0;
}

// 显示成功信息
function showSuccess(message) {
    // 创建成功提示元素
    const successDiv = document.createElement('div');
    successDiv.className = 'alert alert-success text-center';
    successDiv.textContent = message;
    successDiv.style.position = 'fixed';
    successDiv.style.top = '20px';
    successDiv.style.left = '50%';
    successDiv.style.transform = 'translateX(-50%)';
    successDiv.style.zIndex = '1000';
    successDiv.style.padding = '15px 30px';
    successDiv.style.borderRadius = '4px';
    successDiv.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.2)';
    
    // 添加到页面
    document.body.appendChild(successDiv);
    
    // 3秒后自动移除
    setTimeout(() => {
        if (successDiv.parentNode) {
            successDiv.parentNode.removeChild(successDiv);
        }
    }, 3000);
}

// 显示错误信息
function showError(message) {
    // 创建错误提示元素
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-danger text-center';
    errorDiv.textContent = message;
    errorDiv.style.position = 'fixed';
    errorDiv.style.top = '20px';
    errorDiv.style.left = '50%';
    errorDiv.style.transform = 'translateX(-50%)';
    errorDiv.style.zIndex = '1000';
    errorDiv.style.padding = '15px 30px';
    errorDiv.style.borderRadius = '4px';
    errorDiv.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.2)';
    
    // 添加到页面
    document.body.appendChild(errorDiv);
    
    // 3秒后自动移除
    setTimeout(() => {
        if (errorDiv.parentNode) {
            errorDiv.parentNode.removeChild(errorDiv);
        }
    }, 3000);
}

// 获取所有班级数据
async function loadAllClassRooms() {
    try {
        classRooms = await window.API.ClassRoom.getAllClassRooms();
        console.log('获取到的班级数据:', classRooms);
    } catch (error) {
        console.error('获取班级数据失败:', error);
        throw error;
    }
}

// 获取所有课程数据
async function loadAllCourses() {
    try {
        courses = await window.API.Course.getAllCourses();
        console.log('获取到的课程数据:', courses);
        
        // 更新每个课程的学生列表和成绩信息
        courses.forEach(course => {
            // 从学生数据中找到选修该课程的学生
            course.studentList = students.filter(student => 
                student.courseList && student.courseList.some(c => c.courseId === course.courseId)
            );
        });
        
        console.log('更新后的课程数据:', courses);
    } catch (error) {
        console.error('获取课程数据失败:', error);
        throw error;
    }
}

// 初始化班级查询功能
function initClassQuery() {
    // 搜索按钮事件
    const searchBtn = document.getElementById('search-class-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', renderClassList);
    }
    
    // 搜索框回车事件
    const searchInput = document.getElementById('class-search');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                renderClassList();
            }
        });
    }
    
    // 排序选择事件
    const sortSelect = document.getElementById('class-list-sort');
    if (sortSelect) {
        sortSelect.addEventListener('change', renderClassList);
    }
    
    // 班级详情排序事件
    const classDetailSortSelect = document.getElementById('class-detail-sort');
    if (classDetailSortSelect) {
        classDetailSortSelect.addEventListener('change', () => {
            // 获取当前显示的班级ID
            const currentClassId = parseInt(localStorage.getItem('currentClassId'));
            if (currentClassId) {
                showClassDetail(currentClassId);
            }
        });
    }
    
    // 返回班级列表按钮
    const backToClassListBtn = document.getElementById('back-to-class-list-btn');
    if (backToClassListBtn) {
        backToClassListBtn.addEventListener('click', () => {
            document.getElementById('class-list-view').style.display = 'block';
            document.getElementById('class-detail-view').style.display = 'none';
        });
    }
}

// 渲染班级列表
function renderClassList() {
    // 添加错误检查，确保在正确的页面上才执行此函数
    const classTable = document.getElementById('class-list-table');
    if (!classTable) {
        // 如果班级列表表格不存在，说明当前不是班级列表页面，直接返回
        return;
    }
    
    const searchInput = document.getElementById('class-search');
    const sortSelect = document.getElementById('class-list-sort');
    const tbody = classTable.querySelector('tbody');
    
    // 如果tbody不存在，直接返回
    if (!tbody) {
        console.error('班级列表表格tbody元素不存在');
        return;
    }
    
    // 获取搜索关键词
    const searchKeyword = searchInput ? searchInput.value.trim().toLowerCase() : '';
    
    // 获取排序方式
    const sortValue = sortSelect ? sortSelect.value : 'id-asc';
    
    // 过滤班级
    let filteredClassRooms = [...classRooms];
    if (searchKeyword) {
        filteredClassRooms = filteredClassRooms.filter(classRoom => 
            classRoom.classRoomName.toLowerCase().includes(searchKeyword) ||
            classRoom.classRoomId.toString().includes(searchKeyword) ||
            classRoom.courseName.toLowerCase().includes(searchKeyword) ||
            classRoom.teacherName.toLowerCase().includes(searchKeyword)
        );
    }
    
    // 排序班级
    filteredClassRooms.sort((a, b) => {
        switch (sortValue) {
            case 'id-asc':
                return a.classRoomId - b.classRoomId;
            case 'id-desc':
                return b.classRoomId - a.classRoomId;
            case 'course-asc':
                return a.courseName.localeCompare(b.courseName);
            case 'course-desc':
                return b.courseName.localeCompare(a.courseName);
            case 'teacher-asc':
                return a.teacherName.localeCompare(b.teacherName);
            case 'teacher-desc':
                return b.teacherName.localeCompare(a.teacherName);
            default:
                return 0;
        }
    });
    
    // 更新班级总数
    const totalClassCount = document.getElementById('total-class-count');
    if (totalClassCount) {
        totalClassCount.textContent = filteredClassRooms.length;
    }
    
    // 渲染表格内容
    tbody.innerHTML = '';
    
    if (filteredClassRooms.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">没有找到匹配的班级</td></tr>';
        return;
    }
    
    filteredClassRooms.forEach(classRoom => {
        const studentCount = classRoom.students ? classRoom.students.length : 0;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${classRoom.classRoomId}</td>
            <td>${classRoom.classRoomName}</td>
            <td>${classRoom.courseId}</td>
            <td>${classRoom.courseName}</td>
            <td>${classRoom.teacherName}</td>
            <td>
                <button class="action-btn" onclick="showClassDetail(${classRoom.classRoomId})">
                    <i class="fas fa-eye"></i> 查看详情
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// 显示班级详细信息
function showClassDetail(classRoomId) {
    const classRoom = classRooms.find(c => c.classRoomId === classRoomId);
    if (!classRoom) {
        showError('未找到该班级信息');
        return;
    }
    
    // 存储当前班级ID
    localStorage.setItem('currentClassId', classRoomId);
    
    // 显示班级基本信息
    document.getElementById('class-id').textContent = classRoom.classRoomId;
    document.getElementById('class-course').textContent = classRoom.courseName;
    document.getElementById('class-teacher').textContent = classRoom.teacherName;
    document.getElementById('class-student-count').textContent = classRoom.students ? classRoom.students.length : 0;
    
    // 渲染班级成绩详情
    renderClassScoreDetail(classRoom);
    
    // 切换视图
    document.getElementById('class-list-view').style.display = 'none';
    document.getElementById('class-detail-view').style.display = 'block';
}

// 渲染班级成绩详情
function renderClassScoreDetail(classRoom) {
    const scoreTable = document.getElementById('class-score-table');
    const tbody = scoreTable.querySelector('tbody');
    
    // 获取排序方式
    const sortSelect = document.getElementById('class-detail-sort');
    const sortValue = sortSelect ? sortSelect.value : 'id-asc';
    
    // 获取学生数据并排序
    let students = [...classRoom.students];
    
    // 排序学生
    students.sort((a, b) => {
        // 获取课程成绩
        const scoreA = a.courseScore && a.courseScore[classRoom.courseId];
        const scoreB = b.courseScore && b.courseScore[classRoom.courseId];
        
        // 计算综合成绩
        const totalScoreA = scoreA ? (scoreA.regularGrade * 0.2 + scoreA.midtermGrade * 0.3 + scoreA.finalGrade * 0.5) : 0;
        const totalScoreB = scoreB ? (scoreB.regularGrade * 0.2 + scoreB.midtermGrade * 0.3 + scoreB.finalGrade * 0.5) : 0;
        
        switch (sortValue) {
            case 'id-asc':
                return a.studentId - b.studentId;
            case 'id-desc':
                return b.studentId - a.studentId;
            case 'score-asc':
                return totalScoreA - totalScoreB;
            case 'score-desc':
                return totalScoreB - totalScoreA;
            default:
                return 0;
        }
    });
    
    // 清空表格
    tbody.innerHTML = '';
    
    if (!students || students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">该班级暂无学生成绩</td></tr>';
        return;
    }
    
    // 遍历学生
    students.forEach(student => {
        // 获取该课程对应的成绩信息
        const score = student.courseScore && student.courseScore[classRoom.courseId];
        
        // 计算综合成绩
        let totalScore = 0;
        if (score) {
            // 平时20% + 期中30% + 期末50%
            totalScore = (score.regularGrade * 0.2 + score.midtermGrade * 0.3 + score.finalGrade * 0.5);
        }
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.studentId}</td>
            <td>${student.studentName}</td>
            <td>${score ? score.regularGrade : '-'}</td>
            <td>${score ? score.midtermGrade : '-'}</td>
            <td>${score ? score.finalGrade : '-'}</td>
            <td>${totalScore ? totalScore.toFixed(2) : '-'}</td>
            <td>
                <button class="action-btn" onclick="editScore(${student.studentId}, ${classRoom.courseId})">
                    <i class="fas fa-edit"></i> 编辑
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// 渲染课程列表
function renderCourseList() {
    // 添加错误检查，确保在正确的页面上才执行此函数
    const courseTable = document.getElementById('course-list-table');
    if (!courseTable) {
        // 如果课程列表表格不存在，说明当前不是课程列表页面，直接返回
        return;
    }
    
    const searchInput = document.getElementById('course-search');
    const sortSelect = document.getElementById('course-list-sort');
    const tbody = courseTable.querySelector('tbody');
    const totalCount = document.getElementById('total-course-count');
    
    // 如果tbody不存在，直接返回
    if (!tbody) {
        console.error('课程列表表格tbody元素不存在');
        return;
    }
    
    // 获取搜索关键词
    const searchKeyword = searchInput ? searchInput.value.trim().toLowerCase() : '';
    
    // 获取排序方式
    const sortValue = sortSelect ? sortSelect.value : 'id-asc';
    
    // 过滤课程
    let filteredCourses = [...courses];
    if (searchKeyword) {
        filteredCourses = filteredCourses.filter(course => 
            course.courseName.toLowerCase().includes(searchKeyword) ||
            course.courseId.toString().includes(searchKeyword)
        );
    }
    
    // 更新课程总数
    if (totalCount) {
        totalCount.textContent = filteredCourses.length;
    }
    
    // 排序课程
    filteredCourses.sort((a, b) => {
        switch (sortValue) {
            case 'id-asc':
                return a.courseId - b.courseId;
            case 'id-desc':
                return b.courseId - a.courseId;
            case 'name-asc':
                return a.courseName.localeCompare(b.courseName);
            case 'name-desc':
                return b.courseName.localeCompare(a.courseName);
            default:
                return 0;
        }
    });
    
    // 渲染表格内容
    tbody.innerHTML = '';
    
    if (filteredCourses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">没有找到匹配的课程</td></tr>';
        return;
    }
    
    filteredCourses.forEach(course => {
        const row = document.createElement('tr');
        
        // 获取教师数量
        const teacherCount = course.teachers || 0;
        
        // 获取学生数量
        const studentCount = course.studentList ? course.studentList.length : 0;
        
        row.innerHTML = `
            <td>${course.courseId}</td>
            <td>${course.courseName}</td>
            <td>${course.credit || 0}</td>
            <td>${teacherCount}</td>
            <td>${studentCount}</td>
            <td>
                <button class="action-btn" onclick="showCourseDetail(${course.courseId})">
                    <i class="fas fa-eye"></i> 查看详情
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// 显示课程详细信息
function showCourseDetail(courseId) {
    const course = courses.find(c => c.courseId === courseId);
    if (!course) {
        showError('未找到该课程信息');
        return;
    }
    
    // 检查课程详情页面的DOM元素是否存在
    const courseNameElement = document.getElementById('course-name');
    if (!courseNameElement) {
        console.error('课程详情页面DOM元素不存在');
        return;
    }
    
    // 显示课程基本信息
    courseNameElement.textContent = course.courseName;
    document.getElementById('course-code').textContent = course.courseId;
    document.getElementById('course-credit').textContent = course.credit || 0;
    document.getElementById('course-student-count').textContent = course.studentList ? course.studentList.length : 0;
    
    // 渲染课程成绩详情
    renderCourseScoreDetail(course);
    
    // 切换视图
    document.getElementById('course-list-view').style.display = 'none';
    document.getElementById('course-detail-view').style.display = 'block';
}

// 渲染课程成绩详情
function renderCourseScoreDetail(course) {
    const scoreTable = document.getElementById('course-score-table');
    if (!scoreTable) {
        console.error('课程成绩详情表格不存在');
        return;
    }
    
    const tbody = scoreTable.querySelector('tbody');
    if (!tbody) {
        console.error('课程成绩详情表格tbody不存在');
        return;
    }
    
    // 获取排序方式
    const sortSelect = document.getElementById('course-detail-sort');
    const sortValue = sortSelect ? sortSelect.value : 'id-asc';
    
    // 获取学生数据并排序
    let students = [...(course.studentList || [])];
    
    // 排序学生
    students.sort((a, b) => {
        // 获取课程成绩
        const scoreA = a.courseScore && a.courseScore[course.courseId];
        const scoreB = b.courseScore && b.courseScore[course.courseId];
        
        // 计算综合成绩
        const totalScoreA = scoreA ? (scoreA.regularGrade * 0.2 + scoreA.midtermGrade * 0.3 + scoreA.finalGrade * 0.5) : 0;
        const totalScoreB = scoreB ? (scoreB.regularGrade * 0.2 + scoreB.midtermGrade * 0.3 + scoreB.finalGrade * 0.5) : 0;
        
        switch (sortValue) {
            case 'id-asc':
                return a.studentId - b.studentId;
            case 'id-desc':
                return b.studentId - a.studentId;
            case 'score-asc':
                return totalScoreA - totalScoreB;
            case 'score-desc':
                return totalScoreB - totalScoreA;
            default:
                return 0;
        }
    });
    
    // 清空表格
    tbody.innerHTML = '';
    
    if (!students || students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="text-center">该课程暂无学生成绩</td></tr>';
        return;
    }
    
    // 遍历学生
    students.forEach(student => {
        // 获取该课程对应的成绩信息
        const score = student.courseScore && student.courseScore[course.courseId];
        
        // 计算综合成绩
        let totalScore = 0;
        if (score) {
            // 平时20% + 期中30% + 期末50%
            totalScore = (score.regularGrade * 0.2 + score.midtermGrade * 0.3 + score.finalGrade * 0.5);
        }
        
        // 获取学生班级
        const className = 'class-01'; // 这里需要根据实际数据获取班级名称
        
        // 获取学生所在教学班
        const classRoom = student.classRoomList.find(c => c.courseId === course.courseId);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${student.studentId}</td>
            <td>${student.studentName}</td>
            <td>${className}</td>
            <td>${classRoom ? classRoom.classRoomName : '未知班级'}</td>
            <td>${score ? score.regularGrade : '-'}</td>
            <td>${score ? score.midtermGrade : '-'}</td>
            <td>${score ? score.finalGrade : '-'}</td>
            <td>${totalScore ? totalScore.toFixed(2) : '-'}</td>
            <td>
                <button class="action-btn" onclick="editScore(${student.studentId}, ${course.courseId})">
                    <i class="fas fa-edit"></i> 编辑
                </button>
            </td>
        `;
        
        tbody.appendChild(row);
    });
}

// 初始化课程查询功能
function initCourseQuery() {
    // 搜索按钮事件
    const searchBtn = document.getElementById('search-course-btn');
    if (searchBtn) {
        searchBtn.addEventListener('click', renderCourseList);
    }
    
    // 搜索框回车事件
    const searchInput = document.getElementById('course-search');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                renderCourseList();
            }
        });
    }
    
    // 排序选择事件
    const sortSelect = document.getElementById('course-list-sort');
    if (sortSelect) {
        sortSelect.addEventListener('change', renderCourseList);
    }
    
    // 课程详情排序事件
    const courseDetailSortSelect = document.getElementById('course-detail-sort');
    if (courseDetailSortSelect) {
        courseDetailSortSelect.addEventListener('change', () => {
            // 获取当前显示的课程ID
            const courseId = parseInt(document.getElementById('course-code').textContent);
            if (courseId) {
                const course = courses.find(c => c.courseId === courseId);
                if (course) {
                    renderCourseScoreDetail(course);
                }
            }
        });
    }
    
    // 返回课程列表按钮
    const backToCourseListBtn = document.getElementById('back-to-course-list-btn');
    if (backToCourseListBtn) {
        backToCourseListBtn.addEventListener('click', () => {
            document.getElementById('course-list-view').style.display = 'block';
            document.getElementById('course-detail-view').style.display = 'none';
        });
    }
}

// 导出全局函数，供其他脚本使用
window.StudentManager = {
    loadAllStudents,
    renderStudentList,
    showStudentDetail,
    editScore,
    calculateTotalScore,
    closeModal,
    saveScore,
    sendScoreUpdateRequest
};

window.ClassManager = {
    loadAllClassRooms,
    renderClassList,
    showClassDetail
};

window.CourseManager = {
    loadAllCourses,
    renderCourseList,
    showCourseDetail
};


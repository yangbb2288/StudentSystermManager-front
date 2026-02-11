// 学生成绩分析系统主模块

// 全局变量
let saStudents = [];
let saClasses = [];
let saCourses = [];
let filteredData = [];
let currentAnalysisType = 'overall';
let currentClassId = null;
let currentCourseId = null;
// 分页相关变量
let currentPage = 1;
const pageSize = 20; // 每页显示20条数据
let totalPages = 1;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // 加载所有数据
        await loadAllData();
        
        // 初始化页面功能
        initAnalysisPage();
        
        // 执行默认分析
        performAnalysis();
    } catch (error) {
        console.error('页面初始化失败:', error);
        showError('数据分析初始化失败，请刷新页面重试');
    }
});

// 加载所有数据
async function loadAllData() {
    try {
        // 从API获取数据
        saStudents = await API.Student.getAllStudents();
        saClasses = await API.ClassRoom.getAllClassRooms();
        saCourses = await API.Course.getAllCourses();
        
        console.log('数据加载完成:', {
            studentsCount: saStudents.length,
            classesCount: saClasses.length,
            coursesCount: saCourses.length
        });
    } catch (error) {
        console.error('数据加载失败:', error);
        // 如果API请求失败，使用模拟数据
        loadMockData();
    }
}


// 计算综合成绩
function calculateTotalGrade(student) {
    // 平时成绩(30%) + 期中成绩(30%) + 期末成绩(40%)
    return Math.round(
        student.dailyGrade * 0.3 +
        student.midtermGrade * 0.3 +
        student.finalGrade * 0.4
    );
}

// 初始化分析页面
function initAnalysisPage() {
    // 初始化分析类型选择
    initAnalysisTypeSelect();
    
    // 初始化分析按钮
    initAnalyzeButton();
    
    // 初始化班级和课程下拉框
    initClassSelect();
    initCourseSelect();
}

// 初始化分析类型选择
function initAnalysisTypeSelect() {
    const analysisTypeSelect = document.getElementById('analysis-type');
    if (!analysisTypeSelect) {
        console.error('分析类型选择元素不存在');
        return;
    }
    
    analysisTypeSelect.addEventListener('change', (e) => {
        currentAnalysisType = e.target.value;
        
        // 显示/隐藏相应的选择框
        showAppropriateSelects();
        
        // 清空之前的选择
        if (currentAnalysisType !== 'class') {
            currentClassId = null;
        }
        if (currentAnalysisType !== 'course') {
            currentCourseId = null;
        }
        
        // 更新下拉框选择
        updateSelects();
        
        // 重新执行分析
        performAnalysis();
    });
}

// 显示/隐藏相应的选择框
function showAppropriateSelects() {
    const classSelectContainer = document.getElementById('class-select-container');
    const courseSelectContainer = document.getElementById('course-select-container');
    
    if (!classSelectContainer || !courseSelectContainer) {
        console.error('选择框容器不存在');
        return;
    }
    
    // 隐藏所有选择框
    classSelectContainer.style.display = 'none';
    courseSelectContainer.style.display = 'none';
    
    // 根据分析类型显示相应的选择框
    if (currentAnalysisType === 'class') {
        classSelectContainer.style.display = 'block';
    } else if (currentAnalysisType === 'course') {
        courseSelectContainer.style.display = 'block';
    }
}

// 初始化分析按钮
function initAnalyzeButton() {
    const analyzeButton = document.getElementById('analyze-btn');
    if (!analyzeButton) {
        console.error('分析按钮不存在');
        return;
    }
    
    analyzeButton.addEventListener('click', performAnalysis);
}

// 初始化班级下拉框
function initClassSelect() {
    const classSelect = document.getElementById('class-select');
    if (!classSelect) {
        console.error('班级选择框不存在');
        return;
    }
    
    // 清空下拉框
    classSelect.innerHTML = '';
    
    // 添加默认选项
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = '请选择班级';
    classSelect.appendChild(defaultOption);
    
    // 添加班级选项
    saClasses.forEach(cls => {
        const option = document.createElement('option');
        option.value = cls.classRoomId;
        option.textContent = `${cls.classRoomName} (${cls.courseName} - ${cls.teacherName})`;
        classSelect.appendChild(option);
    });
    
    // 添加事件监听器
    classSelect.addEventListener('change', (e) => {
        currentClassId = e.target.value;
        performAnalysis();
    });
}

// 初始化课程下拉框
function initCourseSelect() {
    const courseSelect = document.getElementById('course-select');
    if (!courseSelect) {
        console.error('课程选择框不存在');
        return;
    }
    
    // 清空下拉框
    courseSelect.innerHTML = '';
    
    // 添加默认选项
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = '请选择课程';
    courseSelect.appendChild(defaultOption);
    
    // 从教学班中提取唯一的课程列表
    const uniqueCourses = [...new Map(saClasses.map(cls => [cls.courseName, cls])).values()];
    
    // 添加课程选项
    uniqueCourses.forEach(course => {
        const option = document.createElement('option');
        option.value = course.courseName;
        option.textContent = `${course.courseName}`;
        courseSelect.appendChild(option);
    });
    
    // 添加事件监听器
    courseSelect.addEventListener('change', (e) => {
        currentCourseId = e.target.value;
        performAnalysis();
    });
}

// 更新下拉框选择
function updateSelects() {
    const classSelect = document.getElementById('class-select');
    const courseSelect = document.getElementById('course-select');
    
    if (classSelect) {
        classSelect.value = currentClassId || '';
    }
    
    if (courseSelect) {
        courseSelect.value = currentCourseId || '';
    }
}

// 执行分析
function performAnalysis() {
    try {
        // 过滤数据
        filterData();
        
        // 计算统计指标
        const stats = calculateStatistics();
        
        // 更新统计指标显示
        updateStatisticsDisplay(stats);
        
        // 绘制图表
        drawCharts();
        
        // 重置页码为第一页
        currentPage = 1;
        
        // 更新详细数据表格
        updateDetailedTable();
        
        console.log('分析完成');
    } catch (error) {
        console.error('分析过程中出错:', error);
        showError('数据分析失败，请重试');
    }
}

// 转换学生数据，适配后端返回的结构
function transformStudentData(students) {
    return students.map(student => {
        // 获取第一个课程的成绩作为默认成绩
        const firstCourseId = Object.keys(student.courseScore || {})[0];
        const defaultScore = firstCourseId ? student.courseScore[firstCourseId] : {};
        
        // 计算综合成绩（如果后端没有提供）
        let totalGrade = student.totalGrade;
        if (!totalGrade) {
            const regularGrade = defaultScore.regularGrade || 0;
            const midtermGrade = defaultScore.midtermGrade || 0;
            const finalGrade = defaultScore.finalGrade || 0;
            totalGrade = regularGrade * 0.3 + midtermGrade * 0.3 + finalGrade * 0.4;
        }
        
        return {
            id: student.studentId,
            name: student.studentName,
            sex: student.studentSex || '未知',
            class: '未知班级', // 班级信息将在后续处理中填充
            dailyGrade: defaultScore.regularGrade || 0,
            midtermGrade: defaultScore.midtermGrade || 0,
            finalGrade: defaultScore.finalGrade || 0,
            totalGrade: totalGrade
        };
    });
}

// 处理教学班数据，将学生分配到对应的教学班
function processClassroomData(classrooms) {
    const processedStudents = [];
    
    classrooms.forEach(classroom => {
        const { classRoomId, classRoomName, courseName, teacherName, students } = classroom;
        
        // 转换该教学班的学生数据
        const transformedStudents = transformStudentData(students);
        
        // 为每个学生添加教学班信息
        transformedStudents.forEach(student => {
            student.class = classRoomName;
            student.classId = classRoomId;
            student.courseName = courseName;
            student.teacherName = teacherName;
            processedStudents.push(student);
        });
    });
    
    return processedStudents;
}

// 过滤数据
function filterData() {
    if (currentAnalysisType === 'overall') {
        // 总体学生分析：使用所有学生数据
        filteredData = transformStudentData(saStudents);
    } else {
        // 班级或课程分析：使用教学班数据
        const processedStudents = processClassroomData(saClasses);
        filteredData = [...processedStudents];
        
        // 根据分析类型过滤
        if (currentAnalysisType === 'class' && currentClassId) {
            filteredData = filteredData.filter(student => student.classId === parseInt(currentClassId));
        } else if (currentAnalysisType === 'course' && currentCourseId) {
            // 根据课程名称过滤
            filteredData = filteredData.filter(student => student.courseName === currentCourseId);
        }
    }
}

// 计算统计指标
function calculateStatistics() {
    if (filteredData.length === 0) {
        return {
            avgScore: 0,
            passRate: 0,
            excellentRate: 0,
            studentCount: 0
        };
    }
    
    // 计算平均分
    const totalScore = filteredData.reduce((sum, student) => sum + student.totalGrade, 0);
    const avgScore = totalScore / filteredData.length;
    
    // 计算及格率（60分以上）
    const passCount = filteredData.filter(student => student.totalGrade >= 60).length;
    const passRate = (passCount / filteredData.length) * 100;
    
    // 计算优秀率（90分以上）
    const excellentCount = filteredData.filter(student => student.totalGrade >= 90).length;
    const excellentRate = (excellentCount / filteredData.length) * 100;
    
    return {
        avgScore: parseFloat(avgScore.toFixed(1)),
        passRate: parseFloat(passRate.toFixed(1)),
        excellentRate: parseFloat(excellentRate.toFixed(1)),
        studentCount: filteredData.length
    };
}

// 更新统计指标显示
function updateStatisticsDisplay(stats) {
    const avgScoreElement = document.getElementById('avg-score');
    const passRateElement = document.getElementById('pass-rate');
    const excellentRateElement = document.getElementById('excellent-rate');
    const studentCountElement = document.getElementById('student-count');
    
    if (avgScoreElement) avgScoreElement.textContent = stats.avgScore;
    if (passRateElement) passRateElement.textContent = `${stats.passRate}%`;
    if (excellentRateElement) excellentRateElement.textContent = `${stats.excellentRate}%`;
    if (studentCountElement) studentCountElement.textContent = stats.studentCount;
}

// 绘制图表
function drawCharts() {
    // 绘制成绩分布柱状图
    drawScoreDistributionChart();
    
    // 绘制成绩雷达图
    drawScoreRadarChart();
    
    // 绘制成绩等级分布饼图
    drawScoreLevelChart();
    
    // 绘制成绩相关性分析图
    drawScoreCorrelationChart();
}

// 绘制成绩分布柱状图
function drawScoreDistributionChart() {
    const chartDom = document.getElementById('score-distribution-chart');
    if (!chartDom) {
        console.error('成绩分布图表容器不存在');
        return;
    }
    
    if (typeof echarts === 'undefined') {
        console.error('ECharts库未加载完成');
        return;
    }
    
    const myChart = echarts.init(chartDom);
    
    // 统计各分数段人数
    const scoreRanges = [
        { name: '60以下', min: 0, max: 59 },
        { name: '60-69', min: 60, max: 69 },
        { name: '70-79', min: 70, max: 79 },
        { name: '80-89', min: 80, max: 89 },
        { name: '90-100', min: 90, max: 100 }
    ];
    
    const distribution = scoreRanges.map(range => {
        const count = filteredData.filter(student => 
            student.totalGrade >= range.min && student.totalGrade <= range.max
        ).length;
        return {
            name: range.name,
            value: count
        };
    });
    
    const option = {
        title: {
            text: '成绩分布',
            left: 'center'
        },
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            }
        },
        xAxis: {
            type: 'category',
            data: distribution.map(item => item.name)
        },
        yAxis: {
            type: 'value',
            name: '人数'
        },
        series: [
            {
                data: distribution.map(item => item.value),
                type: 'bar',
                itemStyle: {
                    color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                        { offset: 0, color: '#83bff6' },
                        { offset: 0.5, color: '#188df0' },
                        { offset: 1, color: '#188df0' }
                    ])
                }
            }
        ]
    };
    
    option && myChart.setOption(option);
    
    // 响应窗口大小变化
    window.addEventListener('resize', () => myChart.resize());
}

// 绘制成绩雷达图
function drawScoreRadarChart() {
    const chartDom = document.getElementById('score-radar-chart');
    if (!chartDom) {
        console.error('成绩雷达图容器不存在');
        return;
    }
    
    if (typeof echarts === 'undefined') {
        console.error('ECharts库未加载完成');
        return;
    }
    
    const myChart = echarts.init(chartDom);
    
    // 计算各项成绩的平均分
    const avgDaily = filteredData.reduce((sum, student) => sum + student.dailyGrade, 0) / filteredData.length || 0;
    const avgMidterm = filteredData.reduce((sum, student) => sum + student.midtermGrade, 0) / filteredData.length || 0;
    const avgFinal = filteredData.reduce((sum, student) => sum + student.finalGrade, 0) / filteredData.length || 0;
    
    const option = {
        title: {
            text: '各项成绩对比',
            left: 'center'
        },
        tooltip: {},
        radar: {
            indicator: [
                { name: '平时成绩', max: 100 },
                { name: '期中成绩', max: 100 },
                { name: '期末成绩', max: 100 }
            ]
        },
        series: [
            {
                name: '平均成绩',
                type: 'radar',
                data: [
                    {
                        value: [avgDaily, avgMidterm, avgFinal],
                        name: '平均成绩'
                    }
                ],
                areaStyle: {
                    color: 'rgba(24, 141, 240, 0.3)'
                },
                lineStyle: {
                    color: '#188df0'
                },
                itemStyle: {
                    color: '#188df0'
                }
            }
        ]
    };
    
    option && myChart.setOption(option);
    
    // 响应窗口大小变化
    window.addEventListener('resize', () => myChart.resize());
}

// 绘制成绩等级分布饼图
function drawScoreLevelChart() {
    const chartDom = document.getElementById('score-level-chart');
    if (!chartDom) {
        console.error('成绩等级图表容器不存在');
        return;
    }
    
    if (typeof echarts === 'undefined') {
        console.error('ECharts库未加载完成');
        return;
    }
    
    const myChart = echarts.init(chartDom);
    
    // 统计各成绩等级人数
    const levels = [
        { name: '优秀', min: 90, max: 100, color: '#52c41a' },
        { name: '良好', min: 80, max: 89, color: '#1890ff' },
        { name: '中等', min: 70, max: 79, color: '#faad14' },
        { name: '及格', min: 60, max: 69, color: '#fa8c16' },
        { name: '不及格', min: 0, max: 59, color: '#f5222d' }
    ];
    
    const levelDistribution = levels.map(level => {
        const count = filteredData.filter(student => 
            student.totalGrade >= level.min && student.totalGrade <= level.max
        ).length;
        return {
            name: level.name,
            value: count,
            itemStyle: { color: level.color }
        };
    });
    
    const option = {
        title: {
            text: '成绩等级分布',
            left: 'center'
        },
        tooltip: {
            trigger: 'item'
        },
        legend: {
            orient: 'vertical',
            left: 'left'
        },
        series: [
            {
                name: '成绩等级',
                type: 'pie',
                radius: '50%',
                data: levelDistribution,
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }
        ]
    };
    
    option && myChart.setOption(option);
    
    // 响应窗口大小变化
    window.addEventListener('resize', () => myChart.resize());
}

// 绘制成绩相关性分析图
function drawScoreCorrelationChart() {
    const chartDom = document.getElementById('score-correlation-chart');
    if (!chartDom) {
        console.error('成绩相关性图表容器不存在');
        return;
    }
    
    if (typeof echarts === 'undefined') {
        console.error('ECharts库未加载完成');
        return;
    }
    
    const myChart = echarts.init(chartDom);
    
    // 准备数据 - 这里展示平时成绩与期末成绩的关系
    const scatterData = filteredData.map(student => [
        student.dailyGrade,
        student.finalGrade,
        student.name
    ]);
    
    const option = {
        title: {
            text: '平时成绩与期末成绩关系',
            left: 'center'
        },
        tooltip: {
            trigger: 'item',
            formatter: function(params) {
                return `${params.data[2]}<br/>平时成绩: ${params.data[0]}<br/>期末成绩: ${params.data[1]}`;
            }
        },
        xAxis: {
            type: 'value',
            name: '平时成绩'
        },
        yAxis: {
            type: 'value',
            name: '期末成绩'
        },
        series: [
            {
                data: scatterData,
                type: 'scatter',
                symbolSize: 8,
                itemStyle: {
                    color: '#188df0'
                }
            }
        ]
    };
    
    option && myChart.setOption(option);
    
    // 响应窗口大小变化
    window.addEventListener('resize', () => myChart.resize());
}

// 更新详细数据表格
function updateDetailedTable() {
    // 开始计时
    performanceMonitor.start('updateDetailedTable');
    
    const table = document.getElementById('score-data-table');
    if (!table) {
        console.error('详细数据表格不存在');
        // 结束计时
        performanceMonitor.end('updateDetailedTable');
        return;
    }
    
    const tableHead = table.querySelector('thead');
    const tableBody = table.querySelector('tbody');
    if (!tableHead || !tableBody) {
        console.error('表格表头或表体元素不存在');
        // 结束计时
        performanceMonitor.end('updateDetailedTable');
        return;
    }
    
    // 清空表格内容
    tableBody.innerHTML = '';
    
    // 更新表头
    if (currentAnalysisType === 'overall') {
        // 总体学生分析：只显示学号、姓名、性别、综合成绩、成绩等级
        tableHead.innerHTML = `
            <tr>
                <th>学号</th>
                <th>姓名</th>
                <th>性别</th>
                <th>综合成绩</th>
                <th>成绩等级</th>
            </tr>
        `;
    } else {
        // 班级或课程分析：显示完整信息
        tableHead.innerHTML = `
            <tr>
                <th>学号</th>
                <th>姓名</th>
                <th>班级</th>
                <th>性别</th>
                <th>课程名称</th>
                <th>教师姓名</th>
                <th>平时成绩</th>
                <th>期中成绩</th>
                <th>期末成绩</th>
                <th>综合成绩</th>
                <th>成绩等级</th>
            </tr>
        `;
    }
    
    // 如果没有数据，显示提示信息
    if (filteredData.length === 0) {
        const row = document.createElement('tr');
        const colspan = currentAnalysisType === 'overall' ? 5 : 11;
        row.innerHTML = `<td colspan="${colspan}" class="text-center">暂无数据</td>`;
        tableBody.appendChild(row);
        // 隐藏分页控件
        updatePaginationControls(true);
        return;
    }
    
    // 计算分页信息
    totalPages = Math.ceil(filteredData.length / pageSize);
    // 确保当前页码不超出范围
    currentPage = Math.max(1, Math.min(currentPage, totalPages));
    
    // 获取当前页的数据
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const currentPageData = filteredData.slice(startIndex, endIndex);
    
    // 创建文档片段，减少DOM操作次数
    const fragment = document.createDocumentFragment();
    
    // 添加数据行
    currentPageData.forEach(student => {
        // 保留两位小数
        const totalGrade = parseFloat(student.totalGrade).toFixed(2);
        
        const row = document.createElement('tr');
        
        if (currentAnalysisType === 'overall') {
            // 总体学生分析：只显示学号、姓名、性别、综合成绩、成绩等级
            row.innerHTML = `
                <td>${student.id || '未知'}</td>
                <td>${student.name || '未知'}</td>
                <td>${student.sex || '未知'}</td>
                <td>${totalGrade}</td>
                <td>${getScoreLevel(parseFloat(totalGrade))}</td>
            `;
        } else {
            // 班级或课程分析：显示完整信息
            const dailyGrade = parseFloat(student.dailyGrade).toFixed(2);
            const midtermGrade = parseFloat(student.midtermGrade).toFixed(2);
            const finalGrade = parseFloat(student.finalGrade).toFixed(2);
            
            row.innerHTML = `
                <td>${student.id || '未知'}</td>
                <td>${student.name || '未知'}</td>
                <td>${student.class || '未知'}</td>
                <td>${student.sex || '未知'}</td>
                <td>${student.courseName || '未知'}</td>
                <td>${student.teacherName || '未知'}</td>
                <td>${dailyGrade}</td>
                <td>${midtermGrade}</td>
                <td>${finalGrade}</td>
                <td>${totalGrade}</td>
                <td>${getScoreLevel(parseFloat(totalGrade))}</td>
            `;
        }
        
        fragment.appendChild(row);
    });
    
    // 一次性将所有行添加到表格中
    tableBody.appendChild(fragment);
    
    // 更新分页控件
    updatePaginationControls(false);
    
    // 结束计时
    performanceMonitor.end('updateDetailedTable');
}

// 更新分页控件
function updatePaginationControls(hide = false) {
    // 查找或创建分页控件容器
    let paginationContainer = document.getElementById('pagination-controls');
    if (!paginationContainer) {
        // 如果不存在，创建一个新的容器
        paginationContainer = document.createElement('div');
        paginationContainer.id = 'pagination-controls';
        paginationContainer.className = 'pagination-container mt-3 mb-3 text-center';
        
        // 找到表格并在其后面添加分页控件
        const table = document.getElementById('score-data-table');
        if (table) {
            table.parentNode.insertBefore(paginationContainer, table.nextSibling);
        } else {
            return;
        }
    }
    
    if (hide) {
        paginationContainer.innerHTML = '';
        return;
    }
    
    // 构建分页HTML
    let paginationHTML = `
        <nav aria-label="Page navigation">
            <ul class="pagination justify-content-center">
                <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                    <button class="page-link" onclick="changePage(1)">首页</button>
                </li>
                <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                    <button class="page-link" onclick="changePage(${currentPage - 1})">&laquo;</button>
                </li>
    `;
    
    // 显示当前页前后的几页
    const visiblePages = 5;
    const startPage = Math.max(1, currentPage - Math.floor(visiblePages / 2));
    const endPage = Math.min(totalPages, startPage + visiblePages - 1);
    
    for (let i = startPage; i <= endPage; i++) {
        paginationHTML += `
            <li class="page-item ${i === currentPage ? 'active' : ''}">
                <button class="page-link" onclick="changePage(${i})">${i}</button>
            </li>
        `;
    }
    
    paginationHTML += `
                <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                    <button class="page-link" onclick="changePage(${currentPage + 1})">&raquo;</button>
                </li>
                <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                    <button class="page-link" onclick="changePage(${totalPages})">末页</button>
                </li>
            </ul>
            <div class="pagination-info mt-2">
                共 ${filteredData.length} 条记录，第 ${currentPage}/${totalPages} 页
            </div>
        </nav>
    `;
    
    paginationContainer.innerHTML = paginationHTML;
}

// 切换页码
function changePage(page) {
    if (page < 1 || page > totalPages) {
        return;
    }
    currentPage = page;
    updateDetailedTable();
}

// 获取成绩等级
function getScoreLevel(score) {
    if (score >= 90) return '优秀';
    if (score >= 80) return '良好';
    if (score >= 70) return '中等';
    if (score >= 60) return '及格';
    return '不及格';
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
// 性能监控模块
const performanceMonitor = {
    // 存储性能指标
    metrics: {},
    
    // 开始计时
    start(name) {
        this.metrics[name] = {
            startTime: Date.now(),
            endTime: null,
            duration: null
        };
    },
    
    // 结束计时
    end(name) {
        if (this.metrics[name]) {
            this.metrics[name].endTime = Date.now();
            this.metrics[name].duration = this.metrics[name].endTime - this.metrics[name].startTime;
            console.log(`性能指标 [${name}]: ${this.metrics[name].duration}ms`);
        }
    },
    
    // 记录单个指标
    record(name, value) {
        this.metrics[name] = {
            value,
            timestamp: Date.now()
        };
        console.log(`性能指标 [${name}]: ${value}`);
    },
    
    // 输出所有指标
    report() {
        console.log('=== 性能报告 ===');
        for (const [name, metric] of Object.entries(this.metrics)) {
            if (metric.duration) {
                console.log(`${name}: ${metric.duration}ms`);
            } else {
                console.log(`${name}: ${metric.value}`);
            }
        }
    },
    
    // 清除所有指标
    clear() {
        this.metrics = {};
    }
};

// API调用模块，负责与后端对接
const API_BASE_URL = 'http://localhost:8080'; // 后端服务地址

// API请求缓存对象
const apiCache = {
    // 缓存数据 { endpoint: { data: ..., timestamp: ... } }
    data: {},
    // 缓存过期时间（毫秒）
    expireTime: 30 * 60 * 1000, // 30分钟
    
    // 获取缓存
    get(endpoint) {
        const cacheItem = this.data[endpoint];
        if (!cacheItem) return null;
        
        // 检查缓存是否过期
        const now = Date.now();
        if (now - cacheItem.timestamp > this.expireTime) {
            // 缓存过期，移除
            delete this.data[endpoint];
            return null;
        }
        
        return cacheItem.data;
    },
    
    // 设置缓存
    set(endpoint, data) {
        this.data[endpoint] = {
            data,
            timestamp: Date.now()
        };
    },
    
    // 清除指定缓存
    clear(endpoint) {
        if (endpoint) {
            delete this.data[endpoint];
        } else {
            // 清除所有缓存
            this.data = {};
        }
    }
};

// 通用API请求函数
async function apiRequest(endpoint, method = 'GET', data = null) {
    const requestId = `${method}:${endpoint}`;
    
    // 开始计时
    performanceMonitor.start(requestId);
    
    // 对于GET请求，先检查缓存
    if (method === 'GET') {
        const cachedData = apiCache.get(endpoint);
        if (cachedData) {
            // 结束计时
            performanceMonitor.end(requestId);
            console.log(`使用缓存数据: ${endpoint}`);
            return cachedData;
        }
    }
    
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
        },
    };

    if (data) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        
        if (!response.ok) {
            throw new Error(`API请求失败: ${response.statusText}`);
        }

        const result = await response.json();
        
        if (result.code !== 200) {
            throw new Error(`业务处理失败: ${result.message}`);
        }
        
        // 对于GET请求，将结果存入缓存
        if (method === 'GET') {
            apiCache.set(endpoint, result.data);
        }
        
        // 结束计时
        performanceMonitor.end(requestId);

        return result.data;
    } catch (error) {
        // 结束计时
        performanceMonitor.end(requestId);
        console.error('API请求错误:', error);
        throw error;
    }
}

// 课程相关API
const CourseAPI = {
    getAllCourses: async () => {
        return await apiRequest('/course/getAllCourse');
    }
};

// 教室相关API
const ClassRoomAPI = {
    getAllClassRooms: async () => {
        return await apiRequest('/classRoom/getAllClassRoom');
    }
};

// 学生相关API
const StudentAPI = {
    getAllStudents: async () => {
        return await apiRequest('/student/getAllStudent');
    },
    changeGrade: async (grade) => {
        return await apiRequest('/student/changeGrade', 'POST', grade);
    }
};

// 暴露API和性能监控到全局作用域
window.API = {
    Course: CourseAPI,
    ClassRoom: ClassRoomAPI,
    Student: StudentAPI
};

// 暴露性能监控模块到全局作用域
window.performanceMonitor = performanceMonitor;
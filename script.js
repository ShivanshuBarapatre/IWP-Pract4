// Get DOM elements
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const clearBtn = document.getElementById('clearBtn');
const filterBtns = document.querySelectorAll('.filter-btn');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');
const pendingTasksEl = document.getElementById('pendingTasks');

// Tasks array
let tasks = [];
let currentFilter = 'all';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    renderTasks();
    updateStats();
    showEmptyState();
});

// Add task
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

function addTask() {
    const taskText = taskInput.value.trim();
    
    if (taskText === '') {
        // Shake animation for empty input
        taskInput.style.animation = 'shake 0.3s';
        setTimeout(() => {
            taskInput.style.animation = '';
        }, 300);
        return;
    }
    
    const task = {
        id: Date.now(),
        text: taskText,
        completed: false
    };
    
    tasks.push(task);
    taskInput.value = '';
    
    saveTasks();
    renderTasks();
    updateStats();
    
    // Focus back on input
    taskInput.focus();
}

// Render tasks
function renderTasks() {
    // Clear the list
    taskList.innerHTML = '';
    
    // Filter tasks
    let filteredTasks = tasks;
    if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(task => task.completed);
    } else if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(task => !task.completed);
    }
    
    // Show empty state if no tasks
    if (filteredTasks.length === 0) {
        showEmptyState();
        return;
    }
    
    // Create task elements
    filteredTasks.forEach((task, index) => {
        const taskItem = createTaskElement(task, index);
        taskList.appendChild(taskItem);
    });
}

// Create task element
function createTaskElement(task, index) {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = task.id;
    
    if (task.completed) {
        li.classList.add('completed');
    }
    
    // Add animation delay
    li.style.animationDelay = `${index * 0.05}s`;
    
    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleTask(task.id));
    
    // Task text
    const taskText = document.createElement('span');
    taskText.className = 'task-text';
    taskText.textContent = task.text;
    
    // Double click to edit
    taskText.addEventListener('dblclick', () => editTask(task.id, taskText));
    
    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'task-delete';
    deleteBtn.textContent = '✕';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    
    // Append elements
    li.appendChild(checkbox);
    li.appendChild(taskText);
    li.appendChild(deleteBtn);
    
    return li;
}

// Toggle task completion
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
        updateStats();
        
        // Celebrate if all tasks completed
        checkAllCompleted();
    }
}

// Delete task
function deleteTask(id) {
    const taskElement = document.querySelector(`[data-id="${id}"]`);
    
    // Add fade out animation
    taskElement.style.animation = 'fadeOut 0.3s';
    
    setTimeout(() => {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
        updateStats();
    }, 300);
}

// Edit task
function editTask(id, textElement) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'task-text';
    input.value = task.text;
    input.style.border = '2px solid #667eea';
    input.style.borderRadius = '5px';
    input.style.padding = '0.3rem';
    
    textElement.replaceWith(input);
    input.focus();
    input.select();
    
    const saveEdit = () => {
        const newText = input.value.trim();
        if (newText !== '') {
            task.text = newText;
            saveTasks();
        }
        renderTasks();
        updateStats();
    };
    
    input.addEventListener('blur', saveEdit);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveEdit();
        }
    });
}

// Clear completed tasks
clearBtn.addEventListener('click', () => {
    const completedCount = tasks.filter(t => t.completed).length;
    
    if (completedCount === 0) {
        // Shake button if no completed tasks
        clearBtn.style.animation = 'shake 0.3s';
        setTimeout(() => {
            clearBtn.style.animation = '';
        }, 300);
        return;
    }
    
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
    updateStats();
});

// Filter tasks
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all buttons
        filterBtns.forEach(b => b.classList.remove('active'));
        
        // Add active class to clicked button
        btn.classList.add('active');
        
        // Update current filter
        currentFilter = btn.dataset.filter;
        
        // Re-render tasks
        renderTasks();
    });
});

// Update statistics
function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;
    
    animateNumber(totalTasksEl, total);
    animateNumber(completedTasksEl, completed);
    animateNumber(pendingTasksEl, pending);
}

// Animate number change
function animateNumber(element, targetNumber) {
    const currentNumber = parseInt(element.textContent);
    
    if (currentNumber === targetNumber) return;
    
    const increment = targetNumber > currentNumber ? 1 : -1;
    let current = currentNumber;
    
    const timer = setInterval(() => {
        current += increment;
        element.textContent = current;
        
        // Scale animation
        element.style.transform = 'scale(1.2)';
        setTimeout(() => {
            element.style.transform = 'scale(1)';
        }, 100);
        
        if (current === targetNumber) {
            clearInterval(timer);
        }
    }, 50);
}

// Show empty state
function showEmptyState() {
    if (taskList.children.length === 0) {
        const emptyDiv = document.createElement('div');
        emptyDiv.className = 'empty-state';
        emptyDiv.innerHTML = `
            <div class="empty-state-icon">📋</div>
            <p>No tasks yet. Add one to get started!</p>
        `;
        taskList.appendChild(emptyDiv);
    }
}

// Check if all tasks completed
function checkAllCompleted() {
    if (tasks.length > 0 && tasks.every(t => t.completed)) {
        // Celebration animation
        const container = document.querySelector('.container');
        container.style.animation = 'celebrate 0.5s';
        
        setTimeout(() => {
            container.style.animation = '';
        }, 500);
        
        // Show celebration message
        showCelebration();
    }
}

// Show celebration
function showCelebration() {
    const celebration = document.createElement('div');
    celebration.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: white;
        padding: 2rem;
        border-radius: 20px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        text-align: center;
        z-index: 1000;
        animation: popIn 0.3s;
    `;
    celebration.innerHTML = `
        <div style="font-size: 3rem; margin-bottom: 1rem;">🎉</div>
        <h2 style="color: #667eea; margin-bottom: 0.5rem;">Amazing!</h2>
        <p style="color: #666;">All tasks completed!</p>
    `;
    
    document.body.appendChild(celebration);
    
    setTimeout(() => {
        celebration.style.animation = 'fadeOut 0.3s';
        setTimeout(() => {
            celebration.remove();
        }, 300);
    }, 2000);
}

// Save tasks to localStorage
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

// Load tasks from localStorage
function loadTasks() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
}

// Add CSS animations dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
    
    @keyframes fadeOut {
        from { opacity: 1; transform: translateX(0); }
        to { opacity: 0; transform: translateX(20px); }
    }
    
    @keyframes celebrate {
        0%, 100% { transform: rotate(0deg); }
        25% { transform: rotate(-5deg); }
        75% { transform: rotate(5deg); }
    }
    
    @keyframes popIn {
        from { transform: translate(-50%, -50%) scale(0.5); opacity: 0; }
        to { transform: translate(-50%, -50%) scale(1); opacity: 1; }
    }
    
    .stat-number {
        transition: transform 0.1s;
    }
`;
document.head.appendChild(style);

// Add some demo tasks on first load
if (tasks.length === 0) {
    const demoTasks = [
        'Welcome to Task Manager! ✨',
        'Click the checkbox to complete a task',
        'Double-click on task text to edit',
        'Try adding your own task below'
    ];
    
    demoTasks.forEach((text, index) => {
        tasks.push({
            id: Date.now() + index,
            text: text,
            completed: index === 1 // Mark second task as completed
        });
    });
    
    saveTasks();
    renderTasks();
    updateStats();
}

console.log('📝 Task Manager loaded successfully!');
console.log('Tip: Double-click on any task to edit it!');
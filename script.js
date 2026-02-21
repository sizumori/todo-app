let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';
let editingId = null;

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    renderTodos();
    updateStats();

    // Enterキーで追加
    document.getElementById('todoInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTodo();
        }
    });
});

// Todoを追加
function addTodo() {
    const input = document.getElementById('todoInput');
    const dateInput = document.getElementById('todoDate');
    const priorityInput = document.getElementById('todoPriority');

    const text = input.value.trim();

    if (text === '') {
        alert('タスクを入力してください');
        return;
    }

    const todo = {
        id: Date.now(),
        text: text,
        completed: false,
        date: dateInput.value || null,
        priority: priorityInput.value,
        createdAt: new Date().toISOString()
    };

    todos.push(todo);
    saveTodos();

    input.value = '';
    dateInput.value = '';
    priorityInput.value = 'medium';

    renderTodos();
    updateStats();
}

// Todoを削除
function deleteTodo(id) {
    if (confirm('このタスクを削除しますか？')) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
        updateStats();
    }
}

// Todoの完了状態を切り替え
function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos();
        renderTodos();
        updateStats();
    }
}

// 編集モーダルを開く
function openEditModal(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    editingId = id;
    document.getElementById('editInput').value = todo.text;
    document.getElementById('editDate').value = todo.date || '';
    document.getElementById('editPriority').value = todo.priority;
    document.getElementById('editModal').style.display = 'block';
}

// 編集モーダルを閉じる
function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    editingId = null;
}

// 編集を保存
function saveEdit() {
    const todo = todos.find(t => t.id === editingId);
    if (!todo) return;

    const text = document.getElementById('editInput').value.trim();
    if (text === '') {
        alert('タスクを入力してください');
        return;
    }

    todo.text = text;
    todo.date = document.getElementById('editDate').value || null;
    todo.priority = document.getElementById('editPriority').value;

    saveTodos();
    renderTodos();
    updateStats();
    closeEditModal();
}

// フィルタリング
function filterTodos(filter) {
    currentFilter = filter;

    // フィルタボタンのアクティブ状態を更新
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    renderTodos();
}

// 完了済みを削除
function clearCompleted() {
    const hasCompleted = todos.some(todo => todo.completed);
    if (!hasCompleted) {
        alert('完了済みのタスクがありません');
        return;
    }

    if (confirm('完了済みのタスクをすべて削除しますか？')) {
        todos = todos.filter(todo => !todo.completed);
        saveTodos();
        renderTodos();
        updateStats();
    }
}

// Todosをレンダリング
function renderTodos() {
    const todoList = document.getElementById('todoList');
    todoList.innerHTML = '';

    let filteredTodos = todos;

    if (currentFilter === 'active') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }

    // 優先度順、日付順でソート
    filteredTodos.sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
            return priorityOrder[a.priority] - priorityOrder[b.priority];
        }
        if (a.date && b.date) {
            return new Date(a.date) - new Date(b.date);
        }
        return 0;
    });

    if (filteredTodos.length === 0) {
        todoList.innerHTML = '<li style="text-align: center; color: #6c757d; padding: 40px;">タスクがありません</li>';
        return;
    }

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item priority-${todo.priority} ${todo.completed ? 'completed' : ''}`;

        const dateText = todo.date ? formatDate(todo.date) : '';
        const priorityText = getPriorityText(todo.priority);

        li.innerHTML = `
            <input type="checkbox"
                   class="todo-checkbox"
                   ${todo.completed ? 'checked' : ''}
                   onchange="toggleTodo(${todo.id})" />
            <div class="todo-content">
                <div class="todo-text">${escapeHtml(todo.text)}</div>
                <div class="todo-meta">
                    <span class="priority-badge priority-${todo.priority}">優先度: ${priorityText}</span>
                    ${dateText ? `<span>期限: ${dateText}</span>` : ''}
                </div>
            </div>
            <div class="todo-actions">
                <button class="btn-edit" onclick="openEditModal(${todo.id})">編集</button>
                <button class="btn-delete" onclick="deleteTodo(${todo.id})">削除</button>
            </div>
        `;

        todoList.appendChild(li);
    });
}

// 統計を更新
function updateStats() {
    const activeCount = todos.filter(t => !t.completed).length;
    const totalCount = todos.length;
    document.getElementById('todoCount').textContent =
        `${totalCount} 件のタスク (未完了: ${activeCount})`;
}

// LocalStorageに保存
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 日付をフォーマット
function formatDate(dateString) {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}月${day}日`;
}

// 優先度のテキストを取得
function getPriorityText(priority) {
    const map = {
        high: '高',
        medium: '中',
        low: '低'
    };
    return map[priority] || '中';
}

// HTMLエスケープ
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// モーダルの外側をクリックで閉じる
window.onclick = function(event) {
    const modal = document.getElementById('editModal');
    if (event.target === modal) {
        closeEditModal();
    }
}

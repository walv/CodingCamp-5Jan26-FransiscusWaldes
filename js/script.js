let todos = [];

document.addEventListener("DOMContentLoaded", function () {
    const today = new Date().toISOString().split("T")[0];

    // batasi input tanggal todo
    document.getElementById("todo-date").min = today;

    // batasi filter tanggal (opsional tapi konsisten)
    document.getElementById("filter-date").min = today;

    const savedTodos = localStorage.getItem("todos");
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
    }

    renderTodos(todos);
});

function addTodo() {
    const taskInput = document.getElementById("todo-input");
    const dateInput = document.getElementById("todo-date");

    if (taskInput.value.trim() === "" || dateInput.value === "") {
        alert("Todo dan tanggal wajib diisi");
        return;
    }

    todos.push({
        id: Date.now(),
        task: taskInput.value.trim(),
        date: dateInput.value,
        status: "pending"
    });

    saveTodos();
    applyFilter();

    taskInput.value = "";
    dateInput.value = "";
}

function getTodoStatus(todo) {
    if (todo.status === "completed") {
        return "completed";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todoDate = new Date(todo.date);
    todoDate.setHours(0, 0, 0, 0);

    if (todoDate < today) {
        return "overdue";
    }

    return "pending";
}

function applyFilter() {
    const statusFilter = document.getElementById("filter-status").value;
    const dateFilter = document.getElementById("filter-date").value;

    let filtered = todos;

    if (statusFilter !== "all") {
        filtered = filtered.filter(todo => getTodoStatus(todo) === statusFilter);
    }

    if (dateFilter !== "") {
        filtered = filtered.filter(todo => todo.date === dateFilter);
    }

    renderTodos(filtered);
}

function resetFilter() {
    document.getElementById("filter-status").value = "all";
    document.getElementById("filter-date").value = "";

    renderTodos(todos);
}

function renderTodos(data) {
    const tbody = document.getElementById("todo-list");
    tbody.innerHTML = "";

    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center p-2 text-gray-500">
                    Tidak ada todo
                </td>
            </tr>
        `;
        return;
    }

    data.forEach(todo => {
        const status = getTodoStatus(todo);

        let statusText = "";
        let statusClass = "";

 if (status === "pending") {
    statusText = "Pending";
    statusClass = "bg-amber-600 text-gray-100";
} else if (status === "completed") {
    statusText = "Completed";
    statusClass = "bg-emerald-700 text-gray-100";
} else {
    statusText = "Overdue";
    statusClass = "bg-rose-700 text-gray-100";
}

        tbody.innerHTML += `
            <tr>
                <td class="border p-2">${todo.task}</td>
                <td class="border p-2 text-center">${todo.date}</td>
                <td class="border p-2 text-center">
                    <span class="text-white px-2 py-1 rounded ${statusClass}">
                        ${statusText}
                    </span>
                </td>
                <td class="border p-2 text-center">
                    <button
                        onclick="toggleStatus(${todo.id})"
                        class="bg-blue-500 text-white px-2 py-1 rounded text-sm"
                    >
                        ${todo.status === "completed" ? "Undo" : "Done"}
                    </button>
                    <button
                        onclick="deleteTodo(${todo.id})"
                        class="bg-gray-600 text-white px-2 py-1 rounded text-sm ml-1"
                    >
                        Hapus
                    </button>
                </td>
            </tr>
        `;
    });
}

function toggleStatus(id) {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const status = getTodoStatus(todo);

    // jika sudah completed, tidak bisa diubah lagi
    if (status === "completed") {
        alert("Todo sudah diselesaikan sebelumnya. Mohon buat baru.");
        return;
    }

    // jika overdue, tidak bisa di-done
    if (status === "overdue") {
        alert("Todo sudah melewati tanggal dan tidak bisa diselesaikan . mohon hapus atau buat baru.");
        return;
    }

    todo.status = "completed";
    saveTodos();
    applyFilter();
    showSuccessText();
}

function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos();
    applyFilter();
}

function removeAllTodo() {
    if (todos.length === 0) {
        alert("Todo masih kosong");
        return;
    }

    if (confirm("Hapus semua todo?")) {
        todos = [];
        saveTodos();
        applyFilter();
    }
}

function saveTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
}
function showSuccessText() {
    const text = document.createElement("div");
    text.className = "success-text";
    text.textContent = "Kerja bagus !✔️";

    document.body.appendChild(text);

    setTimeout(() => {
        text.remove();
    }, 700);
}

import * as React from "react";
import { IToDo } from "../classes/Project";
import { ToDoItem } from "./ToDoItem"; 
import { TodoForm } from "./TodoForm";
import { SearchBox } from "./SearchBox";
import { updateDocument } from "../firebase"; // Asegúrate de importar esto

interface Props {
    todos: IToDo[];
    onUpdateTodos: (newTodos: IToDo[]) => void;
    projectId: string; // 1. Declaramos que necesitamos el ID del proyecto
}

export function ProjectTasksList({ todos, onUpdateTodos, projectId }: Props) {
    const [searchQuery, setSearchQuery] = React.useState("");
    const dialogRef = React.useRef<HTMLDialogElement>(null);

    const filteredTodos = todos.filter(todo => 
        todo.text.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const openModal = () => dialogRef.current?.showModal();
    const closeModal = () => dialogRef.current?.close();

    const handleAddOrUpdateTodo = async (todoData: IToDo) => {
        const exists = todos.find(t => t.id === todoData.id);
        let newTodos;
        
        if (exists) {
            newTodos = todos.map(t => t.id === todoData.id ? todoData : t);
        } else {
            newTodos = [...todos, todoData];
        }
        
        onUpdateTodos(newTodos); 
        closeModal();

        // 2. Usamos la prop projectId en lugar de currentProjectId
        try {
            await updateDocument("projects", projectId, { todos: newTodos });
            console.log("To-Do guardado exitosamente en Firebase");
        } catch (error) {
            console.error("Error al guardar el To-Do en Firebase:", error);
        }
    };

    return (
        <div className="dashboard-card" style={{ flexGrow: 1 }}>
            <div style={{ padding: "20px 30px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <h4>To-Do</h4>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "end", columnGap: 20 }}>
                    <SearchBox onChange={(value) => setSearchQuery(value)} />
                    <span
                        className="material-icons-round"
                        onClick={openModal}
                        style={{ cursor: "pointer", backgroundColor: "var(--primary)", padding: 10, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}
                    >
                        add
                    </span>
                </div>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", padding: "10px 30px", rowGap: 20 }}>
                {filteredTodos.length > 0 ? (
                    filteredTodos.map(todo => (
                        <ToDoItem key={todo.id} todo={todo} />
                    ))
                ) : (
                    <p style={{ color: "gray", fontStyle: "italic" }}>
                        {searchQuery ? "No To-Do's match your search." : "No To-Do's found."}
                    </p>
                )}
            </div>

            <dialog ref={dialogRef} id="new-todo-modal">
                <TodoForm 
                    onSubmit={handleAddOrUpdateTodo} 
                    onClose={closeModal} 
                />
            </dialog>
        </div>
    );
}
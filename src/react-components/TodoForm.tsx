import * as React from "react";
import { IToDo, ToDoStatus } from "../classes/Project";

interface Props {
    todo?: IToDo; // Si se envía, estamos en modo "Edición". Si no, es "Creación".
    onSubmit: (data: IToDo) => void;
    onClose: () => void;
}

export function TodoForm({ todo, onSubmit, onClose }: Props) {
    const onFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        
        // Extraemos los datos respetando la interfaz IToDo
        const todoData: IToDo = {
            id: todo ? todo.id : Math.random().toString(36).substring(2, 9),
            text: formData.get("todo-text") as string,
            status: formData.get("todo-status") as ToDoStatus
        };

        onSubmit(todoData);
        e.currentTarget.reset();
    };

    return (
        <form id="new-todo-form" onSubmit={onFormSubmit}>
            {/* El título cambia dinámicamente según el modo */}
            <h2>{todo ? "Edit To-Do" : "Add New To-Do"}</h2>
            
            <div className="input-list">
                <div className="form-field-container">
                    <label>
                        <span className="material-icons-round">description</span>Task
                    </label>
                    <input 
                        name="todo-text" 
                        type="text" 
                        required 
                        placeholder="What needs to be done?" 
                        defaultValue={todo?.text || ""} // Autocompleta si estamos editando
                    />
                </div>
                <div className="form-field-container">
                    <label>
                        <span className="material-icons-round">not_listed_location</span>Status
                    </label>
                    <select name="todo-status" defaultValue={todo?.status || "Pending"}>
                        <option value="Pending">Pending</option>
                        <option value="Active">Active</option>
                        <option value="Done">Done</option>
                    </select>
                </div>
                <div style={{ display: "flex", margin: "10px 0px 10px auto", columnGap: 10 }}>
                    <button type="button" className="btn-secondary" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" id="accept-todo-btn">
                        {todo ? "Save Changes" : "Add To-Do"}
                    </button>
                </div>
            </div>
        </form>
    );
}